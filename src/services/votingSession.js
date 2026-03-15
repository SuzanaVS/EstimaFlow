import { api } from "./api";

/**
 * Iniciar sessão de votação de uma sprint
 * @param {string} sprintId - ID da sprint
 * @param {string} userId - ID do usuário que está iniciando
 * @returns {Promise<object>} Sprint atualizada com sessão ativa
 */
export async function startVotingSession(sprintId, userId) {
  const response = await api.post(`/sprints/${sprintId}/start-voting`, {
    userId,
  });
  return response.data;
}

/**
 * Encerrar sessão de votação de uma sprint
 * @param {string} sprintId - ID da sprint
 * @returns {Promise<object>} Sprint atualizada com sessão encerrada
 */
export async function endVotingSession(sprintId) {
  const response = await api.post(`/sprints/${sprintId}/end-voting`);
  return response.data;
}

/**
 * Marcar uma user story como votada
 * @param {string} sprintId - ID da sprint
 * @param {string} storyId - ID da user story
 * @param {string} finalEstimation - Estimativa final escolhida
 * @returns {Promise<object>} Sprint atualizada
 */
export async function markStoryAsVoted(sprintId, storyId, finalEstimation) {
  const response = await api.post(`/sprints/${sprintId}/mark-story-voted`, {
    storyId,
    finalEstimation,
  });
  return response.data;
}

/**
 * Pular votação de uma user story
 * @param {string} sprintId - ID da sprint
 * @param {string} storyId - ID da user story a pular
 * @returns {Promise<object>} Sprint atualizada
 */
export async function skipStory(sprintId, storyId) {
  const response = await api.post(`/sprints/${sprintId}/skip-story`, {
    storyId,
  });
  return response.data;
}

/**
 * Marcar story para reformular
 * @param {string} sprintId - ID da sprint
 * @param {string} storyId - ID da user story a reformular
 * @returns {Promise<object>} Sprint atualizada
 */
export async function markStoryAsRework(sprintId, storyId) {
  const response = await api.post(`/sprints/${sprintId}/rework-story`, {
    storyId,
  });
  return response.data;
}

/**
 * Mudar a story atual da sessão
 * @param {string} sprintId - ID da sprint
 * @param {string} storyId - ID da nova story atual
 * @returns {Promise<object>} Sprint atualizada
 */
export async function changeCurrentStory(sprintId, storyId) {
  const response = await api.post(`/sprints/${sprintId}/change-current-story`, {
    storyId,
  });
  return response.data;
}

/**
 * Buscar status da sessão de votação de uma sprint
 * @param {string} sprintId - ID da sprint
 * @returns {Promise<object>} Sprint com dados da sessão
 */
export async function getVotingSessionStatus(sprintId) {
  const response = await api.get(`/sprints/${sprintId}`);
  return response.data;
}
