import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import FormActions from "../../components/FormActions";
import { useProjects } from "../../store/useProjects";
import { useAuth } from "../../store/useAuth";
import { useI18n } from "../../i18n/I18nContext";
import Swal from "sweetalert2";

export default function ProjectEditPage({ mode }) {
  const nav = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { current, loadOne, clearCurrent, create, update, loading } =
    useProjects();
  const { t } = useI18n();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [errors, setErrors] = useState({});
  const editing = mode === "edit";

  useEffect(() => {
    if (editing && id) loadOne(id);
    return () => clearCurrent();
  }, [editing, id, loadOne, clearCurrent]);

  useEffect(() => {
    if (current && editing) {
      setName(current.name || "");
      setDescription(current.description || "");
      setStatus(current.status || "Ativo");
    }
  }, [current, editing]);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name =
        t("app.projectNameRequired") || "Nome do projeto é obrigatório";
    } else if (name.trim().length < 3) {
      newErrors.name =
        t("app.projectNameMinLength") || "Nome deve ter no mínimo 3 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function onSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      Swal.fire({
        title: t("app.validationError") || "Erro de Validação",
        text: t("app.checkFields") || "Verifique os campos obrigatórios",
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

    try {
      if (editing && id) {
        const upd = await update(id, {
          name: name.trim(),
          description: description.trim(),
          status,
        });
        if (upd) {
          await Swal.fire({
            title: t("app.success") || "Sucesso!",
            text: t("app.projectUpdated") || "Projeto atualizado com sucesso",
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
            background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
            color: "#1f1631",
            customClass: {
              popup: "swal-custom-popup",
            },
          });
          nav(`/projetos/${upd.id}`);
        }
      } else {
        const created = await create({
          name: name.trim(),
          description: description.trim(),
          status,
          userId: user?.id,
        });
        if (created) {
          await Swal.fire({
            title: t("app.success") || "Sucesso!",
            text: t("app.projectCreated") || "Projeto criado com sucesso",
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
            background: "linear-gradient(135deg, #e9d7fa 0%, #cfd2ff 100%)",
            color: "#1f1631",
            customClass: {
              popup: "swal-custom-popup",
            },
          });
          nav(`/projetos/${created.id}`);
        }
      }
    } catch (error) {
      Swal.fire({
        title: t("app.error") || "Erro",
        text:
          error.message ||
          t("app.operationError") ||
          "Ocorreu um erro na operação",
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
    if (name.trim() || description.trim()) {
      const result = await Swal.fire({
        title: t("app.confirmCancel") || "Cancelar edição?",
        text:
          t("app.unsavedChanges") ||
          "Todas as alterações não salvas serão perdidas",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#c084fc",
        cancelButtonColor: "#9ca3af",
        confirmButtonText: t("app.yes") || "Sim",
        cancelButtonText: t("app.no") || "Não",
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
        nav("/projetos");
      }
    } else {
      nav("/projetos");
    }
  };

  return (
    <div className="container section">
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            {editing
              ? t("app.editProject") || "Editar Projeto"
              : t("app.newProject") || "Novo Projeto"}
          </span>
        }
        actions={
          <button className="btn btn-sm" onClick={handleCancel} type="button">
            {t("app.back") || "Voltar"}
          </button>
        }
      />

      <div className="form-wrapper">
        <div className="form-card">
          <form onSubmit={onSubmit} className="form-layout">
            {/* Nome do Projeto */}
            <div className="form-field">
              <label className="form-label">
                <span>{t("app.projectName") || "Nome do Projeto"}</span>
                <span className="form-label-required">*</span>
              </label>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({ ...errors, name: null });
                }}
                className={`input input-bordered w-full ${errors.name ? "form-input-error" : ""}`}
                placeholder={
                  t("app.projectNamePlaceholder") ||
                  "Digite o nome do projeto..."
                }
                required
                disabled={loading}
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

            {/* Descrição */}
            <div className="form-field">
              <label className="form-label">
                <span>{t("app.projectDescription") || "Descrição"}</span>
              </label>
              <textarea
                className="textarea textarea-bordered w-full form-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  t("app.projectDescriptionPlaceholder") ||
                  "Descreva os objetivos e escopo do projeto..."
                }
                disabled={loading}
              />
            </div>

            {/* Status (apenas em modo de edição) */}
            {editing && (
              <div className="form-field">
                <label className="form-label">
                  <span>{t("app.projectStatus") || "Status"}</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="select select-bordered w-full"
                  disabled={loading}
                >
                  <option value="Ativo">{t("app.active") || "Ativo"}</option>
                  <option value="Inativo">
                    {t("app.inactive") || "Inativo"}
                  </option>
                </select>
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
              <span>
                {t("app.requiredFields") || "Campos com * são obrigatórios"}
              </span>
            </div>

            {/* Botões de Ação */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCancel}
                disabled={loading}
              >
                {t("app.cancel") || "Cancelar"}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    <span className="ml-2">
                      {t("app.saving") || "Salvando..."}
                    </span>
                  </>
                ) : (
                  <>{t("app.save") || "Salvar"}</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
