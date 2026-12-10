import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  api,
  normalizeState,
  type ApiInternetState,
  type ApiState,
  type AttendanceItem,
  type InternetEntry,
  type ReimbursementItem,
  type RequestItem,
  type ServerReading,
  type WorkItem,
} from '../services/api';

const LOCAL_STORAGE_KEYS = {
  work: '@ops_custom_work',
  server: '@ops_custom_server',
  attendance: '@ops_custom_attendance',
  reimbursement: '@ops_custom_reimbursement',
  request: '@ops_custom_request',
  internet: '@ops_custom_internet',
  apiState: '@ops_cached_api_state',
};

async function loadLocalCustomItems<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

async function saveLocalCustomItems<T>(key: string, items: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Local persistence failure handling
  }
}

type AppState = {
  state: ApiState | null;
  internet: ApiInternetState | null;
  normalized: ReturnType<typeof normalizeState> | null;
  customWork: WorkItem[];
  customServer: ServerReading[];
  customAttendance: AttendanceItem[];
  customReimbursement: ReimbursementItem[];
  customRequest: RequestItem[];
  customInternet: InternetEntry[];
  loading: boolean;
  syncingServer: boolean;
  error: string | null;
  syncNotice: string | null;
  hasLoaded: boolean;
  lastSyncedAt: string | null;
  load: (force?: boolean) => Promise<void>;
  syncServerAndReload: () => Promise<void>;
  addWorkItem: (item: Omit<WorkItem, 'sortKey'>) => Promise<void>;
  addServerReading: (item: Omit<ServerReading, 'sortKey' | 'hasReading' | 'isHoliday' | 'temperatureNumber'>) => Promise<void>;
  addAttendanceItem: (item: Omit<AttendanceItem, 'sortKey'>) => Promise<void>;
  addReimbursementItem: (item: Omit<ReimbursementItem, 'sortKey' | 'nomor'>) => Promise<void>;
  addRequestItem: (item: Omit<RequestItem, 'sortKey' | 'nomor'>) => Promise<void>;
  addInternetEntry: (item: Omit<InternetEntry, 'sortKey' | 'id' | 'time' | 'morningTime' | 'afternoonTime'>) => Promise<void>;
  updateWorkItem: (index: number, updated: Partial<WorkItem>) => Promise<void>;
  updateReimbursementItem: (index: number, updated: Partial<ReimbursementItem>) => Promise<void>;
  updateRequestItem: (index: number, updated: Partial<RequestItem>) => Promise<void>;
  deleteWorkItem: (index: number) => Promise<void>;
  deleteAllWork: () => Promise<void>;
  deleteServerReading: (index: number) => Promise<void>;
  deleteAllServerReadings: () => Promise<void>;
  deleteAttendanceItem: (index: number) => Promise<void>;
  deleteAllAttendance: () => Promise<void>;
  deleteReimbursementItem: (index: number) => Promise<void>;
  deleteAllReimbursement: () => Promise<void>;
  deleteRequestItem: (index: number) => Promise<void>;
  deleteAllRequests: () => Promise<void>;
  deleteInternetEntry: (id: string) => Promise<void>;
  deleteAllInternet: () => Promise<void>;
};

