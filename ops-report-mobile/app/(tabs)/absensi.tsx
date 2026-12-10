import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { useAppState } from '../../hooks/useAppState';
import { useAppStore } from '../../store/state';
import { EmptyState, FilterChips, FormModal, ListItem, SearchBar } from '../../components';
import { COLORS } from '../../constants/colors';

const FILTERS = ['Semua', 'Hadir', 'Terlambat', 'Izin', 'Tidak hadir'];

export default function AbsensiScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const addAttendanceItem = useAppStore((state) => state.addAttendanceItem);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);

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
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      });
  }, [attendance, query, selectedFilter]);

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
                <Text style={styles.title}>Absensi</Text>
                <Text style={styles.subtitle}>
                  {filtered.length} dari {attendance.length} catatan kehadiran
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.8}
              >
                <Plus size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.addBtnText}>Catat</Text>
              </TouchableOpacity>
            </View>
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
            chipOptions: ['Hadir', 'Terlambat', 'Izin', 'Tidak hadir'],
            initialValue: 'Hadir',
          },
        ]}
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
    marginBottom: 4,
  },
  headerText: { flex: 1 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { marginTop: 3, fontSize: 13.5, color: COLORS.textMuted },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  controls: { marginTop: 14, gap: 10 },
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
