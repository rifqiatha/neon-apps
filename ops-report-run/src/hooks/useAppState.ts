import { useEffect, useCallback } from 'react';
import { useAppStore } from '../store/state';
import { api } from '../services/api';

export function useAppState() {
  const {
    state,
    normalized,
    loading,
    error,
    lastSync,
    setRaw,
    setLoading,
    setError,
    setLastSync,
    refresh,
  } = useAppStore();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.state();
      setRaw(data);
      setLastSync(data.updatedAt ?? null);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat data dari server.');
    } finally {
      setLoading(false);
    }
  }, [setRaw, setLoading, setError, setLastSync]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    state,
    normalized,
    loading,
    error,
    lastSync,
    refresh: load,
  };
}
