import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { useAppState } from '../../hooks/useAppState';
import { useAppStore } from '../../store/state';
import { EmptyState, FilterChips, FormModal, ListItem, SearchBar } from '../../components';
import { COLORS } from '../../constants/colors';

export default function LaporanScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const addWorkItem = useAppStore((state) => state.addWorkItem);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);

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
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          cat.toLowerCase().includes(q) ||
          item.problem.toLowerCase().includes(q) ||
          item.solution.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q)
        );
      });
  }, [work, query, selectedCategory]);

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleAddSubmit = async (data: Record<string, string>) => {
    await addWorkItem({
      title: data.title,
      category: data.category || 'Pemeliharaan',
      problem: data.problem || '—',
      solution: data.solution || '—',
      date: data.date,
    });
  };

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
              <View style={styles.headerText}>
                <Text style={styles.title}>Laporan Pekerjaan</Text>
                <Text style={styles.subtitle}>
                  {filtered.length} dari {work.length} laporan operasional
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.8}
              >
                <Plus size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.addBtnText}>Lapor</Text>
              </TouchableOpacity>
            </View>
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
          { key: 'title', label: 'Judul Pekerjaan', placeholder: 'Contoh: Perbaikan UPS Ruang Server 610', required: true },
          {
            key: 'category',
            label: 'Kategori',
            type: 'chip',
            chipOptions: ['Pemeliharaan', 'Perbaikan', 'Pemasangan', 'Monitoring', 'Lain-lain'],
            initialValue: 'Pemeliharaan',
          },
          { key: 'problem', label: 'Detail Masalah / Gejala', placeholder: 'Uraian permasalahan...', multiline: true },
          { key: 'solution', label: 'Solusi & Tindakan Harian', placeholder: 'Tindakan perbaikan...', multiline: true },
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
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
  error: { marginTop: 10, color: COLORS.danger, fontSize: 13 },
});
