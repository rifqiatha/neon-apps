import {
  View, Text, FlatList, RefreshControl, StyleSheet,
} from 'react-native';
import React, { useCallback } from 'react';
import { useAppState } from '../../hooks/useAppState';
import { Card, SectionHeader, ListItem, EmptyState, SyncButton } from '../../components';
import { Inbox } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function PengajuanScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const items = normalized?.items || [];

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      const title = item.barang || item.judul || item.nama || 'Ajukan Barang';
      const qty = item.jumlah !== undefined ? `Qty ${item.jumlah}` : '';
      const keperluan = item.keperluan || item.keterangan || '—';
      const status = item.status || 'Pending';
      return (
        <ListItem
          title={title}
          subtitle={qty ? `${qty} · ${keperluan}` : keperluan}
          rightText={item.tanggal || '—'}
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
          <Text style={styles.title}>Pengajuan Barang</Text>
          <Text style={styles.subtitle}>
            Permintaan kebutuhan operasional — {items.length} pengajuan
          </Text>
        </View>
        <Inbox size={24} color={COLORS.primary} strokeWidth={2.2} />
      </View>

      <Card style={styles.listCard}>
        {loading ? (
          <EmptyState message="Memuat pengajuan…" loading />
        ) : items.length === 0 ? (
          <EmptyState message="Belum ada pengajuan barang." />
        ) : (
          <FlatList
            data={items}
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