let activeRequest: Promise<void> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  state: null,
  internet: null,
  normalized: null,
  customWork: [],
  customServer: [],
  customAttendance: [],
  customReimbursement: [],
  customRequest: [],
  customInternet: [],
  loading: false,
  syncingServer: false,
  error: null,
  syncNotice: null,
  hasLoaded: false,
  lastSyncedAt: null,

  load: async (force = false) => {
    if (!force && get().hasLoaded && get().normalized !== null) return;
    if (activeRequest) return activeRequest;

    activeRequest = (async () => {
      set({ loading: true, error: null });
      try {
        // Load custom user inputs and cached server state first
        const [
          cachedRaw,
          localWork,
          localServer,
          localAttendance,
          localReimbursement,
          localRequest,
          localInternet,
        ] = await Promise.all([
          AsyncStorage.getItem(LOCAL_STORAGE_KEYS.apiState).catch(() => null),
          loadLocalCustomItems<WorkItem>(LOCAL_STORAGE_KEYS.work),
          loadLocalCustomItems<ServerReading>(LOCAL_STORAGE_KEYS.server),
          loadLocalCustomItems<AttendanceItem>(LOCAL_STORAGE_KEYS.attendance),
          loadLocalCustomItems<ReimbursementItem>(LOCAL_STORAGE_KEYS.reimbursement),
          loadLocalCustomItems<RequestItem>(LOCAL_STORAGE_KEYS.request),
          loadLocalCustomItems<InternetEntry>(LOCAL_STORAGE_KEYS.internet),
        ]);

        let cachedState: ApiState | null = null;
        if (cachedRaw) {
          try {
            cachedState = JSON.parse(cachedRaw) as ApiState;
          } catch {
            cachedState = null;
          }
        }

        // Populating state from local cache immediately so stats are never 0
        if (cachedState) {
          const cachedNormalized = normalizeState(cachedState, get().internet);
          set({
            state: cachedState,
            normalized: {
              ...cachedNormalized,
              work: [...localWork, ...cachedNormalized.work],
              server: [...localServer, ...cachedNormalized.server],
              attendance: [...localAttendance, ...cachedNormalized.attendance],
              reimbursement: [...localReimbursement, ...cachedNormalized.reimbursement],
              items: [...localRequest, ...cachedNormalized.items],
              internet: [...localInternet, ...cachedNormalized.internet],
            },
            customWork: localWork,
            customServer: localServer,
            customAttendance: localAttendance,
            customReimbursement: localReimbursement,
            customRequest: localRequest,
            customInternet: localInternet,
          });
        }

        // Fetch fresh state from API server
        const [stateResult, internetResult] = await Promise.all([
          api.state().catch(() => null),
          api.internetState().catch(() => null),
        ]);

        const state = stateResult ?? cachedState ?? get().state;
        const internet = internetResult ?? get().internet;

        if (stateResult) {
          await AsyncStorage.setItem(LOCAL_STORAGE_KEYS.apiState, JSON.stringify(stateResult));
        }

        const baseNormalized = normalizeState(state, internet);

        const mergedNormalized = {
          ...baseNormalized,
          work: [...localWork, ...baseNormalized.work],
          server: [...localServer, ...baseNormalized.server],
          attendance: [...localAttendance, ...baseNormalized.attendance],
          reimbursement: [...localReimbursement, ...baseNormalized.reimbursement],
          items: [...localRequest, ...baseNormalized.items],
          internet: [...localInternet, ...baseNormalized.internet],
        };

        set({
          state,
          internet,
          normalized: mergedNormalized,
          customWork: localWork,
          customServer: localServer,
          customAttendance: localAttendance,
          customReimbursement: localReimbursement,
          customRequest: localRequest,
          customInternet: localInternet,
          hasLoaded: true,
          error: stateResult ? null : (cachedState ? 'Menggunakan data tersimpan (offline).' : 'Server tidak dapat dijangkau.'),
          lastSyncedAt: new Date().toISOString(),
        });
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Gagal memuat data.',
        });
      } finally {
        set({ loading: false });
        activeRequest = null;
      }
    })();

    return activeRequest;
  },

  syncServerAndReload: async () => {
    if (get().syncingServer) return;
    set({ syncingServer: true, syncNotice: null, error: null });
    const messages: string[] = [];
    try {
      const [workRes, tempRes] = await Promise.allSettled([api.syncWork(), api.syncTemperature()]);
      if (workRes.status === 'fulfilled' && workRes.value?.ok) {
        messages.push(`Laporan: ${workRes.value.rows ?? 0} baris`);
      } else if (workRes.status === 'rejected') {
        messages.push(`Laporan gagal: ${workRes.reason instanceof Error ? workRes.reason.message : 'gagal'}`);
      }
      if (tempRes.status === 'fulfilled' && tempRes.value?.ok) {
        messages.push(`Suhu: ${tempRes.value.rows ?? 0} baris`);
      } else if (tempRes.status === 'rejected') {
        messages.push(`Suhu sebagian/cache: ${tempRes.reason instanceof Error ? tempRes.reason.message : 'gagal'}`);
      }
      await get().load(true);
      set({
        syncNotice: messages.length ? messages.join(' · ') : 'Data berhasil disinkronkan dari server.',
      });
    } finally {
      set({ syncingServer: false });
    }
  },

  addWorkItem: async (newItem) => {
    const fullItem: WorkItem = {
      ...newItem,
      sortKey: Date.now(),
    };
    const updated = [fullItem, ...get().customWork];
    set({ customWork: updated });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.work, updated);

    const currentNormalized = get().normalized;
    if (currentNormalized) {
      set({
        normalized: {
          ...currentNormalized,
          work: [fullItem, ...currentNormalized.work],
        },
      });
    }
  },

  addServerReading: async (newItem) => {
    const tempNum = parseFloat(newItem.temperature.replace(/[^0-9.-]/g, ''));
    const fullItem: ServerReading = {
      ...newItem,
      temperatureNumber: isNaN(tempNum) ? null : tempNum,
      hasReading: Boolean(newItem.temperature),
      isHoliday: false,
      sortKey: Date.now(),
    };
    const updated = [fullItem, ...get().customServer];
    set({ customServer: updated });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.server, updated);

    const currentNormalized = get().normalized;
    if (currentNormalized) {
      set({
        normalized: {
          ...currentNormalized,
          server: [fullItem, ...currentNormalized.server],
        },
      });
    }
  },

  addAttendanceItem: async (newItem) => {
    const fullItem: AttendanceItem = {
      ...newItem,
      sortKey: Date.now(),
    };
    const updated = [fullItem, ...get().customAttendance];
    set({ customAttendance: updated });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.attendance, updated);

    const currentNormalized = get().normalized;
    if (currentNormalized) {
      set({
        normalized: {
          ...currentNormalized,
          attendance: [fullItem, ...currentNormalized.attendance],
        },
      });
    }
  },

  addReimbursementItem: async (newItem) => {
    const count = get().customReimbursement.length + (get().normalized?.reimbursement.length ?? 0) + 1;
    const nomor = `RB-2026-${String(count).padStart(3, '0')}`;
    const fullItem: ReimbursementItem = {
      ...newItem,
      nomor,
      total: newItem.total.startsWith('Rp') ? newItem.total : `Rp${Number(newItem.total.replace(/\D/g, '') || 0).toLocaleString('id-ID')}`,
      sortKey: Date.now(),
    };
    const updated = [fullItem, ...get().customReimbursement];
    set({ customReimbursement: updated });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.reimbursement, updated);

    const currentNormalized = get().normalized;
    if (currentNormalized) {
      set({
        normalized: {
          ...currentNormalized,
          reimbursement: [fullItem, ...currentNormalized.reimbursement],
        },
      });
    }
  },

  addRequestItem: async (newItem) => {
    const count = get().customRequest.length + (get().normalized?.items.length ?? 0) + 1;
    const nomor = `PB-2026-${String(count).padStart(3, '0')}`;
    const fullItem: RequestItem = {
      ...newItem,
      nomor,
      sortKey: Date.now(),
    };
    const updated = [fullItem, ...get().customRequest];
    set({ customRequest: updated });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.request, updated);

    const currentNormalized = get().normalized;
    if (currentNormalized) {
      set({
        normalized: {
          ...currentNormalized,
          items: [fullItem, ...currentNormalized.items],
        },
      });
    }
  },

  addInternetEntry: async (newItem) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const fullItem: InternetEntry = {
      ...newItem,
      id: `INT-${Date.now()}`,
      time: timeStr,
      morningTime: newItem.type === 'speedtest' ? timeStr : '',
      afternoonTime: '',
      sortKey: Date.now(),
    };
    const updated = [fullItem, ...get().customInternet];
    set({ customInternet: updated });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.internet, updated);

    const currentNormalized = get().normalized;
    if (currentNormalized) {
      set({
        normalized: {
          ...currentNormalized,
          internet: [fullItem, ...currentNormalized.internet],
        },
      });
    }
  },

  updateWorkItem: async (index, updatedFields) => {
    const custom = [...get().customWork];
    if (index >= 0 && index < custom.length) {
      custom[index] = { ...custom[index], ...updatedFields };
      set({ customWork: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.work, custom);
      await get().load(true);
    }
  },

  updateReimbursementItem: async (index, updatedFields) => {
    const custom = [...get().customReimbursement];
    if (index >= 0 && index < custom.length) {
      const totalRaw = updatedFields.total;
      const formattedTotal = totalRaw
        ? totalRaw.startsWith('Rp')
          ? totalRaw
          : `Rp${Number(totalRaw.replace(/\D/g, '') || 0).toLocaleString('id-ID')}`
        : custom[index].total;
      custom[index] = { ...custom[index], ...updatedFields, total: formattedTotal };
      set({ customReimbursement: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.reimbursement, custom);
      await get().load(true);
    }
  },

  updateRequestItem: async (index, updatedFields) => {
    const custom = [...get().customRequest];
    if (index >= 0 && index < custom.length) {
      custom[index] = { ...custom[index], ...updatedFields };
      set({ customRequest: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.request, custom);
      await get().load(true);
    }
  },

  deleteWorkItem: async (index) => {
    const list = [...(get().normalized?.work ?? [])];
    if (index >= 0 && index < list.length) {
      list.splice(index, 1);
      const custom = [...get().customWork];
      if (index < custom.length) custom.splice(index, 1);
      set({ customWork: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.work, custom);
      const currentNormalized = get().normalized;
      if (currentNormalized) set({ normalized: { ...currentNormalized, work: list } });
    }
  },

  deleteAllWork: async () => {
    set({ customWork: [] });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.work, []);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, work: [] } });
  },

  deleteServerReading: async (index) => {
    const list = [...(get().normalized?.server ?? [])];
    if (index >= 0 && index < list.length) {
      list.splice(index, 1);
      const custom = [...get().customServer];
      if (index < custom.length) custom.splice(index, 1);
      set({ customServer: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.server, custom);
      const currentNormalized = get().normalized;
      if (currentNormalized) set({ normalized: { ...currentNormalized, server: list } });
    }
  },

  deleteAllServerReadings: async () => {
    set({ customServer: [] });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.server, []);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, server: [] } });
  },

  deleteAttendanceItem: async (index) => {
    const list = [...(get().normalized?.attendance ?? [])];
    if (index >= 0 && index < list.length) {
      list.splice(index, 1);
      const custom = [...get().customAttendance];
      if (index < custom.length) custom.splice(index, 1);
      set({ customAttendance: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.attendance, custom);
      const currentNormalized = get().normalized;
      if (currentNormalized) set({ normalized: { ...currentNormalized, attendance: list } });
    }
  },

  deleteAllAttendance: async () => {
    set({ customAttendance: [] });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.attendance, []);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, attendance: [] } });
  },

  deleteReimbursementItem: async (index) => {
    const list = [...(get().normalized?.reimbursement ?? [])];
    if (index >= 0 && index < list.length) {
      list.splice(index, 1);
      const custom = [...get().customReimbursement];
      if (index < custom.length) custom.splice(index, 1);
      set({ customReimbursement: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.reimbursement, custom);
      const currentNormalized = get().normalized;
      if (currentNormalized) set({ normalized: { ...currentNormalized, reimbursement: list } });
    }
  },

  deleteAllReimbursement: async () => {
    set({ customReimbursement: [] });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.reimbursement, []);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, reimbursement: [] } });
  },

  deleteRequestItem: async (index) => {
    const list = [...(get().normalized?.items ?? [])];
    if (index >= 0 && index < list.length) {
      list.splice(index, 1);
      const custom = [...get().customRequest];
      if (index < custom.length) custom.splice(index, 1);
      set({ customRequest: custom });
      await saveLocalCustomItems(LOCAL_STORAGE_KEYS.request, custom);
      const currentNormalized = get().normalized;
      if (currentNormalized) set({ normalized: { ...currentNormalized, items: list } });
    }
  },

  deleteAllRequests: async () => {
    set({ customRequest: [] });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.request, []);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, items: [] } });
  },

  deleteInternetEntry: async (id) => {
    const list = (get().normalized?.internet ?? []).filter((item) => item.id !== id);
    const custom = get().customInternet.filter((item) => item.id !== id);
    set({ customInternet: custom });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.internet, custom);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, internet: list } });
  },

  deleteAllInternet: async () => {
    set({ customInternet: [] });
    await saveLocalCustomItems(LOCAL_STORAGE_KEYS.internet, []);
    const currentNormalized = get().normalized;
    if (currentNormalized) set({ normalized: { ...currentNormalized, internet: [] } });
  },
}));
