import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Inbox, Plus } from 'lucide-react-native';
import { useAppState } from '../hooks/useAppState';
import { useAppStore } from '../store/state';
import { EmptyState, FilterChips, ListItem, SearchBar } from '../components';
import { FormModal } from '../components/FormModal';
import { COLORS } from '../constants/colors';

const STATUS_FILTERS = ['Semua', 'Menunggu', 'Disetujui', 'Ditolak'];

export default function PengajuanScreen() {
  const router = useRouter();
  const { normalized, loading, error, refresh } = useAppState();
  const addRequestItem = useAppStore((state) => state.addRequestItem);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);

  const items = useMemo(() => normalized?.items ?? [], [normalized?.items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => {
        if (statusFilter !== 'Semua' && item.status.toLowerCase() !== statusFilter.toLowerCase()) {
          return false;
        }
        if (!q) return true;
        return (
          item.nomor.toLowerCase().includes(q) ||
          item.barang.toLowerCase().includes(q) ||
          item.keperluan.toLowerCase().includes(q) ||
          item.tanggal.toLowerCase().includes(q)
        );
      });
  }, [items, query, statusFilter]);

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleAddSubmit = async (data: Record<string, string>) => {
    await addRequestItem({
      barang: data.barang,
      jumlah: data.jumlah,
      keperluan: data.keperluan,
      tanggal: data.tanggal,
      status: data.status || 'Menunggu',
    });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/pengaturan'))}
          accessibilityLabel="Kembali"
        >
          <ArrowLeft size={20} color={COLORS.text} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={styles.topText}>
          <Text style={styles.title}>Pengajuan Barang</Text>
          <Text style={styles.subtitle}>
            {filtered.length} dari {items.length} permintaan
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Plus size={18} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.addBtnText}>Tambah</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={({ item, originalIndex }) => `${item.nomor}-${originalIndex}`}
        renderItem={({ item: { item, originalIndex } }) => {
          const qty = item.jumlah ? item.jumlah : '';
          const subtitle = [item.nomor, qty, item.keperluan || '—'].filter(Boolean).join(' · ');
          return (
            <ListItem
              title={item.barang || 'Pengajuan Barang'}
              subtitle={subtitle}
              rightText={item.tanggal || '—'}
              status={item.status}
              onPress={() => router.push(`/detail/request-${originalIndex}`)}
            />
          );
        }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.controls}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Cari nomor, nama barang, atau keperluan…"
            />
            <FilterChips
              options={STATUS_FILTERS}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            message={
              loading && !normalized
                ? 'Memuat pengajuan barang…'
                : error ?? 'Belum ada pengajuan barang.'
            }
            loading={loading && !normalized}
          />
        }
        contentContainerStyle={filtered.length ? styles.content : styles.emptyContent}
      />

      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddSubmit}
        title="Pengajuan Barang Baru"
        subtitle="Formulir permintaan barang operasional"
        fields={[
          { key: 'barang', label: 'Nama Barang', placeholder: 'Contoh: Switch HP Aruba 24 Port', required: true },
          { key: 'jumlah', label: 'Jumlah / Satuan', placeholder: 'Contoh: 2 Unit', required: true },
          { key: 'keperluan', label: 'Keperluan', placeholder: 'Contoh: Penggantian switch rusak di R.610', required: true },
          { key: 'tanggal', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
          {
            key: 'status',
            label: 'Status Pengajuan',
            type: 'chip',
            chipOptions: ['Menunggu', 'Disetujui', 'Ditolak'],
            initialValue: 'Menunggu',
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topText: { flex: 1 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 1 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  list: { flex: 1 },
  controls: { gap: 10, marginBottom: 14 },
  content: { padding: 16, paddingBottom: 28 },
  emptyContent: { flexGrow: 1, padding: 16 },
  error: { color: COLORS.danger, fontSize: 13 },
});
