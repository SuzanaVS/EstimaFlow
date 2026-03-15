// src/store/useAuth.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ROLES } from "../types/roles";
import { api } from "../services/api";

export const useAuth = create(
  persist(
    (set, get) => ({
      user: null, // { id, name, email, role }
      isAuthenticated: false,

      register: async ({ name, email, password, role = ROLES.DEV }) => {
        try {
          email = email.trim().toLowerCase();

          if (!name || !email || password.length < 6) {
            return {
              ok: false,
              msg: "Preencha nome, e-mail válido e senha (≥6).",
            };
          }

          const response = await api.post("/users", {
            name,
            email,
            password,
            role,
          });

          const userData = response.data.user;
          set({
            user: {
              id: userData.id,
              name: userData.name,
              email: userData.email,
              role: userData.role,
            },
            isAuthenticated: true,
          });

          return { ok: true };
        } catch (error) {
          console.error("Erro ao registrar:", error);
          const errorMsg =
            error.response?.data?.error || "Erro ao cadastrar usuário";
          return { ok: false, msg: errorMsg };
        }
      },

      login: async ({ email, password }) => {
        try {
          email = email.trim().toLowerCase();

          const response = await api.post("/users/login", {
            email,
            password,
          });

          const userData = response.data.user;
          set({
            user: {
              id: userData.id,
              name: userData.name,
              email: userData.email,
              role: userData.role,
            },
            isAuthenticated: true,
          });

          return { ok: true };
        } catch (error) {
          console.error("Erro ao fazer login:", error);
          return { ok: false, msg: "Credenciais inválidas." };
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    { name: "auth-estimaflow" },
  ),
);
