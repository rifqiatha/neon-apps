import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Printer, ArrowLeft } from 'lucide-react-native';
import { useAppState } from '../../hooks/useAppState';
import { useAppStore } from '../../store/state';
import { Card, DropdownFilter, EmptyState, FilterChips, FormModal, ListItem, PrintPreviewModal, SearchBar } from '../../components';
import { COLORS } from '../../constants/colors';

const MONTHS = ['Semua', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const YEARS = ['Semua', '2026', '2025', '2024'];

export default function LaporanScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const addWorkItem = useAppStore((state) => state.addWorkItem);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedMonth, setSelectedMonth] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [modalVisible, setModalVisible] = useState(false);
  const [printModalVisible, setPrintModalVisible] = useState(false);

  const work = useMemo(() => normalized?.work ?? [], [normalized?.work]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(work.map((item) => item.category || 'Lain-lain')));
    return ['Semua', ...unique];
  }, [work]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return work
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => {
        const cat = item.category || 'Lain-lain';
        if (selectedCategory !== 'Semua' && cat !== selectedCategory) return false;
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
          item.title.toLowerCase().includes(q) ||
          cat.toLowerCase().includes(q) ||
          item.problem.toLowerCase().includes(q) ||
          item.solution.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q)
        );
      });
  }, [work, query, selectedCategory, selectedMonth, selectedYear]);

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleAddSubmit = async (data: Record<string, string>) => {
    await addWorkItem({
      title: data.title,
      category: data.category || 'Lain-lain',
      problem: data.problem || '—',
      solution: data.solution || '—',
      date: data.date,
    });
  };

  const printItems = useMemo(
    () =>
      filtered.map(({ item }) => ({
        title: item.title,
        subtitle: `Masalah: ${item.problem} · Solusi: ${item.solution}`,
        status: item.category,
        category: item.category,
        date: item.date,
      })),
    [filtered],
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlatList
        style={styles.container}
        data={filtered}
        keyExtractor={({ item, originalIndex }) => `${item.date}-${item.title}-${originalIndex}`}
        renderItem={({ item: { item, originalIndex } }) => (
          <ListItem
            title={item.title || 'Laporan pekerjaan'}
            subtitle={`${item.date || '—'} · ${item.problem && item.problem !== '—' ? item.problem : item.solution || 'Ketuk untuk detail'}`}
            status={item.category || 'Umum'}
            onPress={() => router.push(`/detail/work-${originalIndex}`)}
          />
        )}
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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => (router.canGoBack() ? router.back() : router.replace('/menu'))}
                  accessibilityLabel="Kembali"
                >
                  <ArrowLeft size={18} color={COLORS.text} strokeWidth={2.2} />
                </TouchableOpacity>
                <View style={styles.headerText}>
                  <Text style={styles.title} numberOfLines={1}>Laporan Pekerjaan</Text>
                  <Text style={styles.subtitle} numberOfLines={1}>
                    {filtered.length} dari {work.length} laporan operasional
                  </Text>
                </View>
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
                  <Text style={styles.addBtnText}>Lapor</Text>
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
              <SearchBar value={query} onChangeText={setQuery} placeholder="Cari judul, masalah, solusi…" />
              <FilterChips
                options={categories}
                selected={selectedCategory}
                onSelect={setSelectedCategory}
              />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            message={
              loading && !normalized
                ? 'Memuat laporan pekerjaan…'
                : error ?? 'Tidak ada laporan yang cocok.'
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
        title="Input Laporan Pekerjaan Baru"
        subtitle="Formulir pencatatan aktivitas pekerjaan & perbaikan"
        fields={[
          { key: 'title', label: 'Judul Pekerjaan', placeholder: 'Contoh: Pengecekan perangkat network', required: true },
          {
            key: 'category',
            label: 'Kategori',
            type: 'chip',
            chipOptions: ['Lain-lain', 'Access Control', 'Server', 'IP-PBX', 'CCTV', 'Network'],
            initialValue: 'Lain-lain',
          },
          { key: 'problem', label: 'Detail Masalah / Gejala', placeholder: 'Uraian permasalahan...', multiline: true },
          { key: 'solution', label: 'Solusi & Tindakan Harian', placeholder: 'Tindakan perbaikan...', multiline: true },
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
        ]}
      />

      <PrintPreviewModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        moduleName="Laporan Pekerjaan"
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
  controls: { marginTop: 4, gap: 10 },
  error: { marginTop: 10, color: COLORS.danger, fontSize: 13 },
});
