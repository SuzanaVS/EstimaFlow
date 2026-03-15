import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useI18n } from "../i18n/I18nContext.jsx";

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

export default function Navbar() {
  const navigate = useNavigate();
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Garante navegação sem falhas, inclusive quando a hash está ativa
  const handleNavigate = (path) => {
    window.scrollTo(0, 0); // força o scroll para o topo
    navigate(path, { replace: false });
    setIsMenuOpen(false); // fecha o menu ao navegar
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
            to="/"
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

        {/* ==== LINKS CENTRAIS ==== */}
        <div className="nav-links-center" style={{ display: "flex", gap: 18 }}>
          <a href="#sobre" className="nav-link">
            {t("nav.about")}
          </a>
          <a href="#diferenciais" className="nav-link">
            {t("nav.features")}
          </a>
          <a href="#dev" className="nav-link">
            {t("nav.dev")}
          </a>
        </div>

        {/* ==== AÇÕES ==== */}
        <div
          className="nav-actions"
          style={{ display: "flex", alignItems: "center", gap: 10 }}
        >
          {/* Corrigido: força o React Router a renderizar a página */}
          <button
            className="btn btn-outline"
            onClick={() => handleNavigate("/login")}
          >
            {t("nav.login")}
          </button>

          <button
            className="btn btn-primary"
            onClick={() => handleNavigate("/login?mode=signup")}
          >
            {t("nav.signup")}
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
          <a
            href="#sobre"
            className="nav-link"
            onClick={() => setIsMenuOpen(false)}
            style={{ padding: "0.75rem", textAlign: "center" }}
          >
            {t("nav.about")}
          </a>
          <a
            href="#diferenciais"
            className="nav-link"
            onClick={() => setIsMenuOpen(false)}
            style={{ padding: "0.75rem", textAlign: "center" }}
          >
            {t("nav.features")}
          </a>
          <a
            href="#dev"
            className="nav-link"
            onClick={() => setIsMenuOpen(false)}
            style={{ padding: "0.75rem", textAlign: "center" }}
          >
            {t("nav.dev")}
          </a>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginTop: 8,
            }}
          >
            <button
              className="btn btn-outline"
              onClick={() => handleNavigate("/login")}
              style={{ width: "100%" }}
            >
              {t("nav.login")}
            </button>

            <button
              className="btn btn-primary"
              onClick={() => handleNavigate("/login?mode=signup")}
              style={{ width: "100%" }}
            >
              {t("nav.signup")}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
