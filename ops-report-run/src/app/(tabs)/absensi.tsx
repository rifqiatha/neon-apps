import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAppState } from '../../hooks/useAppState';
import { EmptyState, ListItem, SyncButton } from '../../components';
import { COLORS } from '../../constants/colors';

export default function AbsensiScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const router = useRouter();
  const attendance = normalized?.attendance || [];

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const renderItem = useCallback(
    ({ item, index }: { item: { name: string; date: string; timeIn: string; timeOut: string; status: string }; index: number }) => (
      <ListItem
        title={`${item.name} — ${item.date}`}
        subtitle={`Masuk ${item.timeIn} · Pulang ${item.timeOut}`}
        status={item.status}
        onPress={() => router.push(`/detail/${index}`)}
      />
    ),
    []
  );

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />

      <View style={styles.header}>
        <Text style={styles.title}>Absensi Harian</Text>
        <Text style={styles.subtitle}>
          {attendance.length} catatan kehadiran dari server
        </Text>
      </View>

      {loading ? (
        <EmptyState message="Memuat absensi…" loading />
      ) : attendance.length === 0 ? (
        <EmptyState message="Belum ada data absensi." />
      ) : (
        <FlatList
          data={attendance}
          keyExtractor={(item, i) => `${item.date}-${item.name}-${i}`}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
        />
      )}

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <SyncButton onPress={onRefresh} syncing={loading} />
      <View style={styles.bottomSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 10,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.danger,
  },
  bottomSpacer: { height: 20 },
});
