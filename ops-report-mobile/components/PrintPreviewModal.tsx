import {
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

export function PrintPreviewModal({ visible, onClose, moduleName, items }: PrintPreviewProps) {
  const [selectedMonth, setSelectedMonth] = useState('Semua');

  const filteredItems = useMemo(() => {
    if (selectedMonth === 'Semua') return items;
    const targetIdx = MONTHS.indexOf(selectedMonth);
    return items.filter((item) => {
      const d = item.date || '';
      if (!d) return false;
      const lower = d.toLowerCase();
      const monthLower = selectedMonth.toLowerCase().slice(0, 3);
      return lower.includes(monthLower) || lower.includes(`/${targetIdx}/`) || lower.includes(`-${targetIdx}-`);
    });
  }, [items, selectedMonth]);

  const handleExecutePrint = async () => {
    const htmlRows = filteredItems
      .map(
        (it, idx) => `
        <div style="padding: 10px; border-bottom: 1px solid #E2E8F0;">
          <div style="font-weight: bold; font-size: 13px; color: #0F172A;">${idx + 1}. ${it.title}</div>
          <div style="font-size: 11px; color: #64748B; margin-top: 2px;">${it.subtitle || ''} ${it.date ? `· ${it.date}` : ''}</div>
          <div style="font-size: 12px; font-weight: bold; color: #0F62FE; margin-top: 4px;">${it.rightText || ''} (${it.status || 'Normal'})</div>
        </div>
      `,
      )
      .join('');

    const textSummary = filteredItems
      .map((it, idx) => `${idx + 1}. ${it.title} - ${it.rightText || ''} [${it.status || 'Normal'}] (${it.date || ''})`)
      .join('\n');

    await printReport(
      `Laporan Bulanan ${moduleName} - ${selectedMonth}`,
      `<h3>Periode: ${selectedMonth}</h3><div>${htmlRows || '<p>Tidak ada data pada periode ini.</p>'}</div>`,
      `Periode: ${selectedMonth}\n\n${textSummary}`,
    );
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
                Cetak Laporan Bulanan
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={8}>
              <X size={20} color={COLORS.textMuted} strokeWidth={2.2} />
            </TouchableOpacity>
          </View>

          <View style={styles.filterBar}>
            <Text style={styles.filterLabel}>Pilih Bulan:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthScroll}>
              {MONTHS.map((m) => {
                const active = m === selectedMonth;
                return (
                  <TouchableOpacity
                    key={m}
                    style={[styles.monthChip, active && styles.monthChipActive]}
                    onPress={() => setSelectedMonth(m)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.monthChipText, active && styles.monthChipTextActive]}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <ScrollView style={styles.previewScroll} contentContainerStyle={styles.previewContent}>
            <View style={styles.paperCard}>
              <View style={styles.paperHeader}>
                <View style={styles.paperBadge}>
                  <FileText size={14} color={COLORS.primary} strokeWidth={2.2} />
                  <Text style={styles.paperBadgeText}>PREVIEW DOKUMEN</Text>
                </View>
                <Text style={styles.paperDate}>
                  <Calendar size={12} color={COLORS.textMuted} /> {selectedMonth} 2026
                </Text>
              </View>

              <Text style={styles.docTitle}>Laporan Operasional {moduleName}</Text>
              <Text style={styles.docMeta}>
                Total Data Terdaftar: {filteredItems.length} record · sisops-bsi.site
              </Text>

              <View style={styles.docDivider} />

              {filteredItems.length === 0 ? (
                <Text style={styles.emptyText}>Tidak ada catatan data pada periode bulan ini.</Text>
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
              <Text style={styles.printBtnText}>Cetak Laporan</Text>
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
    maxHeight: '90%',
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
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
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
    gap: 6,
  },
  filterLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  monthScroll: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  monthChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  monthChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  monthChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  monthChipTextActive: { color: '#FFFFFF' },
  previewScroll: { maxHeight: 380 },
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
  docTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  docMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  docDivider: { height: 2, backgroundColor: COLORS.primary, marginVertical: 14, borderRadius: 1 },
  emptyText: { textAlign: 'center', color: COLORS.textMuted, paddingVertical: 20, fontSize: 13 },
  docRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  docRowNum: { fontSize: 12.5, fontWeight: '800', color: COLORS.textMuted },
  docRowBody: { flex: 1 },
  docRowTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  docRowSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  docRowSide: { alignItems: 'flex-end' },
  docRowAmount: { fontSize: 12.5, fontWeight: '800', color: COLORS.primary },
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
