import { Text, View, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import React from 'react';
import { COLORS } from '../constants/colors';
import { ChevronRight } from 'lucide-react-native';

type Props = {
  title: string;
  subtitle?: string;
  status?: string;
  onPress?: () => void;
  rightText?: string;
  chevron?: boolean;
  style?: ViewStyle;
};

export function ListItem({
  title,
  subtitle,
  status,
  onPress,
  rightText,
  chevron = true,
  style,
}: Props) {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>}
      </View>
      <View style={styles.side}>
        {status && (
          <View style={[styles.pill, statusColor(status)]}>
            <Text style={styles.pillText}>{status}</Text>
          </View>
        )}
        {rightText && <Text style={styles.rightText}>{rightText}</Text>}
        {chevron && <ChevronRight size={16} color={COLORS.textMuted} strokeWidth={1.6} />}
      </View>
    </TouchableOpacity>
  );
}

function statusColor(status: string) {
  const map: Record<string, ViewStyle> = {
    Hadir: { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' },
    Terlambat: { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' },
    'Tidak hadir': { backgroundColor: '#E5E7EB', borderColor: '#D1D5DB' },
    Disetujui: { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' },
    Pending: { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' },
    Ditolak: { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
    Normal: { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' },
    Abnormal: { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
  };
  return map[status] || map['Tidak hadir'];
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
    elevation: 1,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  body: { flex: 1, marginRight: 8 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  side: {
    alignItems: 'flex-end',
    minWidth: 50,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-end',
    marginBottom: 4,
  },
  pillText: {
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  rightText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
});
