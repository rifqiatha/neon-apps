export const COLORS = {
  primary: '#0F62FE',      // biru utama OPS Report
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
} as const;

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
