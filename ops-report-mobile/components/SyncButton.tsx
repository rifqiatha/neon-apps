import { Text, View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import React from 'react';
import { RefreshCw } from 'lucide-react-native';
import { COLORS } from '../constants/colors';

type Props = {
  onPress: () => void;
  syncing?: boolean;
  label?: string;
};

export function SyncButton({ onPress, syncing = false, label = 'Sinkronkan' }: Props) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={syncing}
    >
      {syncing ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={styles.spinner} />
      ) : (
        <RefreshCw size={16} color={COLORS.primary} strokeWidth={2} />
      )}
      <Text style={styles.label}>{syncing ? 'Mengirim…' : label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.infoBg,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  spinner: { marginRight: 6 },
  label: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
