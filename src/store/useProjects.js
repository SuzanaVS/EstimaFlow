import { create } from "zustand";
import * as api from "../services/projects";
import { getApiError } from "../services/api";

export const useProjects = create((set) => ({
  items: [],
  current: undefined,
  loading: false,
  error: undefined,

  async load(params = {}) {
    set({ loading: true, error: undefined });
    try {
      const data = await api.fetchProjects(params);
      set({ items: data, loading: false });
    } catch (e) {
      set({ loading: false, error: getApiError(e) });
    }
  },

  async loadOne(id) {
    set({ loading: true, error: undefined });
    try {
      const data = await api.fetchProject(id);
      set({ current: data, loading: false });
    } catch (e) {
      set({ loading: false, error: getApiError(e) });
    }
  },

  async create(payload) {
    try {
      const created = await api.createProject(payload);
      set((s) => ({ items: [created, ...s.items] }));
      return created;
    } catch (e) {
      set({ error: getApiError(e) });
      throw e;
    }
  },

  async update(id, payload) {
    try {
      const upd = await api.updateProject(id, payload);
      set((s) => ({
        items: s.items.map((it) => (it.id === id ? upd : it)),
        current: upd,
      }));
      return upd;
    } catch (e) {
      set({ error: getApiError(e) });
      throw e;
    }
  },

  async remove(id) {
    try {
      await api.deleteProject(id);
      set((s) => ({ items: s.items.filter((it) => it.id !== id) }));
      return { success: true };
    } catch (e) {
      set({ error: getApiError(e) });
      throw e;
    }
  },

  async deactivate(id) {
    try {
      const upd = await api.deactivateProject(id);
      set((s) => ({ items: s.items.map((it) => (it.id === id ? upd : it)) }));
    } catch (e) {
      set({ error: getApiError(e) });
    }
  },

  clearCurrent() {
    set({ current: undefined });
  },
}));
