export const COLORS = {
  primary: '#0F62FE',
  primaryDark: '#0B4ED9',
  secondary: '#6B7280',
  background: '#F7F9FC',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  text: '#111827',
  textMuted: '#6B7280',
  success: '#10B981',
  successBg: '#ECFDF5',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  danger: '#EF4444',
  dangerBg: '#FEF2F2',
  info: '#3B82F6',
  infoBg: '#EFF6FF',
  shadow: '#000000',
  header: '#FFFFFF',
  cardBorder: '#E5E7EB',
} as const;

export const APP_CONFIG = {
  apiBaseUrl: 'https://sisops-bsi.site',
  appName: 'OPS Report Mobile',
  appVersion: '1.0.0',
  buildCode: '2026.12.05-r51',
  demoPassword: 'admin123',
  scheme: 'opsreport',
  host: 'sisops-bsi.site',
} as const;

export const MENU_ITEMS = [
  { key: 'index', title: 'Ringkasan', icon: 'Tablet', path: '/(tabs)/index' },
  { key: 'absensi', title: 'Absensi', icon: 'Clock', path: '/(tabs)/absensi' },
  { key: 'laporan', title: 'Laporan Pekerjaan', icon: 'FileText', path: '/(tabs)/laporan' },
  { key: 'suhu', title: 'Suhu Server', icon: 'Thermometer', path: '/(tabs)/suhu' },
  { key: 'reimbursement', title: 'Reimbursement', icon: 'CreditCard', path: '/(tabs)/reimbursement' },
  { key: 'pengajuan', title: 'Pengajuan Barang', icon: 'Inbox', path: '/(tabs)/pengajuan' },
  { key: 'pengaturan', title: 'Pengaturan', icon: 'Settings', path: '/(tabs)/pengaturan' },
] as const;

export const TEMPERATURE_STATUS_COLORS: Record<string, string> = {
  Normal: COLORS.success,
  Abnormal: COLORS.danger,
  Aman: COLORS.success,
  Bahaya: COLORS.danger,
};

export const ATTENDANCE_STATUS_COLORS: Record<string, string> = {
  Hadir: COLORS.success,
  Terlambat: COLORS.warning,
  'Tidak hadir': COLORS.secondary,
  Izin: COLORS.info,
};
