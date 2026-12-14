import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { Calendar, FileText, Printer, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { printReport } from '../services/printer';

type PrintPreviewProps = {
  visible: boolean;
  onClose: () => void;
  moduleName: string;
  items: Array<{
    title: string;
    subtitle?: string;
    status?: string;
    rightText?: string;
    date?: string;
    category?: string;
  }>;
};

const MONTHS = [
  'Semua',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const YEARS = ['Semua', '2026', '2025', '2024'];

export function PrintPreviewModal({ visible, onClose, moduleName, items }: PrintPreviewProps) {
  const [selectedMonth, setSelectedMonth] = useState('Desember');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isPrinting, setIsPrinting] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => {
      if (it.status) set.add(it.status);
      if (it.category) set.add(it.category);
    });
    return ['Semua', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const d = item.date || '';
      // Month filter
      if (selectedMonth !== 'Semua') {
        const targetIdx = MONTHS.indexOf(selectedMonth);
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
        if (!d.includes(selectedYear)) return false;
      }
      // Category filter
      if (selectedCategory !== 'Semua') {
        const st = (item.status || '').toLowerCase();
        const cat = (item.category || '').toLowerCase();
        const filterVal = selectedCategory.toLowerCase();
        if (st !== filterVal && cat !== filterVal) return false;
      }
      return true;
    });
  }, [items, selectedMonth, selectedYear, selectedCategory]);

  const handleExecutePrint = async () => {
    if (isPrinting) return;
    setIsPrinting(true);

    try {
      const tableRows = filteredItems
        .map(
          (it, idx) => `
          <tr>
            <td style="text-align: center; font-weight: bold; width: 30px;">${idx + 1}</td>
            <td style="width: 90px; font-weight: 600;">${it.date || '—'}</td>
            <td>
              <div style="font-weight: bold; color: #0F172A;">${it.title}</div>
              <div style="font-size: 10px; color: #64748B; margin-top: 2px;">${it.subtitle || ''}</div>
            </td>
            <td style="width: 100px; text-align: center;">
              <span class="badge" style="background-color: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE;">${it.status || it.category || 'Normal'}</span>
            </td>
            <td style="width: 100px; text-align: right; font-weight: bold; color: #0A48C4;">${it.rightText || '—'}</td>
          </tr>
        `,
        )
        .join('');

      const htmlContent = `
        <div style="margin-bottom: 12px; font-size: 12px; color: #475569;">
          <strong>Periode:</strong> Bulan ${selectedMonth} ${selectedYear} &nbsp;·&nbsp; <strong>Kategori:</strong> ${selectedCategory} &nbsp;·&nbsp; <strong>Total Data:</strong> ${filteredItems.length} baris
        </div>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 30px; text-align: center;">No</th>
              <th style="width: 90px;">Tanggal</th>
              <th>Uraian / Judul Laporan</th>
              <th style="width: 100px; text-align: center;">Status / Kategori</th>
              <th style="width: 100px; text-align: right;">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows || '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #94A3B8;">Tidak ada data pada periode ini.</td></tr>'}
          </tbody>
        </table>
      `;

      const textSummary = filteredItems
        .map((it, idx) => `${idx + 1}. ${it.title} - ${it.rightText || ''} [${it.status || 'Normal'}] (${it.date || ''})`)
        .join('\n');

      await printReport(
        `Laporan ${moduleName} - ${selectedMonth} ${selectedYear}`,
        htmlContent,
        `Filter: Bulan ${selectedMonth}, Tahun ${selectedYear}\n\n${textSummary}`,
      );
    } catch (error) {
      console.error('[PrintPreviewModal] Print failed:', error);
      Alert.alert('Gagal Mencetak', 'Terjadi kesalahan saat mencetak laporan. Silakan coba lagi.', [
        { text: 'OK' },
      ]);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handleBar} />
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <Printer size={20} color={COLORS.primary} strokeWidth={2.2} />
              <Text style={styles.title} numberOfLines={1}>
                Cetak Laporan Berdasarkan Filter
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={8}>
              <X size={20} color={COLORS.textMuted} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          <View style={styles.filterBar}>
            <Text style={styles.filterLabel}>Bulan:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
              {MONTHS.map((m) => {
                const active = m === selectedMonth;
                return (
                  <TouchableOpacity
                    key={m}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedMonth(m)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.filterLabel}>Tahun:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
              {YEARS.map((y) => {
                const active = y === selectedYear;
                return (
                  <TouchableOpacity
                    key={y}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedYear(y)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{y}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {categories.length > 1 ? (
              <>
                <Text style={styles.filterLabel}>Kategori / Status:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                  {categories.map((c) => {
                    const active = c === selectedCategory;
                    return (
                      <TouchableOpacity
                        key={c}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setSelectedCategory(c)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </>
            ) : null}
          </View>

          <ScrollView style={styles.previewScroll} contentContainerStyle={styles.previewContent}>
            <View style={styles.paperCard}>
              <View style={styles.paperHeader}>
                <View style={styles.paperBadge}>
                  <FileText size={14} color={COLORS.primary} strokeWidth={2.2} />
                  <Text style={styles.paperBadgeText}>PRATINJAU CETAK A4</Text>
                </View>
                <Text style={styles.paperDate}>
                  <Calendar size={12} color={COLORS.textMuted} /> {selectedMonth} {selectedYear}
                </Text>
              </View>

              <Text style={styles.docTitle}>Laporan {moduleName}</Text>
              <Text style={styles.docMeta}>
                Filter: {selectedMonth} {selectedYear} · {filteredItems.length} data ditemukan · sisops-bsi.site
              </Text>

              <View style={styles.docDivider} />

              {filteredItems.length === 0 ? (
                <Text style={styles.emptyText}>Tidak ada data pada filter yang dipilih.</Text>
              ) : (
                filteredItems.map((item, idx) => (
                  <View key={idx} style={styles.docRow}>
                    <Text style={styles.docRowNum}>{idx + 1}.</Text>
                    <View style={styles.docRowBody}>
                      <Text style={styles.docRowTitle}>{item.title}</Text>
                      {item.subtitle ? <Text style={styles.docRowSub}>{item.subtitle}</Text> : null}
                    </View>
                    <View style={styles.docRowSide}>
                      {item.rightText ? <Text style={styles.docRowAmount}>{item.rightText}</Text> : null}
                      {item.status ? <Text style={styles.docRowStatus}>{item.status}</Text> : null}
                    </View>
                  </View>
                ))
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Tutup</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.printBtn} onPress={handleExecutePrint} activeOpacity={0.85}>
              <Printer size={18} color="#FFFFFF" strokeWidth={2.2} />
              <Text style={styles.printBtnText}>Cetak Sesuai Filter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    maxHeight: '92%',
    elevation: 12,
  },
  handleBar: {
    width: 38,
    height: 5,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 4,
  },
  filterLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  chipScroll: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  previewScroll: { maxHeight: 340 },
  previewContent: { padding: 16 },
  paperCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  paperHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  paperBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  paperBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.primary },
  paperDate: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  docTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  docMeta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  docDivider: { height: 2, backgroundColor: COLORS.primary, marginVertical: 12, borderRadius: 1 },
  emptyText: { textAlign: 'center', color: COLORS.textMuted, paddingVertical: 20, fontSize: 13 },
  docRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  docRowNum: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted },
  docRowBody: { flex: 1 },
  docRowTitle: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  docRowSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  docRowSide: { alignItems: 'flex-end' },
  docRowAmount: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  docRowStatus: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted },
  printBtn: {
    flex: 1.6,
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  printBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
