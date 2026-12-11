import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Printer } from 'lucide-react-native';
import { useAppState } from '../../hooks/useAppState';
import { useAppStore } from '../../store/state';
import { Card, DropdownFilter, EmptyState, FilterChips, FormModal, ListItem, PrintPreviewModal, SearchBar } from '../../components';
import { COLORS } from '../../constants/colors';

const FILTERS = ['Semua', 'Hadir', 'Terlambat', 'Izin', 'Tidak hadir'];
const MONTHS = ['Semua', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const YEARS = ['Semua', '2026', '2025', '2024'];

export default function AbsensiScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const addAttendanceItem = useAppStore((state) => state.addAttendanceItem);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Semua');
  const [selectedMonth, setSelectedMonth] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [modalVisible, setModalVisible] = useState(false);
  const [printModalVisible, setPrintModalVisible] = useState(false);

  const attendance = useMemo(() => normalized?.attendance ?? [], [normalized?.attendance]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendance
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => {
        if (selectedFilter !== 'Semua') {
          const st = item.status.toLowerCase();
          if (selectedFilter === 'Izin') {
            if (!st.includes('izin') && !st.includes('cuti')) return false;
          } else if (st !== selectedFilter.toLowerCase()) {
            return false;
          }
        }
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
          item.name.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      });
  }, [attendance, query, selectedFilter, selectedMonth, selectedYear]);

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleAddSubmit = async (data: Record<string, string>) => {
    await addAttendanceItem({
      name: data.name,
      date: data.date,
      timeIn: data.timeIn || '08:00',
      timeOut: data.timeOut || '17:00',
      status: data.status || 'Hadir',
    });
  };

  const printItems = useMemo(
    () =>
      filtered.map(({ item }) => ({
        title: item.name,
        subtitle: `Masuk: ${item.timeIn || '—'} · Pulang: ${item.timeOut || '—'}`,
        status: item.status,
        date: item.date,
      })),
    [filtered],
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlatList
        style={styles.container}
        data={filtered}
        keyExtractor={({ item, originalIndex }) => `${item.date}-${item.name}-${originalIndex}`}
        renderItem={({ item: { item, originalIndex } }) => {
          const isClockTime = /^\d{1,2}:\d{2}/.test(item.timeIn);
          const subtitle = isClockTime
            ? `${item.date} · Masuk ${item.timeIn || '—'} · Pulang ${item.timeOut || '—'}`
            : `${item.date} · ${item.timeIn || item.status || '—'}`;
          const initial = (item.name || 'A').trim().charAt(0).toUpperCase();
          return (
            <ListItem
              title={item.name || 'Karyawan'}
              subtitle={subtitle}
              status={item.status}
              leftIcon={
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initial}</Text>
                </View>
              }
              onPress={() => router.push(`/detail/attendance-${originalIndex}`)}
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
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.headerText}>
                <Text style={styles.title} numberOfLines={1}>Absensi</Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {filtered.length} dari {attendance.length} catatan kehadiran
                </Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => setPrintModalVisible(true)}
                  accessibilityLabel="Cetak Laporan"
                >
                  <Printer size={18} color={COLORS.success} strokeWidth={2.2} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => setModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
                  <Text style={styles.addBtnText}>Catat</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Card style={styles.filterCard} padding={12}>
              <View style={styles.filterRow}>
                <DropdownFilter label="Bulan" options={MONTHS} selected={selectedMonth} onSelect={setSelectedMonth} />
                <DropdownFilter label="Tahun" options={YEARS} selected={selectedYear} onSelect={setSelectedYear} />
              </View>
            </Card>

            <View style={styles.controls}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Cari nama, tanggal, atau status…" />
              <FilterChips options={FILTERS} selected={selectedFilter} onSelect={setSelectedFilter} />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            message={
              loading && !normalized
                ? 'Memuat data absensi…'
                : error ?? 'Tidak ada catatan absensi yang cocok.'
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
        title="Catat Kehadiran Baru"
        subtitle="Formulir absensi karyawan harian"
        fields={[
          { key: 'name', label: 'Nama Karyawan', placeholder: 'Contoh: Budi Santoso', required: true },
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
          { key: 'timeIn', label: 'Jam Masuk', placeholder: '08:00', initialValue: '08:00' },
          { key: 'timeOut', label: 'Jam Pulang', placeholder: '17:00', initialValue: '17:00' },
          {
            key: 'status',
            label: 'Status Kehadiran',
            type: 'chip',
            chipOptions: ['Hadir', 'Terlambat', 'Izin', 'Tanggal Merah / Libur', 'Tidak hadir'],
            initialValue: 'Hadir',
          },
        ]}
      />

      <PrintPreviewModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        moduleName="Absensi Karyawan"
        items={printItems}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 28 },
  emptyContent: { flexGrow: 1, padding: 16 },
  header: { paddingBottom: 14 },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  headerText: { flex: 1, minWidth: 0 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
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
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { marginTop: 2, fontSize: 12.5, color: COLORS.textMuted },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  filterCard: { marginBottom: 12, backgroundColor: COLORS.surface },
  filterRow: { flexDirection: 'row', gap: 10 },
  controls: { gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  error: { marginTop: 10, color: COLORS.danger, fontSize: 13 },
});
