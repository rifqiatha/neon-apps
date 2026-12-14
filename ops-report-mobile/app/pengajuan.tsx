import {
  Alert,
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
import { ArrowLeft, Plus, Printer, Trash2 } from 'lucide-react-native';
import { useAppState } from '../hooks/useAppState';
import { useAppStore } from '../store/state';
import { EmptyState, FilterChips, FormModal, ListItem, PrintPreviewModal, SearchBar } from '../components';
import { COLORS } from '../constants/colors';

const STATUS_FILTERS = ['Semua', 'Menunggu', 'Disetujui', 'Ditolak'];

export default function PengajuanScreen() {
  const router = useRouter();
  const { normalized, loading, error, refresh } = useAppState();
  const addRequestItem = useAppStore((state) => state.addRequestItem);
  const deleteAllRequests = useAppStore((state) => state.deleteAllRequests);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);
  const [printModalVisible, setPrintModalVisible] = useState(false);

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

  const handleAddSubmit = async (data: Record<string, string>, photoUri?: string | null) => {
    await addRequestItem({
      barang: data.barang,
      jumlah: data.jumlah,
      keperluan: photoUri ? `${data.keperluan || 'Pengajuan Barang'} [Foto Dokumen Terlampir]` : data.keperluan,
      tanggal: data.tanggal,
      status: data.status || 'Menunggu',
    });
  };

  const handleDeleteAll = () => {
    Alert.alert('Hapus Semua Data', 'Apakah Anda yakin ingin menghapus semua pengajuan barang?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus Semua', style: 'destructive', onPress: () => void deleteAllRequests() },
    ]);
  };

  const printItems = useMemo(
    () =>
      filtered.map(({ item }) => ({
        title: item.barang || 'Pengajuan Barang',
        subtitle: `No: ${item.nomor} · Qty: ${item.jumlah} · Keperluan: ${item.keperluan}`,
        status: item.status,
        rightText: item.jumlah,
        date: item.tanggal,
      })),
    [filtered],
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/menu'))}
          accessibilityLabel="Kembali"
        >
          <ArrowLeft size={20} color={COLORS.text} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={styles.topText}>
          <Text style={styles.title} numberOfLines={1}>Pengajuan Barang</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {filtered.length} dari {items.length} permintaan
          </Text>
        </View>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.actionIconBtn}
            onPress={() => setPrintModalVisible(true)}
            accessibilityLabel="Cetak Laporan Bulanan"
          >
            <Printer size={18} color={COLORS.success} strokeWidth={2.2} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionIconBtn}
            onPress={handleDeleteAll}
            accessibilityLabel="Hapus Semua"
          >
            <Trash2 size={18} color={COLORS.danger} strokeWidth={2.2} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.8}
          >
            <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.addBtnText}>Tambah</Text>
          </TouchableOpacity>
        </View>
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
          { key: 'barang', label: 'Nama Barang / Daftar Banyak Item', placeholder: 'Contoh: Switch HP Aruba 24 Port & Kabel Cat6', multiline: true, required: true },
          { key: 'jumlah', label: 'Jumlah / Qty', placeholder: 'Contoh: 2 Unit', required: true },
          { key: 'keperluan', label: 'Keperluan', placeholder: 'Contoh: Penggantian switch rusak di R.610', multiline: true, required: true },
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

      <PrintPreviewModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        moduleName="Pengajuan Barang"
        items={printItems}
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
    gap: 8,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  topText: { flex: 1, minWidth: 0 },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
  actionIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  list: { flex: 1 },
  controls: { gap: 10, marginBottom: 14 },
  content: { padding: 16, paddingBottom: 28 },
  emptyContent: { flexGrow: 1, padding: 16 },
  error: { color: COLORS.danger, fontSize: 13 },
});
