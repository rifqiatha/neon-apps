import { Text, View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react-native';
import { COLORS } from '../constants/colors';

type Props = {
  onPress: () => void;
  syncing?: boolean;
  label?: string;
  error?: boolean;
};

export function SyncButton({
  onPress,
  syncing = false,
  label = 'Sinkronkan',
  error = false,
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        error && styles.errorContainer,
      ]}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={syncing}
    >
      {syncing ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={styles.spinner} />
      ) : error ? (
        <AlertCircle size={16} color={COLORS.danger} strokeWidth={2} />
      ) : (
        <RefreshCw size={16} color={COLORS.primary} strokeWidth={2} />
      )}
      <Text style={[styles.label, error && styles.errorLabel]}>
        {syncing ? 'Mengirim…' : error ? 'Gagal sinkron' : label}
      </Text>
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
  errorContainer: {
    backgroundColor: COLORS.dangerBg,
    borderColor: '#FCA5A5',
  },
  spinner: { marginRight: 6 },
  label: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  errorLabel: {
    color: COLORS.danger,
  },
});
