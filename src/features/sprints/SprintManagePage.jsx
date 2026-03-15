import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { useSprints } from "../../store/useSprints";
import { useProjects } from "../../store/useProjects";
import { useTeam } from "../../store/useTeam";
import {
  fetchUserStories,
  createUserStory,
  updateUserStory,
  deleteUserStory,
} from "../../services/userstories";
import { startVotingSession } from "../../services/votingSession";
import { useAuth } from "../../store/useAuth";
import { useI18n } from "../../i18n/I18nContext";
import Swal from "sweetalert2";

export default function SprintManagePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { current, loadOne } = useSprints();
  const { current: project, loadOne: loadProject } = useProjects();
  const { members, load: loadTeam } = useTeam();
  const { t } = useI18n();

  const [stories, setStories] = useState([]);
  const [estimations, setEstimations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    acceptanceCriteria: "",
  });
  const [errors, setErrors] = useState({});

  // Verifica se o usuário atual é PO do projeto (membro do time com role PO)
  const userTeamMember = members.find((m) => m.userId === user?.id);
  const isProjectOwner = userTeamMember?.role === "PO";

  const loadData = async () => {
    setLoading(true);
    await loadOne(id);
    const userStories = await fetchUserStories({ sprintId: id });
    setStories(userStories);

    // Buscar estimativas da sprint
    try {
      const response = await fetch(
        `http://localhost:3333/api/estimations/sprint/${id}`,
      );
      if (response.ok) {
        const data = await response.json();
        setEstimations(data);
      }
    } catch (error) {
      console.error("Erro ao buscar estimações:", error);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  // Carregar projeto quando a sprint for carregada
  useEffect(() => {
    if (current?.projectId) {
      loadProject(current.projectId);
      loadTeam(current.projectId);
    }
  }, [current?.projectId, loadProject, loadTeam]);

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setErrors({ title: "Título é obrigatório" });
      return;
    }

    try {
      if (editingId) {
        // Modo edição
        await updateUserStory(editingId, form);

        await Swal.fire({
          title: "Sucesso!",
          text: "User Story atualizada com sucesso",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
      } else {
        // Modo criação
        await createUserStory({
          sprintId: id,
          ...form,
        });

        await Swal.fire({
          title: "Sucesso!",
          text: "User Story criada com sucesso",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
      }

      setForm({ title: "", description: "", acceptanceCriteria: "" });
      setShowForm(false);
      setEditingId(null);
      setErrors({});
      loadData();
    } catch (error) {
      Swal.fire({
        title: "Erro",
        text: `Não foi possível ${editingId ? "atualizar" : "criar"} a User Story`,
        icon: "error",
        confirmButtonColor: "#c084fc",
        confirmButtonText: "OK",
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
        customClass: {
          popup: "swal-custom-popup",
        },
      });
    }
  };

  const handleEdit = (story) => {
    setEditingId(story.id);
    setForm({
      title: story.title,
      description: story.description || "",
      acceptanceCriteria: story.acceptanceCriteria || "",
    });
    setShowForm(true);
    setErrors({});

    // Scroll suave para o formulário
    setTimeout(() => {
      const formElement = document.querySelector(".user-story-form");
      if (formElement) {
        formElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  const handleStartVotingSession = async () => {
    if (!stories.length) {
      await Swal.fire({
        title: "Atenção",
        text: "Adicione user stories antes de iniciar a sessão de votação.",
        icon: "warning",
        confirmButtonColor: "#c084fc",
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
      });
      return;
    }

    // Verificar se a sessão anterior foi encerrada
    if (
      current?.votingSession &&
      !current?.votingSession?.isActive &&
      current?.votingSession?.endedAt
    ) {
      const votedCount = current?.votingSession?.votedStories?.length || 0;
      const skippedCount = current?.votingSession?.skippedStories?.length || 0;
      const reworkCount = stories.filter(
        (s) => s.votingStatus === "rework",
      ).length;
      const pendingCount =
        stories.length - votedCount - skippedCount - reworkCount;

      // Se houver stories pendentes, oferecer criar nova sessão
      if (pendingCount > 0) {
        const result = await Swal.fire({
          title: "Nova Sessão de Votação",
          html: `
            <div style="text-align: left; padding: 0 1rem;">
              <p style="margin-bottom: 1rem;">Sessão anterior encerrada:</p>
              <div style="background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
                <ul style="list-style: none; padding: 0; margin: 0;">
                  <li style="padding: 0.3rem 0;"><strong>${votedCount}</strong> stories votadas</li>
                  <li style="padding: 0.3rem 0;"><strong>${skippedCount}</strong> stories puladas</li>
                  ${reworkCount > 0 ? `<li style="padding: 0.3rem 0;"><strong>${reworkCount}</strong> stories reformular</li>` : ""}
                </ul>
              </div>
              <div style="background: #e0e7ff; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
                <p style="margin: 0; font-weight: 600;">
                  <strong>${pendingCount}</strong> ${pendingCount === 1 ? "story pendente" : "stories pendentes"} de votação
                </p>
              </div>
              <p style="margin-top: 1rem; font-size: 0.9rem; color: #6b7280;">
                Deseja iniciar uma nova sessão para votar as stories pendentes?
              </p>
            </div>
          `,
          icon: "question",
          showCancelButton: true,
          confirmButtonColor: "#c084fc",
          cancelButtonColor: "#9ca3af",
          confirmButtonText: "Iniciar Nova Sessão",
          cancelButtonText: "Cancelar",
          reverseButtons: true,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          width: "600px",
        });

        if (!result.isConfirmed) {
          return;
        }
        // Continua para criar a sessão abaixo
      } else {
        // Todas as stories já foram votadas
        await Swal.fire({
          title: "Todas as Stories Votadas",
          html: `
            <div style="text-align: left; padding: 0 1rem;">
              <p style="margin-bottom: 1rem;">Todas as user stories já foram processadas:</p>
              <div style="background: #d1fae5; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0;">
                <ul style="list-style: none; padding: 0; margin: 0;">
                  <li style="padding: 0.3rem 0;"><strong>${votedCount}</strong> stories votadas</li>
                  ${skippedCount > 0 ? `<li style="padding: 0.3rem 0;"><strong>${skippedCount}</strong> stories puladas</li>` : ""}
                  ${reworkCount > 0 ? `<li style="padding: 0.3rem 0;"><strong>${reworkCount}</strong> stories reformular</li>` : ""}
                </ul>
              </div>
              <p style="margin-top: 1rem; font-size: 0.9rem; color: #6b7280;">
                Adicione novas user stories para iniciar uma nova sessão.
              </p>
            </div>
          `,
          icon: "info",
          confirmButtonColor: "#c084fc",
          confirmButtonText: "Entendi",
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          width: "600px",
        });
        return;
      }
    }

    // Verificar se já existe sessão ativa
    if (current?.votingSession?.isActive) {
      const result = await Swal.fire({
        title: "Sessão Já Ativa",
        html: `
          <p>Já existe uma sessão de votação em andamento.</p>
          <br/>
          <strong>Deseja continuar na sala existente?</strong>
        `,
        icon: "info",
        showCancelButton: true,
        confirmButtonColor: "#c084fc",
        cancelButtonColor: "#9ca3af",
        confirmButtonText: "Entrar na Sala",
        cancelButtonText: "Cancelar",
        reverseButtons: true,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
      });

      if (result.isConfirmed) {
        navigate(`/sprints/${id}/sala`);
      }
      return;
    }

    // Confirmar início da sessão
    const votedCount = current?.votingSession?.votedStories?.length || 0;
    const skippedCount = current?.votingSession?.skippedStories?.length || 0;
    const pendingCount = stories.length - votedCount - skippedCount;

    const result = await Swal.fire({
      title: "Iniciar Sessão de Votação?",
      html: `
        <div style="text-align: left; padding: 0 1rem;">
          <p style="margin-bottom: 1rem;">Uma nova sessão de Planning Poker será criada com:</p>
          <ul style="list-style: none; padding: 0;">
            <li style="padding: 0.5rem; background: #f3f4f6; margin: 0.5rem 0; border-radius: 0.5rem;">
              <strong>${stories.length}</strong> User Stories
            </li>
            ${
              votedCount > 0
                ? `
              <li style="padding: 0.5rem; background: #d1fae5; margin: 0.5rem 0; border-radius: 0.5rem;">
                <strong>${votedCount}</strong> já votadas
              </li>
            `
                : ""
            }
            ${
              skippedCount > 0
                ? `
              <li style="padding: 0.5rem; background: #fef3c7; margin: 0.5rem 0; border-radius: 0.5rem;">
                <strong>${skippedCount}</strong> puladas anteriormente
              </li>
            `
                : ""
            }
            ${
              pendingCount > 0
                ? `
              <li style="padding: 0.5rem; background: #e0e7ff; margin: 0.5rem 0; border-radius: 0.5rem;">
                <strong>${pendingCount}</strong> pendentes de votação
              </li>
            `
                : ""
            }
          </ul>
          <p style="margin-top: 1rem; font-size: 0.9rem; color: #6b7280;">
            <em>Você será redirecionado para a sala de votação</em>
          </p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#c084fc",
      cancelButtonColor: "#9ca3af",
      confirmButtonText: "Iniciar Sessão",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
      background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
      color: "#1f1631",
      width: "600px",
    });

    if (result.isConfirmed) {
      try {
        await startVotingSession(id, user.id);

        // Recarregar dados da sprint para atualizar status
        await loadData();

        await Swal.fire({
          title: "Sessão Iniciada!",
          text: "Redirecionando para a sala de votação...",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
        });

        navigate(`/sprints/${id}/sala`);
      } catch (error) {
        Swal.fire({
          title: "Erro",
          text: "Não foi possível iniciar a sessão. Tente novamente.",
          icon: "error",
          confirmButtonColor: "#c084fc",
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
        });
      }
    }
  };

  const handleDelete = async (story) => {
    const result = await Swal.fire({
      title: "Excluir User Story?",
      text: `Tem certeza que deseja excluir "${story.title}"? Esta ação não pode ser desfeita.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#9ca3af",
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
      background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
      color: "#1f1631",
      customClass: {
        popup: "swal-custom-popup",
        title: "swal-custom-title",
        htmlContainer: "swal-custom-text",
        confirmButton: "swal-custom-confirm",
        cancelButton: "swal-custom-cancel",
      },
    });

    if (result.isConfirmed) {
      try {
        await deleteUserStory(story.id);
        await Swal.fire({
          title: "Excluída!",
          text: "User Story excluída com sucesso.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
        loadData();
      } catch (error) {
        Swal.fire({
          title: "Erro",
          text: "Não foi possível excluir a User Story.",
          icon: "error",
          confirmButtonColor: "#c084fc",
          confirmButtonText: "OK",
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="card">Carregando...</div>
      </div>
    );
  }

  const formatDateBR = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
  };

  return (
    <div className="container section">
      <PageHeader
        title={`Sprint: ${current?.name || ""}`}
        subtitle={`Inicio: ${formatDateBR(current?.startDate)} Fim: ${formatDateBR(current?.endDate)}`}
        actions={
          <div className="flex gap-2 flex-wrap">
            <Link className="btn btn-ghost btn-sm" to="/sprints">
              Voltar
            </Link>
            {isProjectOwner && (
              <>
                <Link className="btn btn-sm" to={`/sprints/${id}/editar`}>
                  Editar Sprint
                </Link>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleStartVotingSession}
                  disabled={stories.length === 0}
                >
                  {current?.votingSession?.isActive
                    ? "Continuar Sessão"
                    : "Iniciar Sessão de Votação"}
                </button>
              </>
            )}
          </div>
        }
      />

      <div className="mt-6">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h2 className="text-xl font-semibold">User Stories</h2>
          {isProjectOwner && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingId(null);
                setForm({ title: "", description: "", acceptanceCriteria: "" });
                setErrors({});
                setShowForm(!showForm);
              }}
            >
              {showForm ? "Cancelar" : "Nova User Story"}
            </button>
          )}
        </div>

        {showForm && (
          <div className="form-card mb-4 user-story-form">
            <form onSubmit={handleCreate} className="form-layout">
              <div className="form-field">
                <label className="form-label">
                  <span>Título</span>
                  <span className="form-label-required">*</span>
                </label>
                <input
                  className={`input input-bordered w-full ${errors.title ? "form-input-error" : ""}`}
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    if (errors.title) setErrors({ ...errors, title: null });
                  }}
                  placeholder="Ex: Como usuário, quero fazer login..."
                  required
                />
                {errors.title && <p className="form-error">{errors.title}</p>}
              </div>

              <div className="form-field">
                <label className="form-label">Descrição</label>
                <textarea
                  className="textarea textarea-bordered w-full form-textarea"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Detalhes da história..."
                  rows={3}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Critérios de Aceitação</label>
                <textarea
                  className="textarea textarea-bordered w-full form-textarea"
                  value={form.acceptanceCriteria}
                  onChange={(e) =>
                    setForm({ ...form, acceptanceCriteria: e.target.value })
                  }
                  placeholder="- Critério 1&#10;- Critério 2..."
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm({
                      title: "",
                      description: "",
                      acceptanceCriteria: "",
                    });
                    setErrors({});
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Atualizar User Story" : "Criar User Story"}
                </button>
              </div>
            </form>
          </div>
        )}

        {stories.length === 0 ? (
          <div className="list-card text-center">
            <p className="mb-2 font-medium">
              Nenhuma User Story cadastrada ainda.
            </p>
            <p className="text-sm opacity-70">
              Crie User Stories para poder iniciar uma sessão de votação.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {stories.map((story) => {
              // Buscar estimativa desta story (sobrescrever antigas com nova)
              const estimationsByStory = {};
              estimations.forEach((e) => {
                estimationsByStory[e.storyId] = e;
              });
              const estimation = estimationsByStory[story.id];
              const isVoted = !!estimation;

              // Determinar status da story
              const votingStatus = story.votingStatus || "pending";
              const isSkipped = votingStatus === "skipped";
              const isRework = votingStatus === "rework";
              const isEstimated = votingStatus === "estimated";

              return (
                <div key={story.id} className="list-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "start",
                      marginBottom: 8,
                      gap: "0.5rem",
                    }}
                  >
                    <div className="list-card-title" style={{ flex: 1 }}>
                      Título: {story.title}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "0.5rem",
                        alignItems: "center",
                      }}
                    >
                      {isEstimated && estimation && (
                        <div
                          className="badge badge-success"
                          style={{
                            fontSize: "0.9rem",
                            padding: "0.4rem 0.8rem",
                            fontWeight: 600,
                            background: "#10b981",
                            color: "#ffffff",
                          }}
                        >
                          {estimation.media} pts
                        </div>
                      )}
                      {isSkipped && (
                        <div
                          className="badge"
                          style={{
                            fontSize: "0.9rem",
                            padding: "0.4rem 0.8rem",
                            fontWeight: 600,
                            background: "#6366f1",
                            color: "#ffffff",
                          }}
                        >
                          Pulada
                        </div>
                      )}
                      {isRework && (
                        <div
                          className="badge"
                          style={{
                            fontSize: "0.9rem",
                            padding: "0.4rem 0.8rem",
                            fontWeight: 600,
                            background: "#f59e0b",
                            color: "#ffffff",
                          }}
                        >
                          Reformular
                        </div>
                      )}
                      {!isEstimated && !isSkipped && !isRework && (
                        <div
                          className="badge"
                          style={{
                            fontSize: "0.9rem",
                            padding: "0.4rem 0.8rem",
                            fontWeight: 600,
                            background: "#e5e7eb",
                            color: "#6b7280",
                          }}
                        >
                          Pendente
                        </div>
                      )}
                    </div>
                  </div>

                  {story.description && (
                    <p className="list-card-subtitle">
                      Descrição: {story.description}
                    </p>
                  )}

                  {story.acceptanceCriteria && (
                    <div
                      className="mt-2 p-2 rounded"
                      style={{ background: "#f9fafb" }}
                    >
                      <div className="text-xs font-medium opacity-70 mb-1">
                        Critérios de Aceitação:
                      </div>
                      <pre
                        className="text-xs opacity-70 whitespace-pre-wrap"
                        style={{ fontFamily: "inherit" }}
                      >
                        {story.acceptanceCriteria}
                      </pre>
                    </div>
                  )}

                  <div className="list-card-actions">
                    {isProjectOwner && (
                      <>
                        <button
                          className="btn btn-xs btn-outline"
                          onClick={() => handleEdit(story)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-xs btn-error"
                          onClick={() => handleDelete(story)}
                        >
                          Excluir
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
