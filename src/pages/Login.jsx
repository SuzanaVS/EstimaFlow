import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../store/useAuth.js";
import { ROLES } from "../types/roles.js";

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

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const startMode = params.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState(startMode); // 'login' | 'signup'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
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

  const register = useAuth((s) => s.register);
  const doLogin = useAuth((s) => s.login);
  const user = useAuth((s) => s.user);

  // Atualizar validação de senha ao digitar
  useEffect(() => {
    if (mode === "signup" && pass) {
      setPasswordValidation(validatePassword(pass));
    }
  }, [pass, mode]);

  const canSubmit = useMemo(() => {
    if (mode === "signup")
      return name.trim() && email.includes("@") && passwordValidation.isValid;
    return email.includes("@") && pass.length >= 6;
  }, [mode, name, email, pass, passwordValidation.isValid]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    const payload = {
      name: name.trim(),
      email,
      password: pass,
      role: ROLES.DEV, // Role padrão, será sobrescrito ao vincular em projetos
    };
    const res =
      mode === "signup" ? await register(payload) : await doLogin(payload);
    if (!res.ok) return setErr(res.msg || "Erro");
    navigate("/projetos");
  };

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="row" style={{ marginBottom: 8 }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={goBack}
            aria-label="Voltar"
          >
            Voltar
          </button>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setMode("login")}
              disabled={mode === "login"}
            >
              Entrar
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setMode("signup")}
              disabled={mode === "signup"}
            >
              Criar conta
            </button>
          </div>
        </div>

        <h2>{mode === "signup" ? "Criar conta" : "Entrar"}</h2>
        <p className="help">
          {mode === "signup"
            ? "Cadastre-se para começar a estimar"
            : "Acesse sua conta"}
        </p>

        {mode === "signup" && (
          <>
            <div className="field">
              <label className="label">Nome</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
              />
            </div>
          </>
        )}

        <div className="field">
          <label className="label">E-mail</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
          />
        </div>

        <div className="field">
          <label className="label">Senha</label>
          <div style={{ position: "relative" }}>
            <input
              className="input"
              type={showPassword ? "text" : "password"}
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder={
                mode === "signup" ? "mínimo 8 caracteres" : "sua senha"
              }
              style={{ paddingRight: "2.5rem" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "0.5rem",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "0.5rem",
                fontSize: "1.2rem",
              }}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>

          {/* Mostrar requisitos de senha apenas no modo signup */}
          {mode === "signup" && pass && (
            <div
              style={{
                marginTop: "0.75rem",
                padding: "0.75rem",
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                fontSize: "0.875rem",
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                  color: "#334155",
                }}
              >
                Requisitos da senha:
              </div>
              <div style={{ display: "grid", gap: "0.25rem" }}>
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
                    Pelo menos uma letra maiúscula (A-Z)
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
                    Pelo menos uma letra minúscula (a-z)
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
                    Pelo menos um número (0-9)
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
                    Pelo menos um caractere especial (!@#$%^&*...)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {err && (
          <div
            className="card"
            style={{
              marginTop: 12,
              border: "1px solid #d44",
              background: "#fff6f6",
            }}
          >
            {err}
          </div>
        )}

        <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
          <button className="btn btn-primary" disabled={!canSubmit}>
            {mode === "signup" ? "Criar conta" : "Entrar"}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate("/")}
          >
            Ir para a página inicial
          </button>
        </div>
      </form>
    </div>
  );
}
