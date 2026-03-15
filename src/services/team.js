// src/services/team.js
import { api } from "./api";

export const teamService = {
  // Listar membros da equipe
  async getTeamMembers(projectId) {
    const response = await api.get(`/projects/${projectId}/team`);
    return response.data;
  },

  // Adicionar membro (criar ou vincular)
  async addTeamMember(projectId, data) {
    const response = await api.post(`/projects/${projectId}/team`, data);
    return response.data;
  },

  // Atualizar role do membro
  async updateMemberRole(projectId, memberId, role) {
    const response = await api.put(`/projects/${projectId}/team/${memberId}`, {
      role,
    });
    return response.data;
  },

  // Remover membro
  async removeMember(projectId, memberId) {
    const response = await api.delete(
      `/projects/${projectId}/team/${memberId}`,
    );
    return response.data;
  },

  // Buscar usuários por email
  async searchUsers(email) {
    const response = await api.get(
      `/users/search?email=${encodeURIComponent(email)}`,
    );
    return response.data;
  },
};
