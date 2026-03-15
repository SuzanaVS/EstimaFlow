import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useI18n } from "../i18n/I18nContext.jsx";
import { useAuth } from "../store/useAuth";
import { socket } from "../services/socket";

function useTheme() {
  const getInitial = () => {
    const saved = localStorage.getItem("ef-theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  };
  const [theme, setTheme] = useState(getInitial);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("ef-theme", theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return { theme, toggle };
}

export default function NavbarApp() {
  const navigate = useNavigate();
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Extrair primeiro nome do usuário
  const firstName = user?.name?.split(" ")[0] || "Usuário";

  const handleLogout = () => {
    logout();
    navigate("/login");
    setIsMenuOpen(false);
  };

  return (
    <nav
      className="nav"
      style={{
        background: "var(--bg)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid rgba(0,0,0,0.05)",
      }}
    >
      <div
        className="container nav-wrap"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* ==== LOGO + NOME ==== */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img
            src="/logo-estimaflow.png"
            alt="Logo EstimaFlow"
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              boxShadow: "0 0 50px rgba(0,0,0,0.08)",
            }}
          />
          <NavLink
            to="/projetos"
            className="brand"
            style={{
              fontWeight: 700,
              fontSize: "1.25rem",
              textDecoration: "none",
              color: "var(--text-primary)",
            }}
          >
            EstimaFlow
          </NavLink>
        </div>

        {/* ==== BOTÃO HAMBÚRGUER ==== */}
        <button
          className="btn btn-ghost"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{
            display: "none",
            padding: "0.5rem",
            minHeight: "auto",
          }}
          aria-label="Menu"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            style={{ width: 24, height: 24 }}
          >
            {isMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            )}
          </svg>
        </button>

        {/* ==== LINKS INTERNOS (PO / SM) ==== */}
        <div className="nav-links-center" style={{ display: "flex", gap: 18 }}>
          <NavLink
            to="/projetos"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active-link" : ""}`
            }
            style={{
              textDecoration: "none",
              color: "var(--text-primary)",
              fontWeight: 500,
            }}
          >
            {t("nav.projects") || "Projetos"}
          </NavLink>

          <NavLink
            to="/sprints"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active-link" : ""}`
            }
            style={{
              textDecoration: "none",
              color: "var(--text-primary)",
              fontWeight: 500,
            }}
          >
            {t("nav.sprints") || "Sprints"}
          </NavLink>

          <NavLink
            to="/sessao/"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active-link" : ""}`
            }
            style={{
              textDecoration: "none",
              color: "var(--text-primary)",
              fontWeight: 500,
            }}
          >
            {t("nav.sessions") || "Sessões"}
          </NavLink>
        </div>

        {/* ==== AÇÕES ==== */}
        <div
          className="nav-actions"
          style={{ display: "flex", alignItems: "center", gap: 10 }}
        >
          <div
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.5rem",
              background: "rgba(79, 70, 229, 0.1)",
              color: "var(--text-primary)",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            Olá, {firstName}
          </div>
          <button className="btn btn-outline" onClick={handleLogout}>
            {t("nav.logout") || "Sair"}
          </button>
        </div>
      </div>

      {/* ==== MENU MOBILE ==== */}
      {isMenuOpen && (
        <div
          className="nav-mobile-menu"
          style={{
            display: "none",
            flexDirection: "column",
            gap: 8,
            padding: "1rem",
            borderTop: "1px solid rgba(0,0,0,0.05)",
            background: "var(--bg)",
          }}
        >
          <NavLink
            to="/projetos"
            className="nav-link"
            onClick={() => setIsMenuOpen(false)}
            style={{ padding: "0.75rem", textAlign: "center" }}
          >
            {t("nav.projects") || "Projetos"}
          </NavLink>

          <NavLink
            to="/sprints"
            className="nav-link"
            onClick={() => setIsMenuOpen(false)}
            style={{ padding: "0.75rem", textAlign: "center" }}
          >
            {t("nav.sprints") || "Sprints"}
          </NavLink>

          <NavLink
            to="/sessao/"
            className="nav-link"
            onClick={() => setIsMenuOpen(false)}
            style={{ padding: "0.75rem", textAlign: "center" }}
          >
            {t("nav.sessions") || "Sessões"}
          </NavLink>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginTop: 8,
            }}
          >
            <div
              style={{
                padding: "0.75rem",
                borderRadius: "0.5rem",
                background: "rgba(79, 70, 229, 0.1)",
                color: "var(--text-primary)",
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              Olá, {firstName}
            </div>
            <button
              className="btn btn-outline"
              onClick={handleLogout}
              style={{ width: "100%" }}
            >
              {t("nav.logout") || "Sair"}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
