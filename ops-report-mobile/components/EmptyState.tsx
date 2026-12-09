import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import React from 'react';
import { COLORS } from '../constants/colors';

type Props = {
  message: string;
  loading?: boolean;
};

export function EmptyState({ message, loading }: Props) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.loadingText, { marginTop: 10 }]}>
          Memuat…
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  message: {
    fontSize: 15,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
});
