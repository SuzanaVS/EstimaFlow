import { api } from "./api";

export async function fetchSprints(params = {}) {
  // Se temos projectId, buscar sprints do projeto
  if (params.projectId) {
    const response = await api.get(`/sprints/project/${params.projectId}`);
    let items = response.data;

    if (params.q) {
      const q = params.q.toLowerCase();
      items = items.filter((s) => s.name?.toLowerCase().includes(q));
    }

    return items;
  }

  // Se temos userId, buscar todas as sprints dos projetos do usuário
  if (params.userId) {
    const response = await api.get(`/sprints/user/${params.userId}`);
    let items = response.data;

    if (params.q) {
      const q = params.q.toLowerCase();
      items = items.filter((s) => s.name?.toLowerCase().includes(q));
    }

    return items;
  }

  return [];
}

export async function fetchSprint(id) {
  const response = await api.get(`/sprints/${id}`);
  return response.data;
}

export async function createSprint(payload) {
  const newItem = {
    id: crypto.randomUUID(),
    ...payload,
    status: payload.status || "Planejamento",
  };

  const response = await api.post("/sprints", newItem);
  return response.data;
}

export async function updateSprint(id, payload) {
  const response = await api.put(`/sprints/${id}`, payload);
  return response.data;
}

export async function deactivateSprint(id) {
  const sprint = await fetchSprint(id);
  if (sprint) {
    const newStatus = sprint.status === "Ativo" ? "Concluída" : "Ativo";
    return await updateSprint(id, { status: newStatus });
  }
  return sprint;
}

export async function deleteSprint(id) {
  await api.delete(`/sprints/${id}`);
  return { success: true };
}
