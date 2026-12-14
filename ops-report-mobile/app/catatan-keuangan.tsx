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
import { ArrowLeft, Plus, Trash2, Wallet } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Card, EmptyState, FilterChips, FormModal, ListItem, SearchBar, SectionHeader } from '../components';
import { COLORS } from '../constants/colors';
import { useAppState } from '../hooks/useAppState';

type ExpenseItem = {
  id: string;
  date: string;
  category: string;
  description: string;
  place: string;
  amount: number;
  amountFormatted: string;
  receipt?: string;
};

const STORAGE_KEY = '@ops_financial_expenses';
const PERIOD_FILTERS = ['Semua', 'Hari ini', 'Minggu ini', 'Bulan ini'];
const CATEGORIES = ['Makanan', 'Transportasi', 'Operasional', 'Peralatan', 'Lain-lain'];

export default function CatatanKeuanganScreen() {
  const router = useRouter();
  const { loading, error, refresh } = useAppState();

  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [query, setQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);

  const loadExpenses = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        setExpenses(JSON.parse(raw) as ExpenseItem[]);
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  const saveExpenses = async (items: ExpenseItem[]) => {
    try {
      setExpenses(items);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses.filter((item) => {
      if (!q) return true;
      return (
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.place.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q)
      );
    });
  }, [expenses, query]);

  const totalAmount = useMemo(() => {
    return expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  }, [expenses]);

  const handleAddSubmit = async (data: Record<string, string>, photoUri?: string | null) => {
    const num = parseFloat(data.amount?.replace(/\D/g, '') || '0');
    const newItem: ExpenseItem = {
      id: `EXP-${Date.now()}`,
      date: data.date || new Date().toLocaleDateString('id-ID'),
      category: data.category || 'Operasional',
      description: data.ocr ? `${data.description || 'Pengeluaran Struk'} (${data.ocr})` : data.description || 'Pengeluaran harian',
      place: data.place || 'Kantor',
      amount: num,
      amountFormatted: `Rp${num.toLocaleString('id-ID')}`,
      receipt: photoUri || undefined,
    };
    await saveExpenses([newItem, ...expenses]);
  };

  const handleDeleteAll = () => {
    Alert.alert('Hapus Semua Catatan', 'Hapus semua riwayat catatan pengeluaran keuangan?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus Semua', style: 'destructive', onPress: () => void saveExpenses([]) },
    ]);
  };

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
          <Text style={styles.title} numberOfLines={1}>Catatan Pengeluaran</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            Keuangan pribadi & operasional harian
          </Text>
        </View>
        <View style={styles.topActions}>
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
            <Text style={styles.addBtnText}>Catat</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ListItem
            title={`${item.category} · ${item.description}`}
            subtitle={`${item.date} · Tempat: ${item.place || '—'}`}
            status={item.category}
            rightText={item.amountFormatted}
            chevron={false}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void loadExpenses()}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <View style={styles.statsGrid}>
              <Card style={styles.statBox} padding={14}>
                <Text style={styles.statLabel}>Total Periode Tampil</Text>
                <Text style={styles.statValue}>Rp{totalAmount.toLocaleString('id-ID')}</Text>
              </Card>
              <Card style={styles.statBox} padding={14}>
                <Text style={styles.statLabel}>Transaksi Tercatat</Text>
                <Text style={styles.statValue}>{expenses.length}</Text>
              </Card>
            </View>

            <View style={styles.controls}>
              <FilterChips options={PERIOD_FILTERS} selected={periodFilter} onSelect={setPeriodFilter} />
              <SearchBar value={query} onChangeText={setQuery} placeholder="Cari kategori, keterangan, atau toko…" />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            message="Belum ada pengeluaran pada periode ini."
            loading={false}
          />
        }
        contentContainerStyle={filtered.length ? styles.content : styles.emptyContent}
      />

      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddSubmit}
        title="Tambah pengeluaran"
        subtitle="Catat transaksi pribadi beserta nominal dan keterangan"
        fields={[
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID'), required: true },
          {
            key: 'category',
            label: 'Kategori',
            type: 'chip',
            chipOptions: CATEGORIES,
            initialValue: 'Makanan',
          },
          { key: 'description', label: 'Keterangan', placeholder: 'Contoh: Pembelian alat tulis kantor', multiline: true, required: true },
          { key: 'place', label: 'Tempat / Penerima', placeholder: 'Contoh: Toko Buku Gramedia' },
          {
            key: 'receiptOcr',
            label: 'Scan / Tempel Struk (OCR Otomatis)',
            placeholder: 'Tempel teks struk untuk deteksi otomatis nominal, toko & kategori…',
            multiline: true,
          },
          { key: 'amount', label: 'Nominal (Rp)', placeholder: 'Contoh: 150000 (atau otomatis dari OCR)', keyboardType: 'numeric', required: true },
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
  headerWrap: { marginBottom: 14 },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statBox: { flex: 1, backgroundColor: COLORS.surface },
  statLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  statValue: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 4 },
  controls: { gap: 10 },
  content: { padding: 16, paddingBottom: 28 },
  emptyContent: { flexGrow: 1, padding: 16 },
});
