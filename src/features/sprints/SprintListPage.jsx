import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import { useLocation, Link } from "react-router-dom";
import { useSprints } from "../../store/useSprints";
import { useProjects } from "../../store/useProjects";
import { useAuth } from "../../store/useAuth";
import Swal from "sweetalert2";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function SprintListPage() {
  const q = useQuery();
  const projectId = q.get("projectId") || undefined;

  const { user } = useAuth();
  const { items, load, remove, loading } = useSprints();
  const { items: projects, load: loadProjects } = useProjects();
  const [term, setTerm] = useState("");

  useEffect(() => {
    // Se tem projectId, busca sprints do projeto; senão, busca todas do usuário
    const params = projectId ? { projectId } : { userId: user?.id };
    if (params.userId || params.projectId) {
      load(params);
    }
    if (user?.id) {
      loadProjects({ userId: user.id });
    }
  }, [projectId, user?.id, load, loadProjects]);

  const getProjectName = (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    return project ? project.name : "Projeto não encontrado";
  };

  const handleDelete = async (sprint) => {
    const result = await Swal.fire({
      title: "Excluir Sprint?",
      text: `Tem certeza que deseja excluir a sprint "${sprint.name}"? Esta ação não pode ser desfeita.`,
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
        await remove(sprint.id);
        await Swal.fire({
          title: "Excluída!",
          text: "Sprint excluída com sucesso.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
      } catch (error) {
        Swal.fire({
          title: "Erro",
          text: "Não foi possível excluir a sprint.",
          icon: "error",
          confirmButtonColor: "#c084fc",
          confirmButtonText: "OK",
          background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
          color: "#1f1631",
          customClass: {
            popup: "swal-custom-popup",
            title: "swal-custom-title",
            htmlContainer: "swal-custom-text",
          },
        });
      }
    }
  };

  return (
    <div className="container section">
      <PageHeader
        title="Sprints"
        actions={
          <Link
            className="btn btn-primary"
            to={`/sprints/novo${projectId ? `?projectId=${projectId}` : ""}`}
          >
            Nova Sprint
          </Link>
        }
      />

      <div className="mb-4 flex gap-2">
        <input
          className="input input-bordered w-full max-w-md"
          placeholder="Buscar…"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <button className="btn" onClick={() => load({ projectId, q: term })}>
          Buscar
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((s) => (
          <div key={s.id} className="list-card">
            <div className="list-card-title">{s.name}</div>
            <div className="list-card-subtitle">
              <div className="mb-2">
                <strong>Projeto:</strong> {getProjectName(s.projectId)}
              </div>
              <div>
                <strong>Início:</strong>{" "}
                {new Date(s.startDate).toLocaleDateString("pt-BR")} |{" "}
                <strong>Fim:</strong>{" "}
                {new Date(s.endDate).toLocaleDateString("pt-BR")}
              </div>
            </div>
            <div className="list-card-actions">
              <Link className="btn btn-xs btn-primary" to={`/sprints/${s.id}`}>
                Gerenciar
              </Link>
              <Link
                className="btn btn-xs btn-outline"
                to={`/sprints/${s.id}/editar`}
              >
                Editar
              </Link>
              <button
                className="btn btn-xs btn-error"
                onClick={() => handleDelete(s)}
              >
                Excluir
              </button>
            </div>
          </div>
        ))}

        {!items.length && !loading && (
          <div className="opacity-70">Nenhuma sprint.</div>
        )}
      </div>
    </div>
  );
}
