// src/features/projects/TeamManagePage.jsx
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useProjects } from "../../store/useProjects";
import { useTeam } from "../../store/useTeam";
import { useAuth } from "../../store/useAuth";
import PageHeader from "../../components/PageHeader";
import Swal from "sweetalert2";

const ROLE_LABELS = {
  PO: "Product Owner",
  SM: "Scrum Master",
  DEV: "Desenvolvedor",
  OBS: "Observador",
};

const ROLE_COLORS = {
  PO: "badge-primary",
  SM: "badge-secondary",
  DEV: "badge-success",
  OBS: "badge-warning",
};

// Função para validar senha forte
const validatePassword = (password) => {
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>_\-\[\]\\;'\/`~+=]/.test(password),
  };

  const isValid = Object.values(requirements).every((req) => req);

  return { isValid, requirements };
};

export default function TeamManagePage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { current, loadOne } = useProjects();
  const { members, load, add, remove, updateRole, searchUsers } = useTeam();

  // Verifica se o usuário atual é o dono do projeto (PO)
  const isProjectOwner = current?.userId === user?.id;

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState("create"); // 'create' ou 'link'
  const [searchEmail, setSearchEmail] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState({
    isValid: false,
    requirements: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    },
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "DEV",
  });

  useEffect(() => {
    loadOne(id);
    load(id);
  }, [id, loadOne, load]);

  // Atualizar validação de senha ao digitar
  useEffect(() => {
    if (formMode === "create" && formData.password) {
      setPasswordValidation(validatePassword(formData.password));
    }
  }, [formData.password, formMode]);

  const handleSearchUsers = async () => {
    if (!searchEmail.trim()) {
      setSearchResults([]);
      return;
    }

    const results = await searchUsers(searchEmail);
    setSearchResults(results);
  };

  const handleToggleUser = (user) => {
    setSelectedUsers((prev) => {
      const isSelected = prev.find((u) => u._id === user._id);
      if (isSelected) {
        return prev.filter((u) => u._id !== user._id);
      } else {
        return [...prev, user];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formMode === "create") {
      // Criar novo usuário
      if (!formData.name || !formData.email || !formData.password) {
        Swal.fire("Erro", "Preencha todos os campos", "error");
        return;
      }

      // Validar senha forte
      if (!passwordValidation.isValid) {
        Swal.fire(
          "Erro",
          "A senha não atende aos requisitos de segurança",
          "error",
        );
        return;
      }

      const result = await add(id, {
        name: formData.name,
        email: formData.email.toLowerCase(),
        password: formData.password,
        role: formData.role,
        addedBy: user.id,
        createUser: true,
      });

      if (result.ok) {
        Swal.fire({
          title: "Sucesso!",
          text: "Membro adicionado à equipe",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        resetForm();
      } else {
        Swal.fire("Erro", result.error, "error");
      }
    } else {
      // Vincular usuários existentes
      if (selectedUsers.length === 0) {
        Swal.fire("Erro", "Selecione pelo menos um usuário", "error");
        return;
      }

      if (!formData.role) {
        Swal.fire(
          "Erro",
          "Selecione uma função para os usuários no projeto",
          "error",
        );
        return;
      }

      let successCount = 0;
      let errorCount = 0;

      for (const selectedUser of selectedUsers) {
        const result = await add(id, {
          userId: selectedUser._id,
          name: selectedUser.name,
          email: selectedUser.email,
          role: formData.role,
          addedBy: user.id,
          createUser: false,
        });

        if (result.ok) {
          successCount++;
        } else {
          errorCount++;
        }
      }

      if (successCount > 0) {
        Swal.fire({
          title: "Sucesso!",
          text: `${successCount} usuário(s) vinculado(s) à equipe${errorCount > 0 ? `. ${errorCount} erro(s).` : ""}`,
          icon: successCount === selectedUsers.length ? "success" : "warning",
          timer: 2000,
          showConfirmButton: false,
        });
        resetForm();
      } else {
        Swal.fire("Erro", "Não foi possível vincular os usuários", "error");
      }
    }
  };

  const handleRemoveMember = async (member) => {
    // Não permitir remover o PO
    if (member.role === "PO") {
      Swal.fire({
        title: "Ação não permitida",
        text: "O Product Owner não pode ser removido da equipe.",
        icon: "error",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Remover membro?",
      text: `Deseja remover ${member.userName} da equipe?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sim, remover!",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      const removeResult = await remove(id, member._id);
      if (removeResult.ok) {
        Swal.fire({
          title: "Removido!",
          text: "Membro removido da equipe",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  const handleChangeRole = async (member) => {
    // Não permitir alterar o role do PO
    if (member.role === "PO") {
      Swal.fire({
        title: "Ação não permitida",
        text: "A função do Product Owner não pode ser alterada.",
        icon: "error",
      });
      return;
    }

    const { value: newRole } = await Swal.fire({
      title: `Alterar função de ${member.userName}`,
      input: "select",
      inputOptions: ROLE_LABELS,
      inputValue: member.role,
      showCancelButton: true,
      confirmButtonText: "Alterar",
      cancelButtonText: "Cancelar",
    });

    if (newRole && newRole !== member.role) {
      const result = await updateRole(id, member._id, newRole);
      if (result.ok) {
        Swal.fire({
          title: "Atualizado!",
          text: "Função alterada com sucesso",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setFormData({ name: "", email: "", password: "", role: "DEV" });
    setSearchEmail("");
    setSearchResults([]);
    setSelectedUsers([]);
    setShowPassword(false);
    setPasswordValidation({
      isValid: false,
      requirements: {
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false,
      },
    });
    setFormMode("create");
  };

  const getRoleStats = () => {
    const stats = {
      PO: members.filter((m) => m.role === "PO").length,
      SM: members.filter((m) => m.role === "SM").length,
      DEV: members.filter((m) => m.role === "DEV").length,
      OBS: members.filter((m) => m.role === "OBS").length,
    };
    return stats;
  };

  const roleStats = getRoleStats();

  return (
    <div className="container mx-auto p-4">
      <PageHeader
        title={`Equipe: ${current?.name || ""}`}
        subtitle="Gerencie os membros da equipe do projeto"
        actions={
          <div className="flex gap-2">
            <Link className="btn btn-sm" to={`/projetos/${id}`}>
              {"Voltar"}
            </Link>
          </div>
        }
      />

      {/* Estatísticas Compactas */}
      <div className="flex flex-wrap gap-3 my-4">
        <div className="badge badge-lg badge-primary gap-2 px-4 py-4">
          <span className="font-semibold">Total:</span>
          <span className="text-lg font-bold">{members.length}</span>
        </div>
        <div className="badge badge-lg badge-primary gap-2 px-4 py-4">
          <span className="font-semibold">PO:</span>
          <span className="text-lg font-bold">{roleStats.PO}</span>
        </div>
        <div className="badge badge-lg badge-success gap-2 px-4 py-4">
          <span className="font-semibold">DEV:</span>
          <span className="text-lg font-bold">{roleStats.DEV}</span>
        </div>
        <div className="badge badge-lg badge-secondary gap-2 px-4 py-4">
          <span className="font-semibold">SM:</span>
          <span className="text-lg font-bold">{roleStats.SM}</span>
        </div>
        <div className="badge badge-lg badge-warning gap-2 px-4 py-4">
          <span className="font-semibold">OBS:</span>
          <span className="text-lg font-bold">{roleStats.OBS}</span>
        </div>
      </div>

      {/* Botões de ação */}
      <div className="flex gap-2 mb-4">
        {!showForm && isProjectOwner && (
          <>
            <button
              className="btn btn-primary"
              onClick={() => {
                setFormMode("create");
                setShowForm(true);
              }}
            >
              Criar Novo Usuário
            </button>
            <button
              className="btn btn-outline btn-primary"
              onClick={() => {
                setFormMode("link");
                setShowForm(true);
              }}
            >
              Vincular Usuário Existente
            </button>
          </>
        )}
        {showForm && (
          <button className="btn btn-ghost" onClick={resetForm}>
            ← Voltar
          </button>
        )}
      </div>

      {/* Formulário */}
      {showForm && (
        <div className="card bg-base-200 shadow-xl mb-4">
          <div className="card-body">
            <h2 className="card-title">
              {formMode === "create"
                ? "Criar Novo Usuário"
                : "Vincular Usuário Existente"}
            </h2>

            {formMode === "link" && (
              <div className="form-control mb-4">
                <label className="label">
                  <span className="label-text">Buscar por Email</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    className="input input-bordered flex-1"
                    value={searchEmail}
                    onChange={(e) => setSearchEmail(e.target.value)}
                    placeholder="Digite o email do usuário"
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleSearchUsers}
                  >
                    Buscar
                  </button>
                </div>

                {searchResults.length > 0 && (
                  <div className="mt-2 border rounded-lg p-2 max-h-48 overflow-y-auto">
                    <div className="text-sm text-gray-600 mb-2">
                      {selectedUsers.length > 0 && (
                        <span>
                          {selectedUsers.length} usuário(s) selecionado(s)
                        </span>
                      )}
                    </div>
                    {searchResults.map((user) => {
                      const isSelected = selectedUsers.find(
                        (u) => u._id === user._id,
                      );
                      return (
                        <label
                          key={user._id}
                          className="flex items-center gap-3 p-2 hover:bg-base-300 cursor-pointer rounded"
                        >
                          <input
                            type="checkbox"
                            className="checkbox"
                            checked={!!isSelected}
                            onChange={() => handleToggleUser(user)}
                          />
                          <div className="flex-1">
                            <div className="font-semibold">{user.name}</div>
                            <div className="text-sm opacity-70">
                              {user.email}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {formMode === "create" && (
                <>
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Nome</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Email</span>
                    </label>
                    <input
                      type="email"
                      className="input input-bordered"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Senha</span>
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="input input-bordered w-full"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 text-xl"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                      >
                        {showPassword ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>

                    {/* Indicadores de requisitos de senha */}
                    {formData.password && (
                      <div
                        style={{
                          marginTop: "0.75rem",
                          padding: "0.75rem",
                          background: "#f8fafc",
                          borderRadius: "0.5rem",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 600,
                            marginBottom: "0.5rem",
                            fontSize: "0.875rem",
                          }}
                        >
                          Requisitos da senha:
                        </div>
                        <div
                          style={{
                            display: "grid",
                            gap: "0.25rem",
                            fontSize: "0.875rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <span
                              style={{
                                color: passwordValidation.requirements.length
                                  ? "#16a34a"
                                  : "#64748b",
                              }}
                            >
                              Mínimo 8 caracteres
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <span
                              style={{
                                color: passwordValidation.requirements.uppercase
                                  ? "#16a34a"
                                  : "#64748b",
                              }}
                            >
                              Letra maiúscula (A-Z)
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <span
                              style={{
                                color: passwordValidation.requirements.lowercase
                                  ? "#16a34a"
                                  : "#64748b",
                              }}
                            >
                              Letra minúscula (a-z)
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <span
                              style={{
                                color: passwordValidation.requirements.number
                                  ? "#16a34a"
                                  : "#64748b",
                              }}
                            >
                              Número (0-9)
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <span
                              style={{
                                color: passwordValidation.requirements.special
                                  ? "#16a34a"
                                  : "#64748b",
                              }}
                            >
                              Caractere especial (!@#$%^&* etc.)
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Campo de função sempre visível */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Função no Projeto</span>
                </label>
                <select
                  className="select select-bordered"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  required
                >
                  <option value="DEV">Desenvolvedor</option>
                  <option value="SM">Scrum Master</option>
                  <option value="OBS">Observador</option>
                </select>
                <label className="label">
                  <span className="label-text-alt">
                    O criador do projeto é automaticamente o Product Owner
                  </span>
                </label>
              </div>

              <div className="card-actions justify-end mt-4">
                <button type="button" className="btn" onClick={resetForm}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {formMode === "create" ? "Criar e Adicionar" : "Vincular"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de membros */}
      {!showForm && (
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Função</th>
                <th>Adicionado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member._id}>
                  <td>{member.userName}</td>
                  <td>{member.userEmail}</td>
                  <td>
                    <span className={`badge ${ROLE_COLORS[member.role]}`}>
                      {ROLE_LABELS[member.role]}
                    </span>
                  </td>
                  <td>
                    {new Date(member.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td>
                    {isProjectOwner && (
                      <div className="flex gap-2">
                        <button
                          className="btn btn-xs btn-outline"
                          onClick={() => handleChangeRole(member)}
                          title="Alterar função"
                        >
                          Alterar
                        </button>
                        <button
                          className="btn btn-xs btn-error"
                          onClick={() => handleRemoveMember(member)}
                          title="Remover"
                        >
                          Excluir
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {members.length === 0 && (
            <div className="text-center py-8 text-base-content/50">
              Nenhum membro na equipe. Adicione membros para começar.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
