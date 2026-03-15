import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import { useProjects } from "../../store/useProjects";
import { useAuth } from "../../store/useAuth";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function ProjectListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, load, deactivate, remove, loading } = useProjects();
  const [q, setQ] = useState("");

  useEffect(() => {
    if (user?.id) {
      load({ userId: user.id, q });
    }
  }, [load, user]);

  const onSearch = () => {
    if (user?.id) {
      load({ userId: user.id, q });
    }
  };

  const handleDelete = async (projectId, projectName) => {
    const result = await Swal.fire({
      title: "Confirmar exclusão",
      html: `
        <div style="text-align: left; padding: 0 1rem;">
          <p style="margin-bottom: 1rem;">Deseja realmente excluir o projeto <strong>${projectName}</strong>?</p>
          <div style="background: #fee2e2; padding: 1rem; border-radius: 0.5rem; border-left: 4px solid #ef4444;">
            <p style="margin: 0; color: #991b1b; font-size: 0.9rem;">
              <strong>Atenção:</strong> Esta ação não pode ser desfeita e irá excluir:
            </p>
            <ul style="margin: 0.5rem 0 0 1.5rem; color: #991b1b; font-size: 0.9rem;">
              <li>Todas as sprints do projeto</li>
              <li>Todas as user stories</li>
              <li>Todas as sessões de votação</li>
              <li>Todas as estimativas registradas</li>
            </ul>
          </div>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#9ca3af",
      confirmButtonText: "Sim, excluir projeto",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
      background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
      color: "#1f1631",
      width: "600px",
    });

    if (result.isConfirmed) {
      try {
        await remove(projectId);
        await Swal.fire({
          title: "Projeto excluído!",
          text: "O projeto e todos os dados relacionados foram excluídos com sucesso.",
          icon: "success",
          timer: 2500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
        });
      } catch (error) {
        Swal.fire({
          title: "Erro",
          text: "Não foi possível excluir o projeto.",
          icon: "error",
          confirmButtonColor: "#c084fc",
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
        });
      }
    }
  };

  const handleStatusChange = async (projectId, currentStatus) => {
    const isActive = currentStatus === "Ativo";

    const result = await Swal.fire({
      title: "Confirmar alteração de status",
      text: isActive
        ? "Deseja realmente inativar este projeto?"
        : "Deseja realmente reativar este projeto?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#c084fc",
      cancelButtonColor: "#9ca3af",
      confirmButtonText: "Confirmar",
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
      await deactivate(projectId);
      Swal.fire({
        title: "Sucesso!",
        text: isActive
          ? "Projeto inativado com sucesso."
          : "Projeto reativado com sucesso.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
        color: "#1f1631",
        customClass: {
          popup: "swal-custom-popup",
          title: "swal-custom-title",
          htmlContainer: "swal-custom-text",
        },
      });
    }
  };

  return (
    <div className="container section">
      <PageHeader
        title="Projetos"
        actions={
          <Link className="btn btn-primary" to="/projetos/novo">
            Novo Projeto
          </Link>
        }
      />

      <div className="mb-4 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar…"
          className="input input-bordered w-full max-w-md"
        />
        <button className="btn" onClick={onSearch}>
          Buscar
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((p) => (
          <div key={p.id} className="list-card">
            <div className="list-card-title">{p.name}</div>
            <div className="list-card-subtitle">
              <span
                className={`badge ${p.status === "Ativo" ? "badge-success" : "badge-ghost"}`}
              >
                {p.status}
              </span>
            </div>
            <div className="list-card-actions">
              <button
                className="btn btn-xs btn-primary"
                onClick={() => navigate(`/projetos/${p.id}`)}
              >
                Gerenciar
              </button>
              <button
                className="btn btn-xs btn-outline"
                onClick={() => navigate(`/projetos/${p.id}/editar`)}
              >
                Editar
              </button>
              <button
                className="btn btn-xs btn-warning"
                onClick={() => handleStatusChange(p.id, p.status)}
              >
                {p.status === "Ativo" ? "Inativar" : "Reativar"}
              </button>
              <button
                className="btn btn-xs btn-error"
                onClick={() => handleDelete(p.id, p.name)}
              >
                Excluir
              </button>
            </div>
          </div>
        ))}

        {!items.length && !loading && (
          <div className="opacity-70">Nenhum projeto.</div>
        )}
      </div>
    </div>
  );
}
