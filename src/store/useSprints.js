import { create } from "zustand";
import * as api from "../services/sprints";
import { getApiError } from "../services/api";

export const useSprints = create((set) => ({
  items: [],
  current: undefined,
  loading: false,
  error: undefined,

  async load(params) {
    set({ loading: true, error: undefined });
    try {
      const data = await api.fetchSprints(params);
      set({ items: data, loading: false });
    } catch (e) {
      set({ loading: false, error: getApiError(e) });
    }
  },

  async loadOne(id) {
    set({ loading: true, error: undefined });
    try {
      const data = await api.fetchSprint(id);
      set({ current: data, loading: false });
    } catch (e) {
      set({ loading: false, error: getApiError(e) });
    }
  },

  async create(payload) {
    try {
      const created = await api.createSprint(payload);
      set((s) => ({ items: [created, ...s.items] }));
      return created;
    } catch (e) {
      set({ error: getApiError(e) });
    }
  },

  async update(id, payload) {
    try {
      const upd = await api.updateSprint(id, payload);
      set((s) => ({
        items: s.items.map((it) => (it.id === id ? upd : it)),
        current: upd,
      }));
      return upd;
    } catch (e) {
      set({ error: getApiError(e) });
    }
  },

  async deactivate(id) {
    try {
      const upd = await api.deactivateSprint(id);
      set((s) => ({ items: s.items.map((it) => (it.id === id ? upd : it)) }));
    } catch (e) {
      set({ error: getApiError(e) });
    }
  },
  async remove(id) {
    try {
      await api.deleteSprint(id);
      set((s) => ({ items: s.items.filter((it) => it.id !== id) }));
      return { success: true };
    } catch (e) {
      set({ error: getApiError(e) });
      throw e;
    }
  },
  clearCurrent() {
    set({ current: undefined });
  },
}));
