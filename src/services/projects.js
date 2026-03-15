import { api } from "./api";

export async function fetchProjects(params = {}) {
  const userId = params.userId;
  if (!userId) {
    throw new Error("userId é obrigatório para buscar projetos");
  }

  const response = await api.get(`/projects/${userId}`);
  let items = response.data;

  if (params.q) {
    const q = params.q.toLowerCase();
    items = items.filter((p) => p.name?.toLowerCase().includes(q));
  }

  return items;
}

export async function fetchProject(id) {
  const response = await api.get(`/projects/detail/${id}`);
  return response.data;
}

export async function createProject(payload) {
  const newItem = {
    id: crypto.randomUUID(),
    ...payload,
    status: payload.status || "Ativo",
  };

  const response = await api.post("/projects", newItem);
  return response.data;
}

export async function updateProject(id, payload) {
  const response = await api.put(`/projects/${id}`, payload);
  return response.data;
}

export async function deleteProject(id) {
  await api.delete(`/projects/${id}`);
  return { success: true };
}

export async function deactivateProject(id) {
  const project = await fetchProject(id);
  if (project) {
    const newStatus = project.status === "Ativo" ? "Inativo" : "Ativo";
    return await updateProject(id, { status: newStatus });
  }
  return project;
}
