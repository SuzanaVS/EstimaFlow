// src/store/useTeam.js
import { create } from "zustand";
import { teamService } from "../services/team";

export const useTeam = create((set, get) => ({
  members: [],
  loading: false,
  error: null,

  // Carregar membros da equipe
  load: async (projectId) => {
    set({ loading: true, error: null });
    try {
      const members = await teamService.getTeamMembers(projectId);
      set({ members, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // Adicionar membro
  add: async (projectId, memberData) => {
    try {
      const newMember = await teamService.addTeamMember(projectId, memberData);
      set((state) => ({ members: [newMember, ...state.members] }));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.response?.data?.error || error.message };
    }
  },

  // Atualizar role
  updateRole: async (projectId, memberId, role) => {
    try {
      const updated = await teamService.updateMemberRole(
        projectId,
        memberId,
        role,
      );
      set((state) => ({
        members: state.members.map((m) => (m._id === memberId ? updated : m)),
      }));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  },

  // Remover membro
  remove: async (projectId, memberId) => {
    try {
      await teamService.removeMember(projectId, memberId);
      set((state) => ({
        members: state.members.filter((m) => m._id !== memberId),
      }));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  },

  // Buscar usuários
  searchUsers: async (email) => {
    try {
      return await teamService.searchUsers(email);
    } catch (error) {
      return [];
    }
  },

  // Limpar
  clear: () => set({ members: [], error: null }),
}));
