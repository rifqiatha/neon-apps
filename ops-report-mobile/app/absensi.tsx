import {
  Alert,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Clock3,
  FileSpreadsheet,
  Globe,
  Home,
  MapPin,
  Printer,
  Search,
  UserCheck,
  UserX,
  X,
} from 'lucide-react-native';
import { Card, EmptyState, FilterChips, FormModal, ListItem, SearchBar, SectionHeader } from '../components';
import { COLORS } from '../constants/colors';
import { useAppState } from '../hooks/useAppState';
import { useAppStore } from '../store/state';
import { printAbsensiReport } from '../services/printer';
import { PrintPreviewModal } from '../components/PrintPreviewModal';
import { useRouter } from 'expo-router';

type AbsensiTab = 'dashboard' | 'checkin' | 'history';

export default function AbsensiScreen() {
  const { normalized, loading, refresh } = useAppState();
  const addAttendanceItem = useAppStore((state) => state.addAttendanceItem);
  const router = useRouter();

  const [activeSubTab, setActiveSubTab] = useState<AbsensiTab>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [query, setQuery] = useState('');
  const [printModalVisible, setPrintModalVisible] = useState(false);

  const rawAbsensi = useMemo(() => {
    return (normalized?.attendance ?? []).map((item: any, idx: number) => ({
      id: item.id || `ABS-${idx}`,
      name: item.name || 'Rifqi Muhammad Athallah',
      date: item.date || item.tanggal || '01/11/2026',
      timeIn: item.checkIn || item.timeIn || '08:15',
      timeOut: item.checkOut || item.timeOut || '17:15',
      status: item.status || 'Hadir (WFO)',
      location: item.location || 'Kantor Pusat BSI',
    }));
  }, [normalized?.attendance]);

  const filteredItems = useMemo(() => {
    return rawAbsensi.filter((item: any) => {
      if (selectedMonth !== 'Semua' && !item.date.includes(selectedMonth)) return false;
      if (selectedYear !== 'Semua' && !item.date.includes(selectedYear)) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rawAbsensi, selectedMonth, selectedYear, query]);

  const handlePrint = async () => {
    await printAbsensiReport(filteredItems, selectedMonth, selectedYear);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Top Header & Tab Switcher */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => (router.canGoBack() ? router.back() : router.replace('/menu'))} accessibilityLabel="Kembali">
              <ArrowLeft size={20} color="#1E293B" strokeWidth={2.2} />
            </TouchableOpacity>
            <Text style={styles.appTitle}>iOffice Plus</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn}>
              <Search size={20} color="#1E293B" strokeWidth={2.2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Bell size={20} color="#E11D48" strokeWidth={2.2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.printHeaderBtn} onPress={() => setPrintModalVisible(true)}>
              <Printer size={18} color="#FFFFFF" strokeWidth={2.2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sub-Tab Navigation (Gambar 3, 4, 5) */}
        <View style={styles.tabNav}>
          <TouchableOpacity
            style={[styles.navItem, activeSubTab === 'dashboard' && styles.navItemActive]}
            onPress={() => setActiveSubTab('dashboard')}
          >
            <Text style={[styles.navText, activeSubTab === 'dashboard' && styles.navTextActive]}>
              Dashboard
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.navItem, activeSubTab === 'checkin' && styles.navItemActive]}
            onPress={() => setActiveSubTab('checkin')}
          >
            <Text style={[styles.navText, activeSubTab === 'checkin' && styles.navTextActive]}>
              Selfie Check-In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.navItem, activeSubTab === 'history' && styles.navItemActive]}
            onPress={() => setActiveSubTab('history')}
          >
            <Text style={[styles.navText, activeSubTab === 'history' && styles.navTextActive]}>
              History Log
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* VIEW 1: Personal Report Dashboard (Gambar 3) */}
      {activeSubTab === 'dashboard' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {/* User Profile Card */}
          <Card style={styles.profileCard} padding={16}>
            <View style={styles.profileRow}>
              <View style={styles.profileAvatar}>
                <Text style={styles.avatarInitials}>RM</Text>
              </View>
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>Rifqi Muhammad Athallah</Text>
                <Text style={styles.profileRole}>Officer Hubungan Kelembagaan</Text>
                <Text style={styles.profileDept}>Corporate Communication · ICP906764K</Text>
                <Text style={styles.profileEmail}>admin@sisops-bsi.site</Text>
              </View>
            </View>
          </Card>

          {/* Today Date Banner */}
          <View style={styles.dateBanner}>
            <Text style={styles.dateBannerText}>
              {new Date().toLocaleDateString('id-ID', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>

          {/* Quick Stat Bar (Check In, Check Out, Working Hrs) */}
          <View style={styles.quickStatsRow}>
            <Card style={styles.statCard} padding={12}>
              <Clock size={16} color={COLORS.primary} strokeWidth={2.2} />
              <Text style={styles.statTime}>07:55</Text>
              <Text style={styles.statSub}>Check In</Text>
            </Card>
            <Card style={styles.statCard} padding={12}>
              <Clock size={16} color={COLORS.textMuted} strokeWidth={2.2} />
              <Text style={styles.statTime}>17:15</Text>
              <Text style={styles.statSub}>Check Out</Text>
            </Card>
            <Card style={styles.statCard} padding={12}>
              <CheckCircle2 size={16} color={COLORS.success} strokeWidth={2.2} />
              <Text style={styles.statTime}>8h 34m</Text>
              <Text style={styles.statSub}>Working Hrs</Text>
            </Card>
          </View>

          {/* Announce Card */}
          <View style={styles.announceCard}>
            <Text style={styles.announceTitle}>Announce</Text>
            <Text style={styles.announceBody}>
              Share Your Knowledge With Other Developers & Team Ops BSI
            </Text>
          </View>

          {/* Working Days Summary (Jan 2026) */}
          <Card style={styles.summaryCard} padding={16}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>Working Days</Text>
              <Text style={styles.summaryMonth}>Jan 2026</Text>
            </View>

            <View style={styles.avgGrid}>
              <View style={styles.avgBox}>
                <Text style={styles.avgVal}>07:55</Text>
                <Text style={styles.avgSub}>Avg Check In</Text>
              </View>
              <View style={styles.avgBox}>
                <Text style={styles.avgVal}>16:55</Text>
                <Text style={styles.avgSub}>Avg Check Out</Text>
              </View>
              <View style={styles.avgBox}>
                <Text style={styles.avgVal}>8h 34m</Text>
                <Text style={styles.avgSub}>Avg Working Hrs</Text>
              </View>
            </View>

            <View style={styles.metricsGrid}>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Days:</Text>
                <Text style={styles.metricVal}>12</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>WFO:</Text>
                <Text style={styles.metricVal}>2</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Leave:</Text>
                <Text style={styles.metricVal}>0</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Work:</Text>
                <Text style={styles.metricVal}>8</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>WFH:</Text>
                <Text style={styles.metricVal}>9</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Sick:</Text>
                <Text style={styles.metricVal}>0</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Day-In:</Text>
                <Text style={styles.metricVal}>4</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Trip:</Text>
                <Text style={styles.metricVal}>0</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Permit:</Text>
                <Text style={styles.metricVal}>0</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Day-Off:</Text>
                <Text style={styles.metricVal}>11</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Absent:</Text>
                <Text style={styles.metricVal}>0</Text>
              </View>
              <View style={styles.metricCell}>
                <Text style={styles.metricLabel}>Letter:</Text>
                <Text style={styles.metricVal}>0</Text>
              </View>
            </View>
          </Card>
        </ScrollView>
      )}

      {/* VIEW 2: Check In with Selfie (Gambar 4) */}
      {activeSubTab === 'checkin' && (
        <View style={styles.checkInContainer}>
          <Text style={styles.checkInTitle}>Check In with Selfie</Text>

          <View style={styles.cameraBox}>
            <View style={styles.cameraFrame}>
              <Camera size={44} color="#94A3B8" strokeWidth={1.5} />
              <Text style={styles.cameraHint}>Posisikan wajah Anda di dalam bingkai</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.clockInBigBtn}
            onPress={async () => {
              const now = new Date();
              const pad = (n: number) => String(n).padStart(2, '0');
              const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
              const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
              await addAttendanceItem({
                name: 'Rifqi Muhammad Athallah',
                date: dateStr,
                timeIn: timeStr,
                timeOut: '—',
                status: 'Hadir',
              });
              Alert.alert('Presensi Berhasil', `Waktu (${timeStr}) dan lokasi presensi Anda telah tercatat!`, [
                { text: 'OK', onPress: () => setActiveSubTab('history') },
              ]);
            }}
            activeOpacity={0.85}
          >
            <Camera size={20} color="#FFFFFF" strokeWidth={2.2} />
            <Text style={styles.clockInBigText}>Ambil Foto & Check In</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* VIEW 3: History Attendance and Tracking Position (Gambar 5) */}
      {activeSubTab === 'history' && (
        <FlatList
          style={styles.list}
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isRed = item.status.includes('Tidak') || item.status.includes('Truant');
            const isYellow = item.status.includes('Izin') || item.status.includes('Holiday');

            return (
              <Card
                style={[
                  styles.historyCard,
                  isRed && styles.historyRed,
                  isYellow && styles.historyYellow,
                ]}
                padding={14}
              >
                <View style={styles.historyRow}>
                  <View style={styles.historyDateCol}>
                    <Text style={styles.historyDate}>{item.date}</Text>
                  </View>

                  <View style={styles.historyTimeCol}>
                    <Text style={styles.historyTimeLbl}>Check In</Text>
                    <Text style={styles.historyTimeVal}>{item.timeIn}</Text>
                  </View>

                  <View style={styles.historyTimeCol}>
                    <Text style={styles.historyTimeLbl}>Check Out</Text>
                    <Text style={styles.historyTimeVal}>{item.timeOut}</Text>
                  </View>

                  <View style={styles.historyTimeCol}>
                    <Text style={styles.historyTimeLbl}>Working Hrs</Text>
                    <Text style={styles.historyTimeVal}>8h 30m</Text>
                  </View>
                </View>

                {item.status ? (
                  <View style={styles.statusBadgeRow}>
                    <Text style={styles.statusBadgeText}>{item.status}</Text>
                  </View>
                ) : null}
              </Card>
            );
          }}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => void refresh()}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          ListHeaderComponent={
            <View style={styles.historyHeaderWrap}>
              <Text style={styles.historyTitle}>History Attendance and Tracking Position</Text>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Cari riwayat tanggal atau status..." />
            </View>
          }
          ListEmptyComponent={<EmptyState message="Tidak ada data riwayat presensi." loading={loading} />}
          contentContainerStyle={filteredItems.length ? styles.listContent : styles.emptyContent}
        />
      )}

      {/* Modern A4 Print Modal */}
      <PrintPreviewModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        moduleName="Absensi Karyawan"
        items={filteredItems.map((it: any) => ({
          title: it.name,
          subtitle: `Presensi: ${it.timeIn} - ${it.timeOut}`,
          status: it.status,
          date: it.date,
          rightText: it.timeIn,
        }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  appTitle: { fontSize: 20, fontWeight: '800', color: '#0A48C4' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  printHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabNav: { flexDirection: 'row', marginTop: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  navItem: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  navItemActive: { borderBottomWidth: 3, borderBottomColor: '#0A48C4' },
  navText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  navTextActive: { color: '#0A48C4' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  profileCard: { backgroundColor: '#FFFFFF', marginBottom: 12 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  profileDetails: { flex: 1 },
  profileName: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  profileRole: { fontSize: 12, color: '#475569', fontWeight: '600', marginTop: 1 },
  profileDept: { fontSize: 11, color: '#64748B', marginTop: 1 },
  profileEmail: { fontSize: 11, color: '#2563EB', marginTop: 1 },
  dateBanner: {
    backgroundColor: '#EFF6FF',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  dateBannerText: { fontSize: 13, fontWeight: '700', color: '#1D4ED8' },
  quickStatsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center' },
  statTime: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 4 },
  statSub: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  announceCard: {
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  announceTitle: { fontSize: 12, fontWeight: '800', color: '#1E40AF', textTransform: 'uppercase' },
  announceBody: { fontSize: 13, color: '#1E3A8A', fontWeight: '700', marginTop: 2 },
  summaryCard: { backgroundColor: '#FFFFFF' },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  summaryMonth: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  avgGrid: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 12, marginBottom: 12 },
  avgBox: { flex: 1, alignItems: 'center' },
  avgVal: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  avgSub: { fontSize: 10, color: '#64748B', marginTop: 2 },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metricCell: { width: '30%', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  metricLabel: { fontSize: 11, color: '#64748B' },
  metricVal: { fontSize: 11, fontWeight: '800', color: '#0F172A' },
  checkInContainer: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  checkInTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 20 },
  cameraBox: { width: '100%', height: 320, backgroundColor: '#000000', borderRadius: 20, overflow: 'hidden', marginBottom: 24 },
  cameraFrame: { flex: 1, borderWidth: 2, borderColor: '#38BDF8', borderRadius: 20, margin: 20, alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' },
  cameraHint: { color: '#F8FAFC', fontSize: 12, marginTop: 12, textAlign: 'center' },
  clockInBigBtn: { width: '100%', height: 50, backgroundColor: '#2563EB', borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  clockInBigText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  list: { flex: 1 },
  listContent: { padding: 16 },
  emptyContent: { flexGrow: 1, padding: 16 },
  historyHeaderWrap: { marginBottom: 12 },
  historyTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  historyCard: { backgroundColor: '#FFFFFF', marginBottom: 10 },
  historyRed: { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5', borderWidth: 1 },
  historyYellow: { backgroundColor: '#FEFCE8', borderColor: '#FDE047', borderWidth: 1 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyDateCol: { width: 70 },
  historyDate: { fontSize: 12, fontWeight: '800', color: '#0F172A' },
  historyTimeCol: { alignItems: 'center' },
  historyTimeLbl: { fontSize: 10, color: '#64748B' },
  historyTimeVal: { fontSize: 12, fontWeight: '800', color: '#0F172A', marginTop: 1 },
  statusBadgeRow: { marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#E2E8F0', alignItems: 'flex-start' },
  statusBadgeText: { fontSize: 11, fontWeight: '700', color: '#475569' },
});
