import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import React from 'react';
import { COLORS } from '../constants/colors';

type Props = {
  message: string;
  loading?: boolean;
  icon?: React.ReactNode;
};

export function EmptyState({ message, loading, icon }: Props) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>{message}</Text>
      </View>
    );
  }
  return (
    <View style={styles.center}>
      {icon && <View style={styles.iconWrap}>{icon}</View>}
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
  iconWrap: {
    marginBottom: 16,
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
