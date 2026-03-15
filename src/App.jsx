// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./store/useAuth.js";

// ==== LAYOUT ====
import Navbar from "./components/Navbar.jsx"; // visitante
import NavbarApp from "./components/NavbarApp.jsx"; // logado
import Footer from "./components/Footer.jsx"; // footer global

// ==== PÚBLICAS ====
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import DataUsage from "./pages/DataUsage.jsx";
import Contact from "./pages/Contact.jsx";
import { Roadmap, Faq } from "./pages/Roadmap.jsx";

// ==== TEMPO REAL / ADMIN ====
import Room from "./pages/Room.jsx";
import SessionCreate from "./pages/SessionCreate.jsx";
import SessionLobby from "./pages/SessionLobby.jsx";
import SessionRoom from "./pages/SessionRoom.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";

// ==== PROJETOS ====
import ProjectListPage from "./features/projects/ProjectListPage.jsx";
import ProjectEditPage from "./features/projects/ProjectEditPage.jsx";
import ProjectManagePage from "./features/projects/ProjectManagePage.jsx";
import TeamManagePage from "./features/projects/TeamManagePage.jsx";

// ==== SPRINTS ====
import SprintListPage from "./features/sprints/SprintListPage.jsx";
import SprintEditPage from "./features/sprints/SprintEditPage.jsx";
import SprintManagePage from "./features/sprints/SprintManagePage.jsx";
import SprintRoomPage from "./features/sprints/SprintRoomPage.jsx";

// ==== RELATÓRIOS ====
import ProjectReports from "./pages/ProjectReports.jsx";

// ============================================================
// GUARDS (controle de acesso)
// ============================================================

// Rota privada (apenas usuários logados)
function Private({ children }) {
  const user = useAuth((s) => s.user);
  return user ? children : <Navigate to="/login" replace />;
}

// Rota de convidado (bloqueia se estiver logado)
function GuestOnly({ children }) {
  const user = useAuth((s) => s.user);
  return user ? <Navigate to="/projetos" replace /> : children;
}

// ============================================================
// APP PRINCIPAL
// ============================================================

export default function App() {
  const user = useAuth((s) => s.user);

  return (
    <>
      {/* Navbar muda conforme login */}
      {user ? <NavbarApp /> : <Navbar />}

      <Routes>
        {/* === PÚBLICAS === */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            <GuestOnly>
              <Login />
            </GuestOnly>
          }
        />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/data-usage" element={<DataUsage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/faq" element={<Faq />} />

        {/* === RELATÓRIOS === */}
        <Route
          path="/sessao"
          element={
            <Private>
              <ProjectReports />
            </Private>
          }
        />

        {/* === TEMPO REAL / ADMIN === */}
        <Route
          path="/sessao/nova"
          element={
            <Private>
              <SessionCreate />
            </Private>
          }
        />
        <Route
          path="/sessao/:id/lobby"
          element={
            <Private>
              <SessionLobby />
            </Private>
          }
        />
        <Route
          path="/sessao/:id"
          element={
            <Private>
              <SessionRoom />
            </Private>
          }
        />
        <Route
          path="/room/:roomId"
          element={
            <Private>
              <Room />
            </Private>
          }
        />
        <Route
          path="/admin/usuarios"
          element={
            <Private>
              <AdminUsers />
            </Private>
          }
        />

        {/* === PROJETOS === */}
        <Route
          path="/projetos"
          element={
            <Private>
              <ProjectListPage />
            </Private>
          }
        />
        <Route
          path="/projetos/novo"
          element={
            <Private>
              <ProjectEditPage mode="create" />
            </Private>
          }
        />
        <Route
          path="/projetos/:id/editar"
          element={
            <Private>
              <ProjectEditPage mode="edit" />
            </Private>
          }
        />
        <Route
          path="/projetos/:id"
          element={
            <Private>
              <ProjectManagePage />
            </Private>
          }
        />
        <Route
          path="/projetos/:id/equipe"
          element={
            <Private>
              <TeamManagePage />
            </Private>
          }
        />

        {/* === SPRINTS === */}
        <Route
          path="/sprints"
          element={
            <Private>
              <SprintListPage />
            </Private>
          }
        />
        <Route
          path="/sprints/novo"
          element={
            <Private>
              <SprintEditPage mode="create" />
            </Private>
          }
        />
        <Route
          path="/sprints/:id/editar"
          element={
            <Private>
              <SprintEditPage mode="edit" />
            </Private>
          }
        />
        <Route
          path="/sprints/:id"
          element={
            <Private>
              <SprintManagePage />
            </Private>
          }
        />
        <Route
          path="/sprints/:id/sala"
          element={
            <Private>
              <SprintRoomPage />
            </Private>
          }
        />

        {/* === 404 === */}
        <Route
          path="*"
          element={
            <div className="container section">
              <div className="card">Página não encontrada.</div>
            </div>
          }
        />
      </Routes>

      <Footer />
    </>
  );
}
