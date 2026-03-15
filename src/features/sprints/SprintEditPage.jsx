import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import { useSprints } from "../../store/useSprints";
import { useProjects } from "../../store/useProjects";
import { useAuth } from "../../store/useAuth";
import { useI18n } from "../../i18n/I18nContext";
import { fetchUserStories, createUserStory } from "../../services/userstories";
import { fetchSprints } from "../../services/sprints";
import Swal from "sweetalert2";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function SprintEditPage({ mode }) {
  const nav = useNavigate();
  const { id } = useParams();
  const q = useQuery();
  const seedProjectId = q.get("projectId") || "";
  const { t } = useI18n();

  const { user } = useAuth();
  const { current, loadOne, clearCurrent, create, update, loading } =
    useSprints();
  const { items: projects, load: loadProjects } = useProjects();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [projectId, setProjectId] = useState(seedProjectId);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [errors, setErrors] = useState({});
  const [importReworkStories, setImportReworkStories] = useState(false);
  const [previousSprints, setPreviousSprints] = useState([]);
  const [reworkStoriesCount, setReworkStoriesCount] = useState(0);

  const editing = mode === "edit";

  useEffect(() => {
    if (user?.id) {
      loadProjects({ userId: user.id });
    }
  }, [user, loadProjects]);

  useEffect(() => {
    if (editing && id) loadOne(id);
    return () => clearCurrent();
  }, [editing, id, loadOne, clearCurrent]);

  useEffect(() => {
    if (current && editing) {
      setName(current.name || "");
      setGoal(current.goal || "");
      setProjectId(current.projectId || "");

      // Converter datas do formato ISO para YYYY-MM-DD
      if (current.startDate) {
        const date = new Date(current.startDate);
        setStartDate(date.toISOString().split("T")[0]);
      }
      if (current.endDate) {
        const date = new Date(current.endDate);
        setEndDate(date.toISOString().split("T")[0]);
      }
    }
  }, [current, editing]);

  // Buscar sprints anteriores do projeto quando o projeto for selecionado (apenas no modo criação)
  useEffect(() => {
    if (!editing && projectId && user?.id) {
      loadPreviousSprints();
    }
  }, [projectId, editing, user]);

  const loadPreviousSprints = async () => {
    try {
      const allSprints = await fetchSprints({ projectId, userId: user.id });

      // Pegar apenas a última sprint (maior sprintNumber)
      let lastSprint = null;
      if (allSprints.length > 0) {
        lastSprint = allSprints.reduce((max, sprint) => {
          return sprint.sprintNumber > max.sprintNumber ? sprint : max;
        }, allSprints[0]);
      }

      // Buscar stories apenas da última sprint
      let totalRework = 0;
      if (lastSprint) {
        const stories = await fetchUserStories({ sprintId: lastSprint.id });
        totalRework = stories.filter((s) => s.votingStatus === "rework").length;
      }

      setPreviousSprints(lastSprint ? [lastSprint] : []);
      setReworkStoriesCount(totalRework);
    } catch (error) {
      console.error("Erro ao buscar sprints anteriores:", error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Nome da sprint é obrigatório";
    } else if (name.trim().length < 3) {
      newErrors.name = "Nome deve ter no mínimo 3 caracteres";
    }

    if (!startDate) {
      newErrors.startDate = "Data de início é obrigatória";
    }

    if (!endDate) {
      newErrors.endDate = "Data de fim é obrigatória";
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      newErrors.endDate = "Data de fim deve ser após a data de início";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const importReworkStoriesFromPreviousSprints = async (newSprintId) => {
    try {
      let importedCount = 0;

      // Buscar stories da última sprint (previousSprints agora contém apenas 1 sprint)
      if (previousSprints.length === 0) {
        return 0;
      }

      const lastSprint = previousSprints[0];
      const stories = await fetchUserStories({ sprintId: lastSprint.id });
      const reworkStories = stories.filter((s) => s.votingStatus === "rework");

      // Copiar cada story "reformular" para a nova sprint
      for (const story of reworkStories) {
        await createUserStory({
          sprintId: newSprintId,
          title: story.title,
          description: story.description,
          acceptanceCriteria: story.acceptanceCriteria,
          // Resetar campos de votação
          estimation: null,
          votingStatus: "pending",
        });
        importedCount++;
      }
      return importedCount;
    } catch (error) {
      console.error("Erro ao importar stories:", error);
      return 0;
    }
  };

  async function onSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      Swal.fire({
        title: "Erro de Validação",
        text: "Verifique os campos obrigatórios",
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
      return;
    }

    const payload = {
      name: name.trim(),
      goal: goal.trim(),
      projectId: projectId.trim(),
      startDate,
      endDate,
    };

    try {
      if (editing && id) {
        const upd = await update(id, payload);
        if (upd) {
          await Swal.fire({
            title: "Sucesso!",
            text: "Sprint atualizada com sucesso",
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
            background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
            color: "#1f1631",
            customClass: {
              popup: "swal-custom-popup",
            },
          });
          nav(`/sprints/${upd.id}`);
        }
      } else {
        const created = await create(payload);
        if (created) {
          // Se marcou para importar stories "reformular", copiar da sprint anterior
          if (importReworkStories && previousSprints.length > 0) {
            await importReworkStoriesFromPreviousSprints(created.id);
          }

          await Swal.fire({
            title: "Sucesso!",
            text:
              importReworkStories && reworkStoriesCount > 0
                ? `Sprint criada com ${reworkStoriesCount} stories importadas para reformular`
                : "Sprint criada com sucesso",
            icon: "success",
            timer: 2000,
            showConfirmButton: false,
            background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
            color: "#1f1631",
            customClass: {
              popup: "swal-custom-popup",
            },
          });
          nav(`/sprints/${created.id}`);
        }
      }
    } catch (error) {
      Swal.fire({
        title: "Erro",
        text: error.message || "Ocorreu um erro na operação",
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

  const handleCancel = async () => {
    if (name.trim() || goal.trim()) {
      const result = await Swal.fire({
        title: "Cancelar edição?",
        text: "Todas as alterações não salvas serão perdidas",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#c084fc",
        cancelButtonColor: "#9ca3af",
        confirmButtonText: "Sim",
        cancelButtonText: "Não",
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
        nav(-1);
      }
    } else {
      nav(-1);
    }
  };

  return (
    <div className="container section">
      <PageHeader
        title={editing ? "Editar Sprint" : "Nova Sprint"}
        actions={
          <button className="btn btn-sm" onClick={handleCancel} type="button">
            {"Voltar"}
          </button>
        }
      />

      <div className="form-wrapper">
        <div className="form-card">
          <form onSubmit={onSubmit} className="form-layout">
            {/* Projeto ID */}
            <div className="form-field">
              <label className="form-label">
                <span>{"Projeto"}</span>
                <span className="form-label-required">*</span>
              </label>
              <select
                className={`select select-bordered w-full ${errors.projectId ? "form-input-error" : ""}`}
                value={projectId}
                onChange={(e) => {
                  setProjectId(e.target.value);
                  if (errors.projectId)
                    setErrors({ ...errors, projectId: null });
                }}
                required
                disabled={loading}
              >
                <option value="">
                  {projects.length === 0
                    ? "Carregando projetos..."
                    : "Selecione um projeto..."}
                </option>
                {projects
                  .filter((p) => p.status === "Ativo")
                  .map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
              </select>
              {errors.projectId && (
                <p className="form-error">{errors.projectId}</p>
              )}
            </div>

            {/* Nome da Sprint */}
            <div className="form-field">
              <label className="form-label">
                <span>{"Nome da Sprint"}</span>
                <span className="form-label-required">*</span>
              </label>
              <input
                className={`input input-bordered w-full ${errors.name ? "form-input-error" : ""}`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({ ...errors, name: null });
                }}
                placeholder={"Ex: Sprint 1, Sprint Planning Q1..."}
                required
                disabled={loading}
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

            {/* Meta da Sprint */}
            <div className="form-field">
              <label className="form-label">
                <span>{"Meta da Sprint"}</span>
              </label>
              <textarea
                className="textarea textarea-bordered w-full form-textarea"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={"Descreva o objetivo principal desta sprint..."}
                disabled={loading}
              />
            </div>

            {/* Datas */}
            <div className="form-grid form-grid-2">
              <div className="form-field">
                <label className="form-label">
                  <span>{"Data de Início"}</span>
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="date"
                  className={`input input-bordered w-full ${errors.startDate ? "form-input-error" : ""}`}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (errors.startDate)
                      setErrors({ ...errors, startDate: null });
                  }}
                  required
                  disabled={loading}
                />
                {errors.startDate && (
                  <p className="form-error">{errors.startDate}</p>
                )}
              </div>

              <div className="form-field">
                <label className="form-label">
                  <span>{"Data de Fim"}</span>
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="date"
                  className={`input input-bordered w-full ${errors.endDate ? "form-input-error" : ""}`}
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    if (errors.endDate) setErrors({ ...errors, endDate: null });
                  }}
                  required
                  disabled={loading}
                />
                {errors.endDate && (
                  <p className="form-error">{errors.endDate}</p>
                )}
              </div>
            </div>

            {/* Importar stories para reformular (apenas no modo criação) */}
            {!editing && projectId && (
              <div className="form-field">
                {reworkStoriesCount > 0 ? (
                  <div
                    style={{
                      padding: "1rem",
                      background:
                        "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                      border: "2px solid #f59e0b",
                      borderRadius: "0.75rem",
                    }}
                  >
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        className="checkbox checkbox-warning"
                        checked={importReworkStories}
                        onChange={(e) =>
                          setImportReworkStories(e.target.checked)
                        }
                        disabled={loading}
                      />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{ fontWeight: 600, marginBottom: "0.25rem" }}
                        >
                          Importar User Stories para Reformular
                        </div>
                        <div
                          style={{
                            fontSize: "0.875rem",
                            opacity: 0.8,
                            lineHeight: 1.5,
                          }}
                        >
                          Encontradas <strong>{reworkStoriesCount}</strong>{" "}
                          {reworkStoriesCount === 1 ? "story" : "stories"}{" "}
                          marcadas para reformular na última sprint (Sprint{" "}
                          {previousSprints[0]?.sprintNumber}).
                        </div>
                      </div>
                    </label>
                  </div>
                ) : (
                  <div
                    style={{
                      padding: "1rem",
                      background:
                        "linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)",
                      border: "2px solid #0ea5e9",
                      borderRadius: "0.75rem",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        marginBottom: "0.25rem",
                        color: "#0369a1",
                      }}
                    >
                      Nenhuma User Story para Reformular
                    </div>
                    <div
                      style={{
                        fontSize: "0.875rem",
                        opacity: 0.8,
                        color: "#0c4a6e",
                      }}
                    >
                      {previousSprints.length > 0
                        ? `A última sprint (Sprint ${previousSprints[0]?.sprintNumber}) não possui stories marcadas para reformular.`
                        : "Não há sprints cadastradas neste projeto."}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Informação de campos obrigatórios */}
            <div className="form-info">
              <svg
                className="form-info-icon"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{"Campos com * são obrigatórios"}</span>
            </div>

            {/* Botões de Ação */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCancel}
                disabled={loading}
              >
                {"Cancelar"}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    <span style={{ marginLeft: "0.5rem" }}>
                      {"Salvando..."}
                    </span>
                  </>
                ) : (
                  <>{"Salvar"}</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
