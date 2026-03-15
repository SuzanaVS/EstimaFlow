import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CartasFibonacci from "../../components/CartasFibonacci";
import MesaDeReunioes from "../../components/MesaDeReunioes";
import RoomChat from "../../components/RoomChat";
import { useAuth } from "../../store/useAuth";
import { useSprintRooms } from "../../store/useSprintRooms";
import { useSprints } from "../../store/useSprints";
import { useProjects } from "../../store/useProjects";
import { useTeam } from "../../store/useTeam";
import { canModerateRoom, canVote } from "../../types/roles";
import { fetchUserStories } from "../../services/userstories";
import { getNumericValue } from "../../utils/cardMapping";
import {
  startVotingSession,
  endVotingSession,
  markStoryAsVoted,
  skipStory,
  markStoryAsRework,
  changeCurrentStory as apiChangeCurrentStory,
} from "../../services/votingSession";
import { api } from "../../services/api";
import { socket } from "../../services/socket";
import Swal from "sweetalert2";
import "../../components/SprintRoomResponsive.css";

const DECKS = {
  fibonacci: [
    "0",
    "0.5",
    "1",
    "2",
    "3",
    "5",
    "8",
    "13",
    "20",
    "40",
    "100",
    "?",
    "Café",
  ],
  tshirt: ["XS", "S", "M", "L", "XL", "?"],
};

