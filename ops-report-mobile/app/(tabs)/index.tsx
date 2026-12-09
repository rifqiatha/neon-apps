import { View, Text, FlatList, ActivityIndicator, StyleSheet, RefreshControl } from 'react-native';
import React, { useCallback } from 'react';
import { useAppState } from '../../hooks/useAppState';
import { ListItem, Card, SectionHeader, EmptyState } from '../../components';
import { COLORS } from '../../constants/colors';

export default function RingkasanScreen() {
  const { normalized, loading, error, refresh } = useAppState();

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const attendance = normalized?.attendance || [];
  const work = normalized?.work || [];
  const hadir = attendance.filter((a) => a.status === 'Hadir').length;
  const terlambat = attendance.filter((a) => a.status === 'Terlambat').length;
  const tidakHadir = attendance.filter((a) => a.status === 'Tidak hadir').length;

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />
      <View style={styles.header}>
        <Text style={styles.title}>Ringkasan</Text>
        <Text style={styles.subtitle}>
          {normalized?.initialized ? 'Data tersinkron dari sisops-bsi.site' : 'Menunggu sinkronisasi data'}
        </Text>
      </View>

      <Card style={styles.statsCard}>
        <View style={styles.statRow}>
          <StatCardItem label="Hadir" value={String(hadir)} color={COLORS.success} />
          <StatCardItem label="Terlambat" value={String(terlambat)} color={COLORS.warning} />
          <StatCardItem label="Tidak Hadir" value={String(tidakHadir)} color={COLORS.danger} />
        </View>
        <View style={styles.statRow}>
          <StatCardItem label="Laporan" value={String(work.length)} color={COLORS.primary} />
        </View>
      </Card>

      <SectionHeader title="Absensi Terbaru" />
      {loading && !normalized ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : attendance.length === 0 ? (
        <EmptyState message="Belum ada data absensi." />
      ) : (
        <FlatList
          data={attendance.slice(0, 10)}
          keyExtractor={(item, index) => String(index)}
          renderItem={({ item }) => (
            <ListItem
              title={item.name}
              subtitle={`${item.date} ${item.timeIn} – ${item.timeOut || '—'}`}
              status={item.status}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
        />
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}
      <View style={styles.spacer} />
    </View>
  );
}

function StatCardItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[{ ...styles.statValue, color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    elevation: 1,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: { fontSize: 13, color: COLORS.danger, marginHorizontal: 16, marginBottom: 8 },
  spacer: { height: 20 },
});
