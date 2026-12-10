import {
  View, Text, FlatList, RefreshControl, StyleSheet,
} from 'react-native';
import React, { useCallback } from 'react';
import { useAppState } from '../../hooks/useAppState';
import { Card, SectionHeader, ListItem, EmptyState, SyncButton } from '../../components';
import { CreditCard } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function ReimbursementScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const reimbursement = normalized?.reimbursement || [];

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      const title = item.keterangan || item.judul || item.nomor || 'Pengajuan';
      const total = item.total !== undefined ? `Rp ${Number(item.total).toLocaleString('id-ID')}` : '—';
      const status = item.status || 'Pending';
      return (
        <ListItem
          title={title}
          subtitle={item.tanggal ? item.tanggal : '—'}
          rightText={total}
          status={status}
        />
      );
    },
    []
  );

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Reimbursement</Text>
          <Text style={styles.subtitle}>
            Kelola tagihan dan persetujuan — {reimbursement.length} pengajuan
          </Text>
        </View>
        <CreditCard size={24} color={COLORS.primary} strokeWidth={2.2} />
      </View>

      <Card style={styles.listCard}>
        {loading ? (
          <EmptyState message="Memuat reimbursement…" loading />
        ) : reimbursement.length === 0 ? (
          <EmptyState message="Belum ada pengajuan reimbursement." />
        ) : (
          <FlatList
            data={reimbursement}
            keyExtractor={(_, i) => String(i)}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
          />
        )}
      </Card>

      {error && <Text style={styles.errorText}>{error}</Text>}
      <SyncButton onPress={onRefresh} syncing={loading} />
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 3 },
  listCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginHorizontal: 16, marginBottom: 16, elevation: 1, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  errorText: { fontSize: 13, color: COLORS.danger, marginHorizontal: 16, marginBottom: 8 },
  spacer: { height: 20 },
});
