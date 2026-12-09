import { create } from 'zustand';
import { normalizeState, type ApiState } from '../services/api';

type AppState = {
  state: ApiState | null;
  normalized: ReturnType<typeof normalizeState> | null;
  loading: boolean;
  error: string | null;
  setRaw: (state: ApiState | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refresh: () => void;
};

export const useAppStore = create<AppState>((set) => ({
  state: null,
  normalized: null,
  loading: false,
  error: null,
  setRaw: (state) =>
    set((prev) => ({
      state,
      normalized: state ? normalizeState(state) : prev.normalized,
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  refresh: () => set({ error: null }),
}));
