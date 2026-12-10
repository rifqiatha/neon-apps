/**
 * API Client untuk koneksi ke website OPS Report (https://sisops-bsi.site).
 * Semua endpoint publik yang diexpose oleh server.js (ops-report).
 */
import { APP_CONFIG } from '../constants/colors';

const BASE_URL = APP_CONFIG.apiBaseUrl;

type StateData = {
  attendance?: Array<Array<string>>;
  work?: Array<Array<string>>;
  server?: Array<Array<string>>;
  reimburse?: Array<Array<string>>;
  request?: Array<Array<string>>;
  expenses?: Array<Array<string>>;
  internet?: Array<any>;
  temperature?: any;
  reimbursement?: Array<any>;
  items?: Array<any>;
  preferences?: Record<string, any>;
  [key: string]: any;
};

export type ApiState = {
  ok: boolean;
  initialized: boolean;
  data: StateData;
  preferences: Record<string, any>;
  updatedAt: string | null;
  temperatureSync: any;
  workSync: any;
  internetSync: any;
};

const timeoutMs = 30000;

async function fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    const text = await res.text();
    if (!text) return {} as T;
    return JSON.parse(text) as T;
  } finally {
    clearTimeout(id);
  }
}

export const api = {
  health: () =>
    fetchJson<{ ok: boolean; service: string; build: string }>('/api/health'),

  state: () => fetchJson<ApiState>('/api/state'),

  temperatureStatus: () =>
    fetchJson<{ ok: boolean; syncing: boolean; state: any }>(
      '/api/temperature/status'
    ),

  workStatus: () =>
    fetchJson<{ ok: boolean; state: any }>('/api/work/status'),

  ping: () => fetchJson<{ ok: boolean }>('/api/health'),

  internetStatus: () =>
    fetchJson<{ ok: boolean; state: any }>('/api/internet/state'),

  loginMedia: () =>
    fetchJson<{ ok: boolean; media: Array<any> }>('/api/login-media'),
};

/**
 * Normalisasi data mentah dari /api/state menjadi bentuk yang ramai ditampilkan.
 */
export function normalizeState(state: ApiState | null) {
  const data = state?.data || {};

  const attendance: Array<{
    name: string;
    date: string;
    timeIn: string;
    timeOut: string;
    status: string;
  }> = (Array.isArray(data.attendance) ? data.attendance : []).map((row: any) => ({
    name: row[0] ?? '',
    date: row[1] ?? '',
    timeIn: row[2] ?? '',
    timeOut: row[3] ?? '',
    status: row[4] ?? '',
  }));

  const work: Array<{
    date: string;
    category: string;
    title: string;
    problem: string;
    solution: string;
  }> = (Array.isArray(data.work) ? data.work : []).map((row: any) => ({
    date: row[0] ?? '',
    category: row[1] ?? '',
    title: row[2] ?? '',
    problem: row[3] ?? '',
    solution: row[4] ?? '',
  }));

  const server: Array<{
    date: string;
    room: string;
    time: string;
    temperature: string;
    humidity: string;
    status: string;
    paraf: string;
  }> = (Array.isArray(data.server) ? data.server : []).map((row: any) => ({
    date: row[0] ?? '',
    room: row[1] ?? '',
    time: row[2] ?? '',
    temperature: row[3] ?? '',
    humidity: row[4] ?? '',
    status: row[5] ?? '',
    paraf: row[6] ?? '',
  }));

  const reimburse: Array<{
    no: string;
    tanggal: string;
    pemohon: string;
    keterangan: string;
    total: string;
    status: string;
  }> = (Array.isArray(data.reimburse) ? data.reimburse : []).map((row: any) => ({
    no: row[0] ?? '',
    tanggal: row[1] ?? '',
    pemohon: row[2] ?? '',
    keterangan: row[3] ?? '',
    total: row[4] ?? '',
    status: row[5] ?? '',
  }));

  const request: Array<{
    no: string;
    tanggal: string;
    barang: string;
    jumlah: string;
    keperluan: string;
    status: string;
  }> = (Array.isArray(data.request) ? data.request : []).map((row: any) => ({
    no: row[0] ?? '',
    tanggal: row[1] ?? '',
    barang: row[2] ?? '',
    jumlah: row[3] ?? '',
    keperluan: row[4] ?? '',
    status: row[5] ?? '',
  }));

  return {
    ok: state?.ok ?? false,
    initialized: state?.initialized ?? false,
    updatedAt: state?.updatedAt ?? null,
    attendance,
    work,
    server,
    reimburse,
    request,
    temperature: data.temperature ?? null,
    reimbursement: Array.isArray(data.reimbursement) ? data.reimbursement : [],
    items: Array.isArray(data.items) ? data.items : [],
    preferences: state?.preferences ?? {},
    raw: state,
  };
}
