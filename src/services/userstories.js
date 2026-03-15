import { api } from "./api";

export async function fetchUserStories(params = {}) {
  if (params.sprintId) {
    const response = await api.get(`/userstories/sprint/${params.sprintId}`);
    return response.data;
  }

  return [];
}

export async function fetchUserStory(id) {
  const response = await api.get(`/userstories/${id}`);
  return response.data;
}

export async function createUserStory(payload) {
  const newStory = {
    id: crypto.randomUUID(),
    ...payload,
    status: payload.status || "A Fazer",
  };

  const response = await api.post("/userstories", newStory);
  return response.data;
}

export async function updateUserStory(id, payload) {
  const response = await api.put(`/userstories/${id}`, payload);
  return response.data;
}

export async function deleteUserStory(id) {
  await api.delete(`/userstories/${id}`);
  return { ok: true };
}

export async function setUserStoryStatus(id, status) {
  return updateUserStory(id, { status });
}
