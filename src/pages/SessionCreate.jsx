import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { db } from "../store/localDb";

export default function SessionCreate() {
  const navigate = useNavigate();
  const projects = db.all("projects");
  const sprints = db.all("sprints");

  const [form, setForm] = useState({
    projectId: "",
    sprintId: "",
    title: "",
    deck: "fibonacci",
    secret: true,
    allowRevote: true,
  });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const [session] = db
      .add("sessions", {
        ...form,
        status: "lobby", // lobby | voting | revealed | closed
        participants: [],
        votes: {},
        createdAt: Date.now(),
      })
      .slice(-1); // pega o último inserido
    navigate(`/sessao/${session.id}/lobby`);
  };

  return (
    <div className="container section">
      <h2>Criar / Configurar sala</h2>
      <div className="form-wrapper">
        <div className="form-card">
          <form onSubmit={onSubmit} className="form-layout">
            <div className="form-field">
              <label className="form-label">Título da sessão</label>
              <input
                className="input input-bordered w-full"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Projeto</label>
              <select
                className="select select-bordered w-full"
                value={form.projectId}
                onChange={(e) =>
                  setForm({ ...form, projectId: e.target.value })
                }
              >
                <option value="">Selecione…</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Sprint</label>
              <select
                className="select select-bordered w-full"
                value={form.sprintId}
                onChange={(e) => setForm({ ...form, sprintId: e.target.value })}
              >
                <option value="">Selecione…</option>
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid form-grid-2">
              <div className="form-field">
                <label className="form-label">Baralho</label>
                <select
                  className="select select-bordered w-full"
                  value={form.deck}
                  onChange={(e) => setForm({ ...form, deck: e.target.value })}
                >
                  <option value="fibonacci">
                    Fibonacci (0, 1, 2, 3, 5, 8, 13, 21…)
                  </option>
                  <option value="tshirt">T-Shirt (XS, S, M, L, XL)</option>
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Opções</label>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.secret}
                      onChange={(e) =>
                        setForm({ ...form, secret: e.target.checked })
                      }
                    />
                    <span>Voto secreto</span>
                  </label>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.allowRevote}
                      onChange={(e) =>
                        setForm({ ...form, allowRevote: e.target.checked })
                      }
                    />
                    <span>Permitir revotar</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary">Criar sala</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