export default function SprintRoomPage() {
  const { id: sprintId = "" } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();

  // Usar nome real do usuário logado
  const [me] = useState(() => {
    if (user?.name) {
      localStorage.setItem("ef-name", user.name);
      return user.name;
    }
    return (
      localStorage.getItem("ef-name") ||
      `Visitante${Math.floor(Math.random() * 1000)}`
    );
  });
  const [loading, setLoading] = useState(true);
  const [socketConnected, setSocketConnected] = useState(false);

  // Store Zustand para gerenciar salas
  const {
    getRoomData,
    setRoomState,
    updateStatus,
    updateCurrentStory,
    addChatMessageLocal,
    addEstimation,
    removeEstimation,
    initRoom,
  } = useSprintRooms();

  const { loadOne } = useSprints();
  const { current: project, loadOne: loadProject } = useProjects();
  const { members, load: loadTeam } = useTeam();

  useEffect(() => {
    localStorage.setItem("ef-name", me);
  }, [me]);

  // Scroll para o topo ao entrar na sala
  useEffect(() => {
    // Força scroll imediato
    window.scrollTo(0, 0);

    // E garante que fique no topo após renderização
    const timeout = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 100);

    return () => clearTimeout(timeout);
  }, [sprintId]);

  // Conectar Socket.IO e entrar na sala
  useEffect(() => {
    if (!sprintId) return;

    const loadSprint = async () => {
      setLoading(true);

      try {
        // Carregar sprint
        await loadOne(sprintId);

        // Buscar user stories da API (MongoDB)
        const userStories = await fetchUserStories({ sprintId });

        // Conectar Socket.IO se não estiver conectado
        if (!socket.connected) {
          socket.connect();
        }

        // Handler de conexão
        const handleConnect = () => {
          setSocketConnected(true);

          // Entrar na sala
          socket.emit("join-room", { sprintId, userName: me });

          // Inicializar sala com stories após um pequeno delay
          setTimeout(() => {
            socket.emit("init-room", { sprintId, stories: userStories });
          }, 100);
        };

        // Se já conectado, executar imediatamente
        if (socket.connected) {
          handleConnect();
        } else {
          socket.on("connect", handleConnect);
        }

        // Receber estado inicial da sala
        socket.on("room-state", (state) => {
          setRoomState(sprintId, state);
          setLoading(false);
        });

        // Voto atualizado
        socket.on("vote-updated", ({ votes, status }) => {
          updateStatus(sprintId, status || "voting", votes);
        });

        // Votos revelados
        socket.on("votes-revealed", ({ votes, status }) => {
          updateStatus(sprintId, status, votes);
        });

        // Revotação iniciada
        socket.on("revote-started", ({ votes, status }) => {
          updateStatus(sprintId, status, votes);
        });

        // Story mudada
        socket.on("story-changed", ({ currentStoryId, votes, status }) => {
          updateCurrentStory(sprintId, currentStoryId);
          updateStatus(sprintId, status, votes);
        });

        // Mensagem de chat de outros usuários
        socket.on("chat-message-received", (message) => {
          addChatMessageLocal(sprintId, message);
        });

        // Histórico de mensagens ao entrar
        socket.on("chat-history", ({ messages }) => {
          messages.forEach((msg) => addChatMessageLocal(sprintId, msg));
        });

        // Solicitar histórico de chat ao entrar
        socket.emit("request-chat-history", { sprintId });

        // Estimativa registrada (salva no Zustand)
        socket.on("estimation-registered", ({ estimation }) => {
          addEstimation(sprintId, estimation);
        });

        // Usuário entrou
        socket.on("user-joined", ({ userName }) => {});

        // Usuário saiu
        socket.on("user-left", ({ userName }) => {});

        // Verificar se entrou em sessão já iniciada e mostrar aviso
        setTimeout(() => {
          const sprintData = useSprints.getState().current;
          const sessionActive = sprintData?.votingSession?.isActive;
          const votedCount =
            sprintData?.votingSession?.votedStories?.length || 0;
          const skippedCount =
            sprintData?.votingSession?.skippedStories?.length || 0;

          if (sessionActive && (votedCount > 0 || skippedCount > 0)) {
            Swal.fire({
              title: "Sessão em Andamento",
              html: `
                <div style="text-align: left; padding: 0 1rem;">
                  <p style="margin-bottom: 1rem;">Você entrou em uma sessão já iniciada.</p>
                  <div style="background: #dbeafe; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
                    <p style="margin: 0; color: #1e40af; font-size: 0.9rem;">
                      <strong>Progresso atual:</strong>
                    </p>
                    <ul style="margin: 0.5rem 0 0 1.5rem; color: #1e3a8a; font-size: 0.9rem;">
                      <li><strong>${votedCount}</strong> stories votadas</li>
                      <li><strong>${skippedCount}</strong> stories puladas</li>
                    </ul>
                  </div>
                </div>
              `,
              icon: "info",
              confirmButtonColor: "#3b82f6",
              confirmButtonText: "Entendi",
              background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
              color: "#1f1631",
            });
          }
        }, 1000);
      } catch (error) {
        console.error("❌ Erro ao carregar sala:", error);
        setLoading(false);
      }
    };

    loadSprint();

    // Cleanup
    return () => {
      socket.off("connect");
      socket.off("room-state");
      socket.off("vote-updated");
      socket.off("votes-revealed");
      socket.off("revote-started");
      socket.off("story-changed");
      socket.off("chat-message-received");
      socket.off("chat-history");
      socket.off("user-joined");
      socket.off("user-left");
    };
  }, [
    sprintId,
    me,
    loadOne,
    setRoomState,
    updateStatus,
    updateCurrentStory,
    addChatMessageLocal,
  ]);

  const sprintData = useSprints.getState().current;
  const { room, stories, estimations } = getRoomData(sprintId);

  // Carregar projeto e equipe quando sprint estiver disponível
  useEffect(() => {
    if (sprintData?.projectId) {
      loadProject(sprintData.projectId);
      loadTeam(sprintData.projectId);
    }
  }, [sprintData?.projectId, loadProject, loadTeam]);

  // Verificar se usuário é membro do time
  const userTeamMember = members.find((m) => m.userId === user?.id);
  const isMemberOfTeam = !!userTeamMember;
  const isPOUser = userTeamMember?.role === "PO";
  const isScrumMaster = userTeamMember?.role === "SM";

  // Verificar se usuário pode moderar a sala (PO ou SM)
  const canModerate = isPOUser || isScrumMaster;

  // Verificar permissões: Apenas não-POs podem participar da votação
  // PO modera mas não vota
  const canParticipate = isMemberOfTeam && !isPOUser; // Todos exceto PO podem votar

  // Loading state
  if (loading || !socketConnected) {
    return (
      <div className="container section" style={{ paddingTop: 100 }}>
        <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>
            {socketConnected ? "..." : "..."}
          </div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: 8 }}>
            {socketConnected
              ? "Carregando sala..."
              : "Conectando ao servidor..."}
          </h2>
          <p style={{ opacity: 0.7 }}>
            {socketConnected
              ? "Aguarde enquanto preparamos a sessão de votação"
              : "Estabelecendo conexão em tempo real"}
          </p>
        </div>
      </div>
    );
  }

  // Verificar se usuário é membro do time
  if (!loading && !isMemberOfTeam) {
    return (
      <div className="container section" style={{ paddingTop: 100 }}>
        <div
          className="card"
          style={{
            padding: "3rem",
            textAlign: "center",
            background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
            border: "3px solid #ef4444",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>🚫</div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: 8, color: "#991b1b" }}>
            Acesso Negado
          </h2>
          <p style={{ opacity: 0.8, color: "#991b1b", marginBottom: 16 }}>
            Você não é membro da equipe deste projeto.
          </p>
          <p
            style={{
              opacity: 0.7,
              color: "#991b1b",
              fontSize: "0.9rem",
              marginBottom: 24,
            }}
          >
            Solicite ao Product Owner que adicione você à equipe para participar
            das sessões de votação.
          </p>
          <button className="btn btn-primary" onClick={() => nav("/sprints")}>
            Voltar para Sprints
          </button>
        </div>
      </div>
    );
  }

  // Verificar se a sessão foi encerrada
  if (
    sprintData?.votingSession &&
    !sprintData?.votingSession?.isActive &&
    sprintData?.votingSession?.endedAt
  ) {
    return (
      <div className="container section" style={{ paddingTop: 100 }}>
        <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>🏁</div>
          <h2
            style={{ fontSize: "1.5rem", marginBottom: 16, color: "#059669" }}
          >
            Sessão Encerrada
          </h2>
          <p style={{ opacity: 0.7, marginBottom: 24 }}>
            Esta sessão de votação foi finalizada. Para iniciar uma nova sessão,
            retorne ao gerenciamento da sprint.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => nav(`/sprints/${sprintId}`)}
            style={{ marginTop: 16 }}
          >
            Voltar ao Gerenciamento
          </button>
        </div>
      </div>
    );
  }

  // Se não houver sala, mostrar tela de inicialização
  if (!room) {
    return (
      <div className="container section" style={{ paddingTop: 100 }}>
        <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 16 }}>...</div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: 8 }}>
            Inicializando sala...
          </h2>
          <p style={{ opacity: 0.7 }}>Preparando a sessão de votação</p>
        </div>
      </div>
    );
  }

  const storyAtual = stories.find((s) => s.id === room.currentStoryId);
  const votes = room.votes || {};
  const status = room.status || "voting";
  const deck = DECKS.fibonacci;

  // Filtrar participantes apenas membros do time
  const allParticipants = room.participants || [];
  const participantes = allParticipants.filter((participantName) => {
    // Verificar se o participante é membro do time
    return members.some((member) => member.userName === participantName);
  });

  const myVote = votes[me] || null;
  const todosVotaram =
    participantes.length > 0 && participantes.every((p) => votes[p]);

  // Calcular progresso baseado em votedStories, skippedStories e reworkStories
  const votedStoriesFromSession = sprintData?.votingSession?.votedStories || [];
  const skippedStoriesFromSession =
    sprintData?.votingSession?.skippedStories || [];
  const votedCount = votedStoriesFromSession.filter((id) =>
    stories.some((s) => s.id === id),
  ).length;
  const skippedCount = skippedStoriesFromSession.filter((id) =>
    stories.some((s) => s.id === id),
  ).length;
  const reworkCount = stories.filter((s) => s.votingStatus === "rework").length;
  const processedCount = votedCount + skippedCount + reworkCount;
  const todasEstimadas =
    processedCount === stories.length && stories.length > 0;

  // AÇÕES via Socket.IO ----------
  const onVote = (value) => {
    if (status !== "voting") return;
    socket.emit("vote", { sprintId, userName: me, value });
  };

  const onReveal = () => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem revelar os votos.",
        icon: "error",
      });
      return;
    }
    socket.emit("reveal", { sprintId });
  };

  const onRevote = () => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem iniciar uma revotação.",
        icon: "error",
      });
      return;
    }
    socket.emit("revote", { sprintId });
  };

  const onSetStory = (storyId) => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem trocar a User Story.",
        icon: "error",
      });
      return;
    }
    socket.emit("change-story", { sprintId, storyId });
  };

  const onNextStory = async () => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem pular User Stories.",
        icon: "error",
      });
      return;
    }
    if (!stories.length) return;

    const currentStory = stories.find((s) => s.id === room.currentStoryId);
    if (!currentStory) return;

    // Perguntar se quer pular a story
    const result = await Swal.fire({
      title: "Pular User Story?",
      text: `Deseja pular a votação de "${currentStory.title}"? Você poderá votar depois.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#c084fc",
      cancelButtonColor: "#9ca3af",
      confirmButtonText: "Sim, pular",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
      background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
      color: "#1f1631",
    });

    if (result.isConfirmed) {
      try {
        // Remover estimativa local se existir
        removeEstimation(sprintId, currentStory.id);

        // Marcar como pulada no backend
        await skipStory(sprintId, currentStory.id);

        // Recarregar sprint do backend
        await loadOne(sprintId);

        // Recarregar user stories do backend para pegar os dados atualizados
        const updatedStories = await fetchUserStories({ sprintId });

        // Atualizar o store local com as stories atualizadas
        initRoom(sprintId, updatedStories);

        // Avançar para próxima no socket
        const currentIndex = updatedStories.findIndex(
          (s) => s.id === room.currentStoryId,
        );
        const nextStory = updatedStories[currentIndex + 1];
        if (nextStory) {
          socket.emit("change-story", { sprintId, storyId: nextStory.id });
        }
      } catch (error) {
        console.error("Erro ao pular story:", error);
      }
    }
  };

  const onReworkStory = async () => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem marcar User Stories para reformular.",
        icon: "error",
      });
      return;
    }
    if (!stories.length) return;

    const currentStory = stories.find((s) => s.id === room.currentStoryId);
    if (!currentStory) return;

    // Perguntar se quer marcar para reformular
    const result = await Swal.fire({
      title: "Reformular User Story?",
      text: `Marcar "${currentStory.title}" para reformulação? Esta story precisará ser revista antes de ser estimada.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#f59e0b",
      cancelButtonColor: "#9ca3af",
      confirmButtonText: "Sim, reformular",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
      background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
      color: "#1f1631",
    });

    if (result.isConfirmed) {
      try {
        // Remover estimativa local se existir
        removeEstimation(sprintId, currentStory.id);

        // Marcar como reformular no backend
        await markStoryAsRework(sprintId, currentStory.id);

        // Recarregar sprint do backend
        await loadOne(sprintId);

        // Recarregar user stories do backend para pegar os dados atualizados
        const updatedStories = await fetchUserStories({ sprintId });

        // Atualizar o store local com as stories atualizadas
        initRoom(sprintId, updatedStories);

        await Swal.fire({
          title: "Marcada para Reformular",
          text: `"${currentStory.title}" foi marcada para reformulação.`,
          icon: "info",
          timer: 2000,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
        });

        // Avançar para próxima no socket
        const currentIndex = updatedStories.findIndex(
          (s) => s.id === room.currentStoryId,
        );
        const nextStory = updatedStories[currentIndex + 1];
        if (nextStory) {
          socket.emit("change-story", { sprintId, storyId: nextStory.id });
        }
      } catch (error) {
        console.error("Erro ao marcar story para reformular:", error);
      }
    }
  };

  const onEndSession = async () => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem encerrar a sessão de votação.",
        icon: "error",
      });
      return;
    }
    // Obter dados atualizados da sprint
    const sprintData = useSprints.getState().current;
    const votedStories = sprintData?.votingSession?.votedStories || [];
    const skippedStories = sprintData?.votingSession?.skippedStories || [];
    const reworkStories = stories.filter((s) => s.votingStatus === "rework");
    const totalStories = stories.length;
    const pendingStories =
      totalStories -
      votedStories.length -
      skippedStories.length -
      reworkStories.length;

    // Se houver stories pendentes, mostrar aviso
    if (pendingStories > 0) {
      const result = await Swal.fire({
        title: "Atenção: Stories Pendentes",
        html: `
          <div style="text-align: left; padding: 0 1rem;">
            <p style="margin-bottom: 1rem;">Ainda existem <strong>${pendingStories}</strong> user ${pendingStories === 1 ? "story" : "stories"} que não foram votadas, puladas ou marcadas para reformular:</p>
            <div style="background: #fef3c7; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
              <ul style="list-style: none; padding: 0; margin: 0;">
                <li style="padding: 0.3rem 0;"><strong>${votedStories.length}</strong> votadas</li>
                <li style="padding: 0.3rem 0;"><strong>${skippedStories.length}</strong> puladas</li>
                <li style="padding: 0.3rem 0;"><strong>${reworkStories.length}</strong> reformular</li>
                <li style="padding: 0.3rem 0;"><strong>${pendingStories}</strong> pendentes</li>
              </ul>
            </div>
            <p style="margin-top: 1rem; font-size: 0.9rem; color: #92400e;">
              <strong>Recomendação:</strong> Vote, pule ou marque para reformular todas as stories antes de encerrar a sessão.
            </p>
            <p style="margin-top: 0.5rem; font-size: 0.85rem; color: #6b7280;">
              Você ainda poderá estimar as stories pendentes em uma nova sessão.
            </p>
          </div>
        `,
        icon: "warning",
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonColor: "#ef4444",
        denyButtonColor: "#c084fc",
        cancelButtonColor: "#9ca3af",
        confirmButtonText: "Sim, encerrar mesmo assim",
        denyButtonText: "Continuar votando",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
        width: "600px",
      });

      if (result.isDenied || result.isDismissed) {
        return; // Continuar votando
      }

      if (!result.isConfirmed) {
        return; // Cancelado
      }
    } else {
      // Todas as stories foram processadas
      const result = await Swal.fire({
        title: "Todas as Stories Processadas!",
        html: `
          <div style="text-align: left; padding: 0 1rem;">
            <p style="margin-bottom: 1rem;">Parabéns! Todas as user stories foram processadas:</p>
            <div style="background: #d1fae5; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
              <ul style="list-style: none; padding: 0; margin: 0;">
                <li style="padding: 0.3rem 0;"><strong>${votedStories.length}</strong> votadas com sucesso</li>
                ${skippedStories.length > 0 ? `<li style="padding: 0.3rem 0;"><strong>${skippedStories.length}</strong> puladas</li>` : ""}
                ${reworkStories.length > 0 ? `<li style="padding: 0.3rem 0;"><strong>${reworkStories.length}</strong> reformular</li>` : ""}
              </ul>
            </div>
            <p style="margin-top: 1rem; font-size: 0.9rem; color: #065f46;">
              <strong>Deseja encerrar a sessão de votação?</strong>
            </p>
          </div>
        `,
        icon: "success",
        showCancelButton: true,
        confirmButtonColor: "#10b981",
        cancelButtonColor: "#9ca3af",
        confirmButtonText: "Encerrar Sessão",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
        width: "600px",
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    // Encerrar sessão
    try {
      await endVotingSession(sprintId);

      // Recarregar sprint para atualizar status
      await useSprints.getState().loadOne(sprintId);

      await Swal.fire({
        title: "Sessão Encerrada!",
        html: `
          <p>A sessão de votação foi finalizada com sucesso.</p>
          <br/>
          <p style="font-size: 0.9rem; color: #6b7280;">
            Redirecionando para o gerenciamento da sprint...
          </p>
        `,
        icon: "success",
        timer: 2500,
        showConfirmButton: false,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
      });

      // Redirecionar para página de gerenciamento
      nav(`/sprints/${sprintId}`);
    } catch (error) {
      console.error("Erro ao encerrar sessão:", error);

      // Verificar se a sessão já foi encerrada
      if (error.response?.status === 400) {
        await Swal.fire({
          title: "Sessão Já Encerrada",
          html: `
            <p>A sessão de votação já foi encerrada por outro moderador.</p>
            <br/>
            <p style="font-size: 0.9rem; color: #6b7280;">
              Redirecionando para o gerenciamento da sprint...
            </p>
          `,
          icon: "info",
          timer: 2500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
        });
        nav(`/sprints/${sprintId}`);
        return;
      }

      Swal.fire({
        title: "Erro",
        text:
          error.response?.data?.error || "Não foi possível encerrar a sessão.",
        icon: "error",
        confirmButtonColor: "#c084fc",
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
      });
    }
  };

  const onRegistrarEst = async () => {
    if (!canModerate) {
      Swal.fire({
        title: "Ação não permitida",
        text: "Apenas o Product Owner e Scrum Master podem registrar estimativas e avançar.",
        icon: "error",
      });
      return;
    }
    const currentStory = stories.find((s) => s.id === room.currentStoryId);
    if (!currentStory) return;

    // Calcular média usando os valores numéricos corretos
    // ? e Coffee têm valor 0
    const numericVotes = Object.values(votes)
      .map((v) => getNumericValue(v))
      .filter((v) => v !== null);

    const media =
      numericVotes.length > 0
        ? (
            numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length
          ).toFixed(1)
        : null;

    const estimation = {
      id: crypto.randomUUID(),
      storyId: currentStory.id,
      storyTitle: currentStory.title,
      media,
      votes: { ...votes },
      timestamp: Date.now(),
    };

    socket.emit("register-estimation", { sprintId, estimation });

    // Marcar story como votada no backend
    try {
      await markStoryAsVoted(sprintId, currentStory.id, media);

      // Recarregar sprint para atualizar sessão
      await loadOne(sprintId);

      // Recarregar user stories do backend para pegar os dados atualizados
      const updatedStories = await fetchUserStories({ sprintId });

      // Atualizar o store local com as stories atualizadas
      initRoom(sprintId, updatedStories);

      await Swal.fire({
        title: "Estimativa Registrada!",
        text: `User Story "${currentStory.title}" foi estimada com sucesso`,
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
        customClass: {
          popup: "swal-custom-popup",
        },
      });

      // Avançar para próxima usando as stories atualizadas
      const currentIndex = updatedStories.findIndex(
        (s) => s.id === room.currentStoryId,
      );
      const nextStory = updatedStories[currentIndex + 1];
      if (nextStory) {
        socket.emit("change-story", { sprintId, storyId: nextStory.id });
      }
    } catch (error) {
      console.error("Erro ao marcar story como votada:", error);
      await Swal.fire({
        title: "Erro",
        text: "Não foi possível salvar a estimativa. Tente novamente.",
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const onSendChat = (text) => {
    // Criar mensagem localmente para exibir imediatamente
    const message = {
      id: Date.now().toString(),
      name: me,
      text,
      timestamp: Date.now(),
    };

    // Adicionar localmente (apenas para o remetente)
    addChatMessageLocal(sprintId, message);

    // Enviar para outros usuários via socket
    socket.emit("chat-message", { sprintId, userName: me, text });
  };

  const leave = () => {
    socket.emit("leave-room", { sprintId, userName: me });
    nav("/sprints", { replace: true });
  };

  const shareLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/sprints/${sprintId}/sala`
      : "";
  const copyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareLink);

      Swal.fire({
        title: "Link Copiado!",
        text: "Compartilhe este link com sua equipe para que possam participar da sessão de votação.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
        customClass: {
          popup: "swal-custom-popup",
        },
      });
    }
  };

  return (
    <div
      className="container section"
      style={{ maxWidth: 1400, paddingTop: 100 }}
    >
      {/* Header da Sala */}
      <div
        className="card"
        style={{
          padding: "1.5rem 2rem",
          marginBottom: 20,
          background: "linear-gradient(135deg, #1f1631 0%, #3a2c5c 100%)",
          color: "#ffffff",
          borderRadius: "1rem",
        }}
      >
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <div
              style={{ fontSize: "0.875rem", opacity: 0.8, marginBottom: 4 }}
            >
              Sessão de Planning Poker
            </div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>
              {sprintData?.name || "Sala de Votação"}
            </h1>
            {!sprintData && (
              <p style={{ fontSize: "0.75rem", opacity: 0.6, marginTop: 4 }}>
                Você entrou via link compartilhado
              </p>
            )}
          </div>
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  color: "#c084fc",
                }}
              >
                {stories.length}
              </div>
              <div style={{ fontSize: "0.75rem", opacity: 0.8 }}>Stories</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  color: "#4ade80",
                }}
              >
                {participantes.length || 1}
              </div>
              <div style={{ fontSize: "0.75rem", opacity: 0.8 }}>
                Participantes
              </div>
            </div>
            {canModerate && (
              <button
                className="btn btn-sm"
                onClick={copyLink}
                style={{ background: "#c084fc", border: "none" }}
              >
                Compartilhar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Indicador de Progresso da Sessão */}
      {(() => {
        const totalStories = stories.length;
        const pendingCount = Math.max(
          0,
          totalStories - votedCount - skippedCount - reworkCount,
        );
        const progressPercent =
          totalStories > 0
            ? ((votedCount + skippedCount + reworkCount) / totalStories) * 100
            : 0;

        return (
          <div
            className="card"
            style={{
              padding: "1rem 1.5rem",
              marginBottom: 20,
              background: "#f9fafb",
              borderRadius: "1rem",
              border: "2px solid #e5e7eb",
            }}
          >
            <div style={{ marginBottom: "0.75rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "#374151",
                  }}
                >
                  Progresso da Sessão
                </span>
                <span
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 700,
                    color: "#6b7280",
                  }}
                >
                  {votedCount + skippedCount + reworkCount} / {totalStories}
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: "8px",
                  background: "#e5e7eb",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${progressPercent}%`,
                    height: "100%",
                    background:
                      "linear-gradient(90deg, #c084fc 0%, #a855f7 100%)",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: "1rem",
                flexWrap: "wrap",
                fontSize: "0.8rem",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <span style={{ color: "#6b7280" }}>
                  <strong style={{ color: "#10b981" }}>{votedCount}</strong>{" "}
                  votadas
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <span style={{ color: "#6b7280" }}>
                  <strong style={{ color: "#6366f1" }}>{skippedCount}</strong>{" "}
                  puladas
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <span style={{ color: "#6b7280" }}>
                  <strong style={{ color: "#f59e0b" }}>{reworkCount}</strong>{" "}
                  reformular
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <span style={{ color: "#6b7280" }}>
                  <strong style={{ color: "#9ca3af" }}>{pendingCount}</strong>{" "}
                  pendentes
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      <div className="sprint-room-container">
        {/* ÁREA PRINCIPAL - Votação */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* User Story Atual */}
          {storyAtual ? (
            <div
              className="card"
              style={{
                padding: "1.5rem",
                background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
                border: "3px solid #4ade80",
                borderRadius: "1rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "start", gap: 12 }}>
                <div
                  className="badge badge-lg"
                  style={{
                    background: "#4ade80",
                    color: "#ffffff",
                    fontSize: "1rem",
                    padding: "0.5rem 1rem",
                    fontWeight: 700,
                  }}
                >
                  Votando Agora
                </div>
                <div style={{ flex: 1 }}>
                  <h2
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 700,
                      margin: "0 0 8px 0",
                      color: "#1f1631",
                    }}
                  >
                    {storyAtual.title}
                  </h2>
                  {storyAtual.description && (
                    <p style={{ fontSize: "0.95rem", opacity: 0.8, margin: 0 }}>
                      {storyAtual.description}
                    </p>
                  )}
                  {storyAtual.acceptanceCriteria && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: "1rem",
                        background: "#ffffff",
                        borderRadius: "0.5rem",
                        border: "1px solid #d1fae5",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "#059669",
                          marginBottom: 6,
                        }}
                      >
                        Critérios de Aceitação:
                      </div>
                      <pre
                        style={{
                          fontSize: "0.85rem",
                          opacity: 0.9,
                          margin: 0,
                          whiteSpace: "pre-wrap",
                          fontFamily: "inherit",
                          lineHeight: 1.5,
                        }}
                      >
                        {storyAtual.acceptanceCriteria}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="card"
              style={{
                padding: "3rem",
                textAlign: "center",
                background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                border: "3px dashed #f59e0b",
                borderRadius: "1rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  marginBottom: 8,
                  color: "#92400e",
                }}
              >
                {canModerate
                  ? "Selecione uma User Story para começar"
                  : "Aguardando o moderador iniciar a votação"}
              </h3>
              <p
                style={{ fontSize: "0.95rem", opacity: 0.7, color: "#92400e" }}
              >
                {canModerate
                  ? "Clique em uma User Story na lista ao lado para iniciar a sessão"
                  : "Em breve começaremos a estimar as histórias desta sprint"}
              </p>
            </div>
          )}

          {/* Área de Votação */}
          {storyAtual && (
            <div
              className="card"
              style={{ padding: "1.5rem", borderRadius: "1rem" }}
            >
              {/* Status da Votação */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 20,
                  padding: "1rem",
                  background: status === "voting" ? "#eff6ff" : "#f0fdf4",
                  borderRadius: "0.75rem",
                  border:
                    status === "voting"
                      ? "2px solid #3b82f6"
                      : "2px solid #4ade80",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      background: status === "voting" ? "#3b82f6" : "#4ade80",
                      animation:
                        status === "voting" ? "pulse 2s infinite" : "none",
                    }}
                  />
                  <span style={{ fontWeight: 600, fontSize: "1rem" }}>
                    {status === "voting"
                      ? "Votação em Andamento"
                      : "Votos Revelados"}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <div style={{ fontSize: "0.875rem" }}>
                    <b>Meu voto:</b>{" "}
                    <span
                      className="badge"
                      style={{
                        background: myVote ? "#c084fc" : "#e5e7eb",
                        color: myVote ? "#ffffff" : "#6b7280",
                        fontSize: "0.875rem",
                        padding: "0.4rem 0.8rem",
                        marginLeft: 8,
                      }}
                    >
                      {myVote || "Não votou"}
                    </span>
                  </div>
                  {todosVotaram && status === "voting" && (
                    <div
                      className="badge badge-success"
                      style={{ fontSize: "0.875rem", padding: "0.5rem 0.8rem" }}
                    >
                      Todos votaram!
                    </div>
                  )}
                </div>
              </div>

              {/* Cartas de Votação */}
              <div style={{ marginBottom: 24 }}>
                <h3
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    marginBottom: 12,
                    opacity: 0.7,
                    textAlign: "center",
                  }}
                >
                  {status === "voting"
                    ? "SELECIONE SUA ESTIMATIVA"
                    : "SUA ESCOLHA"}
                </h3>
                <CartasFibonacci
                  deck={deck}
                  meuVoto={myVote}
                  onVote={onVote}
                  statusSessao={status}
                />
              </div>

              {/* Mesa de Participantes */}
              <div>
                <h3
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    marginBottom: 12,
                    opacity: 0.7,
                    textAlign: "center",
                  }}
                >
                  MESA DE VOTAÇÃO ({participantes.length} participantes)
                </h3>
                <MesaDeReunioes
                  participantes={participantes}
                  votos={votes}
                  statusSessao={status}
                  meuNome={me}
                />
              </div>

              {/* Média dos Votos - Após Revelar */}
              {status === "revealed" &&
                Object.keys(votes).length > 0 &&
                (() => {
                  // Calcular média usando os valores numéricos corretos
                  // ? e Coffee têm valor 0
                  const numericVotes = Object.values(votes)
                    .map((v) => getNumericValue(v))
                    .filter((v) => v !== null);

                  const media =
                    numericVotes.length > 0
                      ? (
                          numericVotes.reduce((a, b) => a + b, 0) /
                          numericVotes.length
                        ).toFixed(1)
                      : null;

                  if (media) {
                    return (
                      <div
                        style={{
                          marginTop: 16,
                          padding: "1rem 1.5rem",
                          background:
                            "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
                          borderRadius: "0.75rem",
                          border: "2px solid #10b981",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 600,
                            color: "#065f46",
                            marginBottom: 4,
                          }}
                        >
                          MÉDIA DA ESTIMATIVA
                        </div>
                        <div
                          style={{
                            fontSize: "2rem",
                            fontWeight: 700,
                            color: "#059669",
                          }}
                        >
                          {media} pontos
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "#047857",
                            marginTop: 4,
                          }}
                        >
                          Baseado em {numericVotes.length}{" "}
                          {numericVotes.length === 1 ? "voto" : "votos"}{" "}
                          numérico{numericVotes.length === 1 ? "" : "s"}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

              {/* Ações do Moderador */}
              {canModerate && (
                <div
                  style={{
                    marginTop: 24,
                    padding: "1.5rem",
                    background:
                      "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)",
                    borderRadius: "0.75rem",
                    border: "2px solid #c084fc",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      marginBottom: 12,
                      color: "#1f1631",
                    }}
                  >
                    CONTROLES DO MODERADOR
                  </h3>
                  <div className="flex gap-2 flex-wrap sprint-room-actions">
                    <button
                      className="btn btn-primary"
                      onClick={onReveal}
                      disabled={
                        !canModerate || !todosVotaram || status !== "voting"
                      }
                      style={{ flex: "1 1 auto" }}
                      title={
                        !canModerate
                          ? "Apenas PO e SM podem revelar votos"
                          : "Revelar os votos de todos"
                      }
                    >
                      Revelar Votos
                    </button>
                    <button
                      className="btn btn-ghost"
                      onClick={onRevote}
                      disabled={!canModerate || status !== "revealed"}
                      style={{ flex: "1 1 auto" }}
                      title={
                        !canModerate
                          ? "Apenas PO e SM podem iniciar revotação"
                          : "Iniciar nova rodada de votação"
                      }
                    >
                      Revotar
                    </button>
                    <button
                      className="btn btn-success"
                      onClick={onRegistrarEst}
                      disabled={
                        !canModerate ||
                        status !== "revealed" ||
                        Object.keys(votes).length === 0
                      }
                      style={{ flex: "1 1 auto" }}
                      title={
                        !canModerate
                          ? "Apenas PO e SM podem salvar estimativas"
                          : Object.keys(votes).length === 0
                            ? "Aguardando votos"
                            : "Salvar estimativa e avançar"
                      }
                    >
                      {Object.keys(votes).length === 0
                        ? "Sem votos"
                        : "Salvar e Próxima"}
                    </button>
                    <button
                      className="btn btn-outline"
                      onClick={onNextStory}
                      disabled={!canModerate}
                      style={{ flex: "0 1 auto" }}
                      title={
                        canModerate
                          ? "Pular esta story por enquanto"
                          : "Apenas PO e SM podem pular stories"
                      }
                    >
                      Pular
                    </button>
                    <button
                      className="btn btn-warning"
                      onClick={onReworkStory}
                      disabled={!canModerate}
                      style={{
                        flex: "0 1 auto",
                        background: "#f59e0b",
                        color: "#fff",
                      }}
                      title={
                        canModerate
                          ? "Marcar para reformular"
                          : "Apenas PO e SM podem reformular stories"
                      }
                    >
                      Reformular
                    </button>
                    <button
                      className="btn btn-error"
                      onClick={onEndSession}
                      disabled={!canModerate}
                      style={{ flex: "0 1 auto" }}
                      title={
                        canModerate
                          ? "Encerrar sessão de votação"
                          : "Apenas PO e SM podem encerrar a sessão"
                      }
                    >
                      Encerrar Sessão
                    </button>
                  </div>
                </div>
              )}

              {/* Ações do Participante */}
              {!canModerate && (
                <div
                  style={{
                    marginTop: 24,
                    padding: "1rem",
                    background: "#f9fafb",
                    borderRadius: "0.75rem",
                    textAlign: "center",
                  }}
                >
                  <p style={{ marginBottom: 12, opacity: 0.7 }}>
                    {status === "voting"
                      ? "Aguarde todos votarem. O moderador revelará os votos."
                      : "Votos revelados!"}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      justifyContent: "center",
                      flexWrap: "wrap",
                    }}
                  ></div>
                </div>
              )}
            </div>
          )}

          {/* Chat */}
          <div
            className="card"
            style={{
              padding: "1rem",
              borderRadius: "1rem",
              display: "flex",
              flexDirection: "column",
              height: "400px",
              minHeight: "400px",
              maxHeight: "400px",
            }}
          >
            <h3
              style={{
                fontSize: "1rem",
                fontWeight: 600,
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexShrink: 0,
              }}
            >
              💬 Chat da Equipe
            </h3>
            <div style={{ flex: 1, minHeight: 0 }}>
              <RoomChat messages={room.chat || []} onSend={onSendChat} />
            </div>
          </div>
        </div>

        {/* SIDEBAR - User Stories e Estimativas */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Lista de User Stories */}
          <div
            className="card sprint-room-stories-list"
            style={{
              padding: "1rem",
              maxHeight: 600,
              overflowY: "auto",
              borderRadius: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <h3 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>
                Backlog da Sprint
              </h3>
              <div style={{ display: "flex", gap: 6 }}>
                <div
                  className="badge"
                  style={{
                    fontSize: "0.75rem",
                    background:
                      processedCount === stories.length && stories.length > 0
                        ? "#10b981"
                        : "#8b5cf6",
                    color: "#ffffff",
                    fontWeight: 600,
                  }}
                >
                  {processedCount}/{stories.length}
                </div>
                <div
                  className="badge badge-ghost"
                  style={{ fontSize: "0.75rem" }}
                >
                  {stories.length} User Stories
                </div>
              </div>
            </div>

            {canModerate && stories.length > 0 && (
              <div
                style={{
                  padding: "0.75rem",
                  marginBottom: 12,
                  background: "#fef3c7",
                  border: "2px solid #fbbf24",
                  borderRadius: "0.5rem",
                  textAlign: "center",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  color: "#92400e",
                }}
              >
                Clique em uma story para votar
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {stories.map((st, index) => {
                const isActive = st.id === room.currentStoryId;

                // Pegar a ÚLTIMA estimativa desta story (sobrescrever antigas)
                const estimationsByStory = {};
                estimations.forEach((e) => {
                  estimationsByStory[e.storyId] = e;
                });

                // Verificar status de votação
                const isSkipped = skippedStoriesFromSession.includes(st.id);
                const isRework = st.votingStatus === "rework";

                // Uma story só é "estimada" se tem estimativa E não foi pulada E não está em rework E tem status "estimated"
                const hasEstimation = !!estimationsByStory[st.id];
                const isEstimated =
                  hasEstimation &&
                  !isSkipped &&
                  !isRework &&
                  st.votingStatus === "estimated";
                const estimation = estimationsByStory[st.id];

                return (
                  <div
                    key={st.id}
                    className="card"
                    style={{
                      padding: "1rem",
                      cursor: canModerate ? "pointer" : "default",
                      border: isActive
                        ? "3px solid #4ade80"
                        : isEstimated
                          ? "2px solid #10b981"
                          : isSkipped
                            ? "2px solid #6366f1"
                            : isRework
                              ? "2px solid #f59e0b"
                              : "1px solid #e5e7eb",
                      background: isActive
                        ? "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)"
                        : isEstimated
                          ? "linear-gradient(135deg, #f0fdf4 0%, #d1fae5 100%)"
                          : isSkipped
                            ? "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)"
                            : isRework
                              ? "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)"
                              : "#ffffff",
                      transition: "all 0.2s",
                      position: "relative",
                      opacity:
                        (isEstimated || isSkipped || isRework) && !isActive
                          ? 0.85
                          : 1,
                    }}
                    onClick={() => canModerate && onSetStory(st.id)}
                    onMouseEnter={(e) => {
                      if (canModerate && !isActive) {
                        e.currentTarget.style.borderColor = "#c084fc";
                        e.currentTarget.style.transform = "translateX(4px)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (canModerate && !isActive) {
                        e.currentTarget.style.borderColor = isEstimated
                          ? "#10b981"
                          : isSkipped
                            ? "#6366f1"
                            : isRework
                              ? "#f59e0b"
                              : "#e5e7eb";
                        e.currentTarget.style.transform = "translateX(0)";
                      }
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "start", gap: 10 }}
                    >
                      <div
                        className="badge"
                        style={{
                          background: isActive ? "#4ade80" : "#e5e7eb",
                          color: isActive ? "#ffffff" : "#6b7280",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          padding: "0.35rem 0.6rem",
                        }}
                      >
                        #{index + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: "0.9rem",
                            fontWeight: 600,
                            lineHeight: 1.4,
                            marginBottom: 4,
                            color: isActive ? "#166534" : "#1f1631",
                          }}
                        >
                          {st.title}
                        </div>
                        {st.description && (
                          <div
                            style={{
                              fontSize: "0.75rem",
                              opacity: 0.7,
                              lineHeight: 1.4,
                            }}
                          >
                            {st.description.length > 60
                              ? st.description.substring(0, 60) + "..."
                              : st.description}
                          </div>
                        )}
                        {isActive && (
                          <div
                            className="badge badge-success"
                            style={{
                              marginTop: 8,
                              fontSize: "0.7rem",
                              padding: "0.25rem 0.5rem",
                            }}
                          >
                            Em votação
                          </div>
                        )}
                        {isEstimated && (
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <div
                              className="badge"
                              style={{
                                background: "#10b981",
                                color: "#ffffff",
                                fontSize: "0.7rem",
                                padding: "0.25rem 0.5rem",
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              <span>✓</span> Estimada
                            </div>
                            <div
                              className="badge badge-primary"
                              style={{
                                fontSize: "0.7rem",
                                padding: "0.25rem 0.5rem",
                              }}
                            >
                              {estimation?.media ?? "—"} pts
                            </div>
                          </div>
                        )}
                        {isSkipped && !isEstimated && !isRework && (
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <div
                              className="badge"
                              style={{
                                background: "#6366f1",
                                color: "#ffffff",
                                fontSize: "0.7rem",
                                padding: "0.25rem 0.5rem",
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              Pulada
                            </div>
                          </div>
                        )}
                        {isRework && !isEstimated && (
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <div
                              className="badge"
                              style={{
                                background: "#f59e0b",
                                color: "#ffffff",
                                fontSize: "0.7rem",
                                padding: "0.25rem 0.5rem",
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              Reformular
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {stories.length === 0 && (
                <div
                  style={{
                    padding: "2rem",
                    textAlign: "center",
                    opacity: 0.6,
                  }}
                >
                  <p style={{ fontSize: "0.875rem", marginBottom: 12 }}>
                    Nenhuma User Story cadastrada
                  </p>
                  {canModerate && (
                    <button
                      className="btn btn-xs btn-primary"
                      onClick={() => nav(`/sprints/${sprintId}/gerenciar`)}
                    >
                      Cadastrar Stories
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Estimativas Salvas */}
          <div
            className="card sprint-room-estimations"
            style={{
              padding: "1rem",
              maxHeight: 300,
              overflowY: "auto",
              borderRadius: "1rem",
            }}
          >
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 12 }}>
              Estimativas Finalizadas
            </h3>
            {estimations.length === 0 ? (
              <div
                style={{ textAlign: "center", padding: "2rem", opacity: 0.6 }}
              >
                <p style={{ fontSize: "0.875rem" }}>
                  Nenhuma estimativa salva ainda
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(() => {
                  // Organizar por user story (sobrescrever estimativas antigas com novas)
                  const estimationsByStory = {};

                  estimations.forEach((e) => {
                    // Sobrescreve sempre com a estimativa mais recente
                    estimationsByStory[e.storyId] = e;
                  });

                  // Filtrar apenas stories que realmente estão estimadas (não puladas, não reformuladas)
                  const validEstimations = Object.values(
                    estimationsByStory,
                  ).filter((e) => {
                    const story = stories.find((s) => s.id === e.storyId);
                    if (!story) return false;

                    const isSkipped = skippedStoriesFromSession.includes(
                      e.storyId,
                    );
                    const isRework = story.votingStatus === "rework";
                    const isEstimated = story.votingStatus === "estimated";

                    // Só mostrar se está com status "estimated" e não foi pulada nem marcada para reformular
                    return isEstimated && !isSkipped && !isRework;
                  });

                  if (validEstimations.length === 0) {
                    return (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "2rem",
                          opacity: 0.6,
                        }}
                      >
                        <p style={{ fontSize: "0.875rem" }}>
                          Nenhuma estimativa salva ainda
                        </p>
                      </div>
                    );
                  }

                  return validEstimations.map((e) => (
                    <div
                      key={e.storyId}
                      style={{
                        padding: "0.75rem",
                        background:
                          "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)",
                        border: "1px solid #e9d5ff",
                        borderRadius: "0.5rem",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          marginBottom: 4,
                        }}
                      >
                        {e.storyTitle}
                      </div>
                      <div style={{ fontSize: "0.75rem", opacity: 0.7 }}>
                        Pontos:{" "}
                        <span
                          className="badge badge-primary"
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.6rem",
                            marginLeft: 4,
                          }}
                        >
                          {e.media ?? "—"}
                        </span>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
