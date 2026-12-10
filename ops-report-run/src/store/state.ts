import { create } from 'zustand';
import { normalizeState, type ApiState } from '../services/api';

type AppState = {
  state: ApiState | null;
  normalized: ReturnType<typeof normalizeState> | null;
  loading: boolean;
  error: string | null;
  lastSync: string | null;
  setRaw: (state: ApiState | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLastSync: (ts: string | null) => void;
  refresh: () => void;
};

export const useAppStore = create<AppState>((set) => ({
  state: null,
  normalized: null,
  loading: false,
  error: null,
  lastSync: null,
  setRaw: (state) =>
    set((prev) => ({
      state,
      normalized: state ? normalizeState(state) : prev.normalized,
      lastSync: state?.updatedAt ?? null,
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setLastSync: (ts) => set({ lastSync: ts }),
  refresh: () => set({ error: null }),
}));
