import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CalendarCheck,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  LayoutGrid,
  Settings,
  Thermometer,
  Wallet,
  Wifi,
} from 'lucide-react-native';
import { Card, SectionHeader } from '../../components';
import { COLORS } from '../../constants/colors';

export default function MenuHubScreen() {
  const router = useRouter();

  const menuItems = [
    {
      title: 'Absensi Karyawan',
      subtitle: 'Catatan kehadiran & rekap harian',
      icon: <CalendarCheck size={22} color={COLORS.primary} strokeWidth={2.2} />,
      route: '/(tabs)/absensi',
    },
    {
      title: 'Laporan Pekerjaan',
      subtitle: 'Log aktivitas operasional & perbaikan',
      icon: <ClipboardList size={22} color={COLORS.success} strokeWidth={2.2} />,
      route: '/(tabs)/laporan',
    },
    {
      title: 'Suhu Server',
      subtitle: 'Monitoring suhu & kelembapan ruang server',
      icon: <Thermometer size={22} color={COLORS.info} strokeWidth={2.2} />,
      route: '/(tabs)/suhu',
    },
    {
      title: 'Reimbursement',
      subtitle: 'Pengajuan tagihan & status persetujuan',
      icon: <CreditCard size={22} color="#8B5CF6" strokeWidth={2.2} />,
      route: '/reimbursement',
    },
    {
      title: 'Pengajuan Barang',
      subtitle: 'Permintaan kebutuhan operasional & invoice',
      icon: <FileText size={22} color="#F59E0B" strokeWidth={2.2} />,
      route: '/pengajuan',
    },
    {
      title: 'Catatan Keuangan',
      subtitle: 'Catat pengeluaran pribadi & operasional',
      icon: <Wallet size={22} color="#10B981" strokeWidth={2.2} />,
      route: '/catatan-keuangan',
    },
    {
      title: 'Cek Internet',
      subtitle: 'Checklist jaringan & hasil speedtest',
      icon: <Wifi size={22} color="#EC4899" strokeWidth={2.2} />,
      route: '/internet',
    },
    {
      title: 'Pengaturan Aplikasi',
      subtitle: 'Kelola sesi, sinkronisasi, & tema',
      icon: <Settings size={22} color={COLORS.textSecondary} strokeWidth={2.2} />,
      route: '/(tabs)/pengaturan',
    },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <LayoutGrid size={24} color={COLORS.primary} strokeWidth={2.3} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>Menu Utama</Text>
            <Text style={styles.subtitle}>Pilih modul operasional terpadu</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.cardTouch}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.78}
            >
              <Card style={styles.menuCard} padding={16}>
                <View style={styles.cardRow}>
                  <View style={styles.iconBox}>{item.icon}</View>
                  <View style={styles.cardTextWrap}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                    <Text style={styles.cardSub} numberOfLines={1}>{item.subtitle}</Text>
                  </View>
                  <ChevronRight size={18} color={COLORS.textMuted} strokeWidth={2.2} />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, minWidth: 0 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  grid: { gap: 10 },
  cardTouch: { width: '100%' },
  menuCard: { backgroundColor: COLORS.surface },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    flexShrink: 0,
  },
  cardTextWrap: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  cardSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
