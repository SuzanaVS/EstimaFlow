// src/services/sprintRoomApi.js
const API = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

export async function seedDemo() {
  await fetch(`${API}/seed/demo`, { method: "POST" });
}

export async function getRoomData(sprintId) {
  const r = await fetch(`${API}/sprints/${sprintId}/room`);
  if (!r.ok) throw new Error("Sala da sprint não encontrada");
  return r.json(); // { sprint, room, stories, estimations }
}

export async function setRoom(sprintId, body) {
  const r = await fetch(`${API}/sprints/${sprintId}/room`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return r.json(); // { room }
}

export async function registerEstimation(sprintId) {
  const r = await fetch(`${API}/sprints/${sprintId}/estimate`, { method: "POST" });
  return r.json(); // { ok, media, advancedTo }
}

export async function getEstimations(sprintId) {
  const r = await fetch(`${API}/sprints/${sprintId}/estimations`);
  return r.json();
}
