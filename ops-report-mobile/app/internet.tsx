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
import { ArrowLeft, Plus, Printer, Trash2, Wifi } from 'lucide-react-native';
import { useAppState } from '../hooks/useAppState';
import { useAppStore } from '../store/state';
import { Card, DropdownFilter, EmptyState, FilterChips, FormModal, ListItem, PrintPreviewModal, SearchBar } from '../components';
import { COLORS } from '../constants/colors';

const TYPE_FILTERS = ['Semua', 'Checklist', 'Speedtest'];
const MONTHS = ['Semua', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const YEARS = ['Semua', '2026', '2025', '2024'];

export default function InternetScreen() {
  const router = useRouter();
  const { normalized, loading, error, refresh } = useAppState();
  const addInternetEntry = useAppStore((state) => state.addInternetEntry);
  const deleteAllInternet = useAppStore((state) => state.deleteAllInternet);

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('Semua');
  const [selectedMonth, setSelectedMonth] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [limit, setLimit] = useState(40);
  const [modalVisible, setModalVisible] = useState(false);
  const [printModalVisible, setPrintModalVisible] = useState(false);

  const entries = useMemo(() => normalized?.internet ?? [], [normalized?.internet]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (typeFilter !== 'Semua' && item.type !== typeFilter.toLowerCase()) return false;
      // Month filter
      if (selectedMonth !== 'Semua') {
        const targetIdx = MONTHS.indexOf(selectedMonth);
        const d = item.date || '';
        const lower = d.toLowerCase();
        const monthShort = selectedMonth.toLowerCase().slice(0, 3);
        const matchMonth =
          lower.includes(monthShort) ||
          lower.includes(`/${String(targetIdx).padStart(2, '0')}/`) ||
          lower.includes(`-${String(targetIdx).padStart(2, '0')}-`) ||
          lower.includes(`/${targetIdx}/`);
        if (!matchMonth) return false;
      }
      // Year filter
      if (selectedYear !== 'Semua') {
        if (!(item.date || '').includes(selectedYear)) return false;
      }
      if (!q) return true;
      return (
        item.area.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.activity.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });
  }, [entries, query, typeFilter, selectedMonth, selectedYear]);

  const paged = useMemo(() => filtered.slice(0, limit), [filtered, limit]);

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleAddSubmit = async (data: Record<string, string>) => {
    await addInternetEntry({
      type: (data.type?.toLowerCase() === 'speedtest' ? 'speedtest' : 'checklist') as 'checklist' | 'speedtest',
      area: data.area || 'Lantai 5',
      activity: data.activity || 'Pengecekan Jaringan',
      notes: data.notes || '',
      status: data.status || 'Up',
      morningSpeed: data.morningSpeed || '',
      afternoonSpeed: data.afternoonSpeed || '',
      date: data.date,
    });
  };

  const handleDeleteAll = () => {
    Alert.alert('Hapus Semua Data', 'Apakah Anda yakin ingin menghapus semua catatan cek internet?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus Semua', style: 'destructive', onPress: () => void deleteAllInternet() },
    ]);
  };

  const printItems = useMemo(
    () =>
      filtered.map((item) => ({
        title: `${item.activity} (${item.area})`,
        subtitle: `Catatan: ${item.notes || '—'}`,
        status: item.status,
        rightText: item.morningSpeed || item.afternoonSpeed || item.type,
        date: item.date,
      })),
    [filtered],
  );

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
          <Text style={styles.title} numberOfLines={1}>Cek Internet</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {filtered.length} dari {entries.length} catatan jaringan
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
        data={paged}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isSpeedtest = item.type === 'speedtest';
          const title = isSpeedtest
            ? `Speedtest · ${item.area}`
            : `${item.activity} (${item.area})`;
          const speedInfo = isSpeedtest
            ? [
                item.morningSpeed ? `Pagi ${item.morningSpeed}` : null,
                item.afternoonSpeed ? `Sore ${item.afternoonSpeed}` : null,
              ]
                .filter(Boolean)
                .join(' · ')
            : item.notes;
          const subtitle = [item.date, item.time || null, speedInfo || null]
            .filter(Boolean)
            .join(' · ');

          return (
            <ListItem
              title={title}
              subtitle={subtitle}
              status={item.status}
              chevron={false}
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
            <Card style={styles.filterCard} padding={12}>
              <View style={styles.filterRow}>
                <DropdownFilter label="Bulan" options={MONTHS} selected={selectedMonth} onSelect={setSelectedMonth} />
                <DropdownFilter label="Tahun" options={YEARS} selected={selectedYear} onSelect={setSelectedYear} />
              </View>
            </Card>

            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Cari area, tanggal, catatan…"
            />
            <FilterChips
              options={TYPE_FILTERS}
              selected={typeFilter}
              onSelect={(val) => {
                setTypeFilter(val);
                setLimit(40);
              }}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListFooterComponent={
          filtered.length > limit ? (
            <TouchableOpacity
              style={styles.loadMoreBtn}
              onPress={() => setLimit((prev) => prev + 40)}
              activeOpacity={0.8}
            >
              <Text style={styles.loadMoreText}>
                Tampilkan lebih banyak ({filtered.length - limit} tersisa)
              </Text>
            </TouchableOpacity>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            message={
              loading && !normalized
                ? 'Memuat data jaringan…'
                : error ?? 'Belum ada catatan cek internet.'
            }
            loading={loading && !normalized}
          />
        }
        contentContainerStyle={paged.length ? styles.content : styles.emptyContent}
      />

      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddSubmit}
        title="Input Catatan Jaringan / Internet"
        subtitle="Formulir checklist dan hasil uji kecepatan internet"
        fields={[
          {
            key: 'type',
            label: 'Jenis Catatan',
            type: 'chip',
            chipOptions: ['Checklist', 'Speedtest'],
            initialValue: 'Checklist',
          },
          {
            key: 'area',
            label: 'Lokasi Area',
            type: 'chip',
            chipOptions: ['Lantai 5', 'R.610 Kaca', 'Ruang Server', 'Lobby'],
            initialValue: 'Lantai 5',
          },
          { key: 'activity', label: 'Aktivitas / Pengujian', placeholder: 'Pengecekan jaringan & WiFi', required: true },
          { key: 'notes', label: 'Catatan Kendala / Hasil', placeholder: 'Koneksi stabil, latency 8ms', multiline: true },
          { key: 'morningSpeed', label: 'Kecepatan Pagi (Mbps)', placeholder: 'Contoh: 100 Mbps' },
          { key: 'afternoonSpeed', label: 'Kecepatan Sore (Mbps)', placeholder: 'Contoh: 95 Mbps' },
          {
            key: 'status',
            label: 'Status Jaringan',
            type: 'chip',
            chipOptions: ['Up', 'Degraded', 'Down'],
            initialValue: 'Up',
          },
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
        ]}
      />

      <PrintPreviewModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        moduleName="Cek Internet"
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
  filterCard: { marginBottom: 10, backgroundColor: COLORS.surface },
  filterRow: { flexDirection: 'row', gap: 10 },
  content: { padding: 16, paddingBottom: 28 },
  emptyContent: { flexGrow: 1, padding: 16 },
  loadMoreBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
  },
  loadMoreText: { fontSize: 13.5, fontWeight: '700', color: COLORS.primary },
  error: { color: COLORS.danger, fontSize: 13 },
});
