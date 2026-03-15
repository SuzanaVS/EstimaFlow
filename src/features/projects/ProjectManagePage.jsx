import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { useProjects } from "../../store/useProjects";
import { useSprints } from "../../store/useSprints";
import { useAuth } from "../../store/useAuth";
import { useTeam } from "../../store/useTeam";
import { useI18n } from "../../i18n/I18nContext";
import Swal from "sweetalert2";

export default function ProjectManagePage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { current, loadOne } = useProjects();
  const { items, load, remove } = useSprints();
  const { members, load: loadTeam } = useTeam();
  const { t } = useI18n();

  // Verifica se o usuário atual é PO do projeto (membro do time com role PO)
  const userTeamMember = members.find((m) => m.userId === user?.id);
  const isProjectOwner = userTeamMember?.role === "PO";

  useEffect(() => {
    if (id) {
      loadOne(id);
      load({ projectId: id });
      loadTeam(id);
    }
  }, [id, loadOne, load, loadTeam]);

  // Handle delete sprint with confirmation
  const handleDeleteSprint = async (sprint) => {
    const result = await Swal.fire({
      title: "Excluir Sprint?",
      html: `
        <div style="text-align: left; padding: 1rem;">
          <p style="margin-bottom: 0.5rem;"><strong>Sprint:</strong> ${sprint.name}</p>
          <p style="margin-bottom: 1rem; color: #ef4444;"><strong>Atenção:</strong> Esta ação não pode ser desfeita!</p>
          <p style="margin-bottom: 0.5rem;">Serão excluídos:</p>
          <ul style="margin-left: 1.5rem; margin-top: 0.5rem;">
            <li>Todas as User Stories da sprint</li>
            <li>Todas as estimativas relacionadas</li>
            <li>Sessões de votação ativas</li>
          </ul>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sim, excluir!",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await remove(sprint.id);
        await Swal.fire({
          title: "Excluída!",
          text: "Sprint excluída com sucesso.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        load(id); // Reload sprints
      } catch (error) {
        Swal.fire({
          title: "Erro!",
          text: "Não foi possível excluir a sprint.",
          icon: "error",
        });
      }
    }
  };

  // Calculate sprint statistics
  const sprintStats = useMemo(() => {
    const now = new Date();
    const active = items.filter((s) => {
      const start = new Date(s.startDate);
      const end = new Date(s.endDate);
      return start <= now && now <= end;
    }).length;

    const upcoming = items.filter((s) => {
      const start = new Date(s.startDate);
      return start > now;
    }).length;

    const completed = items.filter((s) => {
      const end = new Date(s.endDate);
      return end < now;
    }).length;

    return { total: items.length, active, upcoming, completed };
  }, [items]);

  // Get sprint status
  const getSprintStatus = (sprint) => {
    const now = new Date();
    const start = new Date(sprint.startDate);
    const end = new Date(sprint.endDate);

    if (start <= now && now <= end) return "active";
    if (start > now) return "upcoming";
    return "completed";
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: {
        label: t("app.active") || "Ativa",
        class: "badge-success",
        color: "#10b981",
      },
      upcoming: {
        label: t("app.upcoming") || "Próxima",
        class: "badge-primary",
        color: "#c084fc",
      },
      completed: {
        label: t("app.completed") || "Concluída",
        class: "badge-ghost",
        color: "#6b7280",
      },
    };
    return badges[status] || badges.completed;
  };

  return (
    <div className="container">
      <PageHeader
        title={`${t("app.project") || "Projeto"}: ${current?.name || ""}`}
        subtitle={`Descrição: ${current?.description || ""}`}
        actions={
          <div className="flex gap-2">
            <Link className="btn btn-sm" to="/projetos">
              {t("app.back") || "Voltar"}
            </Link>
            <Link
              className="btn btn-primary btn-sm"
              to={`/projetos/${id}/editar`}
            >
              {t("app.edit") || "Editar"}
            </Link>
          </div>
        }
      />
      {/* Header with actions */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
          {t("app.sprints") || "Sprints"}
        </h2>
        <div className="flex gap-3">
          <Link
            className="btn btn-secondary btn-sm shadow-md hover:shadow-lg transition-shadow"
            to={`/projetos/${id}/equipe`}
          >
            Gerenciar Equipe
          </Link>
          {isProjectOwner && (
            <Link
              className="btn btn-primary btn-sm shadow-md hover:shadow-lg transition-shadow"
              to={`/sprints/novo?projectId=${id}`}
            >
              {t("app.newSprint") || "Nova Sprint"}
            </Link>
          )}
          {items.length > 6 && (
            <Link
              className="btn btn-ghost btn-sm"
              to={`/sprints?projectId=${id}`}
            >
              {t("app.viewAll") || "Ver todas"} →
            </Link>
          )}
        </div>
      </div>

      {/* Sprint Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 my-4">
        {items.slice(0, 6).map((s) => {
          return (
            <div key={s.id} className="list-card">
              <div className="list-card-title">{s.name}</div>
              <div className="list-card-subtitle">
                <div className="text-sm">
                  <div>
                    <strong>Início:</strong>{" "}
                    {new Date(s.startDate).toLocaleDateString("pt-BR")}
                  </div>
                  <div>
                    <strong>Fim:</strong>{" "}
                    {new Date(s.endDate).toLocaleDateString("pt-BR")}
                  </div>
                </div>
              </div>
              <div className="list-card-actions">
                <Link
                  className="btn btn-xs btn-primary"
                  to={`/sprints/${s.id}`}
                  title={t("app.manageUserStories") || "Gerenciar User Stories"}
                >
                  {t("app.manage") || "Gerenciar"}
                </Link>
                {isProjectOwner && (
                  <>
                    <Link
                      className="btn btn-xs btn-outline"
                      to={`/sprints/${s.id}/editar`}
                      title={t("app.editSprint") || "Editar Sprint"}
                    >
                      {t("app.edit") || "Editar"}
                    </Link>
                    <button
                      className="btn btn-xs btn-error"
                      onClick={() => handleDeleteSprint(s)}
                      title={t("app.delete") || "Excluir"}
                    >
                      {t("app.delete") || "Excluir"}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {!items.length && (
        <div className="text-center my-6 gap-4">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-3">
            {t("app.noSprints") || "Sem sprints ainda."}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 my-4 max-w-md mx-auto">
            Crie sua primeira sprint para começar a planejar e gerenciar o
            trabalho do seu projeto.
          </p>
          {isProjectOwner && (
            <Link
              className="btn btn-primary btn-lg shadow-lg hover:shadow-xl transition-shadow mt-4"
              to={`/sprints/novo?projectId=${id}`}
            >
              {t("app.createFirstSprint") || "Criar primeira Sprint"}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
