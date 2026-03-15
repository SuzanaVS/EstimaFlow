import { useState } from "react";
import { db } from "../store/localDb";

export default function AdminUsers() {
  const [list, setList] = useState(() => db.all("users"));
  const [form, setForm] = useState({ name: "", role: "dev" });
  const [editing, setEditing] = useState(null);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      setList(db.update("users", editing, form));
    } else {
      setList(db.add("users", form));
    }
    setForm({ name: "", role: "dev" });
    setEditing(null);
  };

  const roles = [
    ["po", "PO"],
    ["sm", "Scrum Master"],
    ["dev", "Desenvolvedor(a)"],
    ["obs", "Observador(a)"],
    ["adm", "Administrador(a)"],
  ];

  return (
    <div className="container section">
      <h2>Usuários / Equipes</h2>

      <div className="form-wrapper">
        <div className="form-card">
          <form onSubmit={onSubmit} className="form-layout">
            <div className="form-field">
              <label className="form-label">Nome</label>
              <input
                className="input input-bordered w-full"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Papel</label>
              <select
                className="select select-bordered w-full"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {roles.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary">
                {editing ? "Salvar" : "Adicionar"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="cards" style={{ marginTop: 20 }}>
        {list.map((u) => (
          <div className="card" key={u.id}>
            <h3>{u.name}</h3>
            <p>Papel: {roles.find((r) => r[0] === u.role)?.[1] || u.role}</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setEditing(u.id);
                  setForm({ name: u.name, role: u.role });
                }}
              >
                Editar
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => setList(db.remove("users", u.id))}
              >
                Remover
              </button>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card">Nenhum usuário.</div>}
      </div>
    </div>
  );
}
