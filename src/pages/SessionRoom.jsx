// src/pages/SessionRoom.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MesaDeReunioes from "../components/MesaDeReunioes";
import CartasFibonacci from "../components/CartasFibonacci";
import { db } from "../store/localDb";
import { socket } from "../services/socket";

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

export default function SessionRoom() {
  const { id } = useParams();
  const navigate = useNavigate();

  // nome do participante
  const [me] = useState(
    () =>
      localStorage.getItem("ef-name") || prompt("Seu nome:") || "Participante",
  );
  useMemo(() => localStorage.setItem("ef-name", me), [me]);

  // estado local da sessão e votos (espelha o que está no localDb)
  const [session, setSession] = useState(() => db.get("sessions", id) || null);
  const [votes, setVotes] = useState(() => session?.votes || {});

  // --- guarda alterações também no localDb para manter compatibilidade
  const setStatus = (status) => {
    setSession((s) => {
      const next = { ...s, status };
      db.update("sessions", id, { status });
      return next;
    });
  };
  const setVotesLocal = (newVotes) => {
    setVotes(newVotes);
    db.update("sessions", id, { votes: newVotes });
  };

  // --- SOCKET: entrar na sala e ouvir atualizações de votos
  useEffect(() => {
    if (!session) return;
    socket.emit("join", { sessionId: id, name: me });

    const onVoteUpdate = (serverVotes) => setVotesLocal(serverVotes);
    const onSessionUpdate = (payload) =>
      setSession((s) => ({ ...s, ...payload }));

    socket.on("vote:update", onVoteUpdate);
    socket.on("session:update", onSessionUpdate);

    return () => {
      socket.off("vote:update", onVoteUpdate);
      socket.off("session:update", onSessionUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, me, session]);

  if (!session) {
    return (
      <div className="container section">
        <div className="card">Sessão não encontrada.</div>
      </div>
    );
  }

  const myVote = votes[me] || null;
  const deck = DECKS[session.deck] || DECKS.fibonacci;

  // ---- Ações
  const doVote = (value) => {
    if (session.status !== "voting") return;
    // envia para o servidor
    socket.emit("vote", { sessionId: id, name: me, value });
    // otimista/local (caso o back ainda não tenha handler completo)
    setVotesLocal({ ...votes, [me]: value });
  };

  const reveal = () => {
    // se o seu backend tiver 'reveal', ele emite para todos
    socket.emit?.("reveal", { sessionId: id });
    // fallback local (se ainda não implementou no back)
    setStatus("revealed");
  };

  const clearVotes = () => {
    socket.emit?.("revote", { sessionId: id });
    setVotesLocal({});
    setStatus("voting");
  };

  const finish = () => {
    const valores = Object.values(votes || {});
    const final = valores.length ? valores.join(", ") : "—";
    db.update("sessions", id, { status: "closed", final });
    navigate(`/sessao/${id}/lobby`);
  };

  const participantes = Object.keys(votes);
  const todosVotaram =
    participantes.length > 0 && participantes.every((p) => votes[p]);

  return (
    <div className="container section" style={{ maxWidth: "1200px" }}>
      <h2>{session.title}</h2>

      <div className="card">
        <p>
          <b>Status:</b> {session.status}
        </p>
        <p>
          <b>Meu voto:</b> {myVote || "—"}
        </p>

        <CartasFibonacci
          deck={deck}
          meuVoto={myVote}
          onVote={doVote}
          statusSessao={session.status}
        />

        <MesaDeReunioes
          participantes={participantes}
          votos={votes}
          statusSessao={session.status}
          meuNome={me}
        />

        <div
          style={{
            display: "flex",
            gap: 10,
            marginTop: 16,
            justifyContent: "center",
          }}
        >
          <button
            className="btn btn-outline"
            onClick={reveal}
            disabled={!todosVotaram || session.status !== "voting"}
          >
            Revelar
          </button>
          {session.allowRevote && (
            <button className="btn btn-ghost" onClick={clearVotes}>
              Revotar
            </button>
          )}
          <button className="btn btn-primary" onClick={finish}>
            Registrar estimativa final & encerrar
          </button>
        </div>
      </div>
    </div>
  );
}
