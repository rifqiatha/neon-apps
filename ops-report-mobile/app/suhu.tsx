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
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, CheckCircle2, Droplets, Plus, Printer, Thermometer, Trash2, ArrowLeft } from 'lucide-react-native';
import { Card, DropdownFilter, EmptyState, FormModal, ListItem, PrintPreviewModal, SectionHeader, SyncButton } from '../components';
import { COLORS } from '../constants/colors';
import { useAppState } from '../hooks/useAppState';
import { useAppStore } from '../store/state';
import type { ServerReading } from '../services/api';
import { useRouter } from 'expo-router';

const ROOMS = ['R. Server Lantai 5', 'R. 610 Kaca'];
const MONTHS = ['Semua', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const YEARS = ['Semua', '2026', '2025', '2024'];
const ROOM_FILTERS = ['Semua', 'R. Server Lantai 5', 'R. 610 Kaca'];
const PAGE_SIZE = 40;

export default function SuhuScreen() {
  const router = useRouter();
  const { normalized, loading, syncingServer, error, syncNotice, refresh, syncSheets } = useAppState();
  const addServerReading = useAppStore((state) => state.addServerReading);
  const deleteAllServerReadings = useAppStore((state) => state.deleteAllServerReadings);

  const [roomFilter, setRoomFilter] = useState('Semua');
  const [selectedMonth, setSelectedMonth] = useState('Semua');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [modalVisible, setModalVisible] = useState(false);
  const [printModalVisible, setPrintModalVisible] = useState(false);
  const [selectedRoomForInput, setSelectedRoomForInput] = useState('R. Server Lantai 5');

  const sync = normalized?.temperatureSync as Record<string, unknown> | null;
  const rows = useMemo(() => normalized?.server ?? [], [normalized?.server]);

  const latestByRoom = useMemo(
    () =>
      ROOMS.map((room) => ({
        room,
        reading: rows.find((r) => {
          const roomClean = room.toLowerCase().replace('r. server ', '').replace('r. ', '').trim();
          const rClean = r.room.toLowerCase().replace('r. server ', '').replace('r. ', '').trim();
          return rClean.includes(roomClean) || roomClean.includes(rClean);
        }) ?? null,
      })),
    [rows],
  );

  const historyRows = useMemo(() => {
    const filled = rows.filter((row) => row.hasReading || row.isHoliday);
    return filled.filter((row) => {
      // Room filter
      if (roomFilter !== 'Semua') {
        const filterClean = roomFilter.toLowerCase().replace('r. server ', '').replace('r. ', '').trim();
        const rClean = row.room.toLowerCase().replace('r. server ', '').replace('r. ', '').trim();
        if (!rClean.includes(filterClean) && !filterClean.includes(rClean)) return false;
      }
      // Month filter
      if (selectedMonth !== 'Semua') {
        const targetIdx = MONTHS.indexOf(selectedMonth);
        const d = row.date || '';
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
        if (!(row.date || '').includes(selectedYear)) return false;
      }
      return true;
    });
  }, [rows, roomFilter, selectedMonth, selectedYear]);

  const pagedRows = useMemo(
    () => historyRows.slice(0, visibleCount),
    [historyRows, visibleCount],
  );

  const lastSyncAt = typeof sync?.lastSyncAt === 'string' ? new Date(sync.lastSyncAt) : null;
  const lastResult = (sync?.lastResult as { rows?: number; rooms?: string[]; partial?: boolean } | null) ?? null;

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleOpenRoomInput = (roomName: string) => {
    setSelectedRoomForInput(roomName);
    setModalVisible(true);
  };

  const handleAddSubmit = async (data: Record<string, string>) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const formattedTemp = data.temperature.includes('°C') ? data.temperature : `${data.temperature}°C`;
    const formattedHumidity = data.humidity ? (data.humidity.includes('%') ? data.humidity : `${data.humidity}%`) : '50%';
    await addServerReading({
      room: data.room || selectedRoomForInput,
      temperature: formattedTemp,
      humidity: formattedHumidity,
      status: data.status || 'Normal',
      paraf: data.paraf || 'Admin',
      date: data.date,
      time: timeStr,
    });
  };

  const handleDeleteAll = () => {
    Alert.alert('Hapus Semua Data', 'Hapus semua riwayat pembacaan suhu server?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus Semua', style: 'destructive', onPress: () => void deleteAllServerReadings() },
    ]);
  };

  const printItems = useMemo(
    () =>
      historyRows.map((r) => ({
        title: `${r.room} · ${r.temperature || r.status}`,
        subtitle: `Paraf: ${r.paraf || 'Admin'} · Kelembapan: ${r.humidity || '—'}`,
        status: r.status || 'Normal',
        rightText: r.temperature || '—',
        date: `${r.date} ${r.time || ''}`,
      })),
    [historyRows],
  );

  const renderItem = useCallback(({ item }: { item: ServerReading }) => {
    const title = item.hasReading
      ? `${item.room} · ${item.temperature}`
      : `${item.room} · ${item.status}`;
    const meta = [
      item.date,
      item.time || null,
      item.humidity ? `Kelembapan ${item.humidity}` : null,
      item.paraf ? `Paraf ${item.paraf}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <ListItem
        title={title}
        subtitle={meta}
        status={item.status || 'Normal'}
        chevron={false}
      />
    );
  }, []);

  const headerComponent = (
    <View style={styles.headerWrap}>
      <View style={styles.titleRow}>
        <TouchableOpacity
          style={styles.actionIconBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/menu'))}
          accessibilityLabel="Kembali"
        >
          <ArrowLeft size={18} color={COLORS.text} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Thermometer size={22} color={COLORS.primary} strokeWidth={2.3} />
        </View>
        <View style={styles.titleTextWrap}>
          <Text style={styles.title} numberOfLines={1}>Suhu Server</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            Monitoring R. Server Lantai 5 & R. 610 Kaca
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
            onPress={() => handleOpenRoomInput('R. Server Lantai 5')}
            activeOpacity={0.8}
          >
            <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.addBtnText}>Input</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.heroGrid}>
        {latestByRoom.map(({ room, reading }) => {
          const abnormal = reading?.status.toLowerCase() === 'abnormal';
          return (
            <TouchableOpacity
              key={room}
              style={styles.roomCardTouch}
              onPress={() => handleOpenRoomInput(room)}
              activeOpacity={0.7}
            >
              <Card style={styles.roomCard} padding={14}>
                <View style={styles.roomTopRow}>
                  <Text style={styles.roomName} numberOfLines={1}>{room}</Text>
                  <View style={[styles.statusBadge, abnormal ? styles.badgeDanger : styles.badgeSuccess]}>
                    {abnormal ? (
                      <AlertTriangle size={12} color="#B91C1C" strokeWidth={2.4} />
                    ) : (
                      <CheckCircle2 size={12} color="#047857" strokeWidth={2.4} />
                    )}
                    <Text style={[styles.statusBadgeText, abnormal ? styles.textDanger : styles.textSuccess]} numberOfLines={1}>
                      {reading?.status || 'NORMAL'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.tempBig}>{reading?.temperature || '—'}</Text>

                <View style={styles.humidityRow}>
                  <Droplets size={14} color={COLORS.info} strokeWidth={2.2} />
                  <Text style={styles.humidityText} numberOfLines={1}>
                    {reading?.humidity ? `Kelembapan ${reading.humidity}` : 'Kelembapan —'}
                  </Text>
                </View>

                <Text style={styles.readingMeta} numberOfLines={1}>
                  {reading
                    ? [reading.date, reading.time].filter(Boolean).join(' · ')
                    : 'Ketuk untuk input'}
                </Text>
              </Card>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Website style dropdown filter card */}
      <Card style={styles.filterCard} padding={14}>
        <Text style={styles.filterCardTitle}>Filter Data Suhu</Text>
        <View style={styles.filterRow}>
          <DropdownFilter label="Bulan" options={MONTHS} selected={selectedMonth} onSelect={setSelectedMonth} />
          <DropdownFilter label="Tahun" options={YEARS} selected={selectedYear} onSelect={setSelectedYear} />
          <DropdownFilter
            label="Ruangan"
            options={ROOM_FILTERS}
            selected={roomFilter}
            onSelect={(val) => {
              setRoomFilter(val);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </View>
      </Card>

      <View style={styles.sectionHeaderWrap}>
        <SectionHeader
          title="Riwayat Pembacaan"
          subtitle={`${historyRows.length} data`}
        />
      </View>
    </View>
  );

  const footerComponent = (
    <View style={styles.footerWrap}>
      {historyRows.length > visibleCount ? (
        <TouchableOpacity
          style={styles.loadMoreBtn}
          onPress={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
          activeOpacity={0.8}
        >
          <Text style={styles.loadMoreText}>
            Tampilkan lebih banyak ({historyRows.length - visibleCount} tersisa)
          </Text>
        </TouchableOpacity>
      ) : null}

      <Card style={styles.syncCard} padding={16}>
        <SectionHeader title="Status Sinkronisasi Server" />
        <ListItem
          title="Sinkron otomatis"
          subtitle="Jadwal penyegaran otomatis dari server"
          status={sync ? (sync.automatic ? 'Aktif' : 'Nonaktif') : '—'}
          chevron={false}
        />
        <ListItem
          title="Interval"
          subtitle="Frekuensi sinkronisasi terjadwal"
          rightText={typeof sync?.intervalMinutes === 'number' ? `${sync.intervalMinutes} menit` : '—'}
          chevron={false}
        />
        <ListItem
          title="Terakhir sinkron"
          subtitle={lastSyncAt ? lastSyncAt.toLocaleString('id-ID') : 'Belum tersedia'}
          chevron={false}
        />
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlatList
        style={styles.container}
        data={pagedRows}
        keyExtractor={(item, index) => `${item.room}-${item.date}-${index}`}
        renderItem={renderItem}
        ListHeaderComponent={headerComponent}
        ListFooterComponent={footerComponent}
        refreshControl={
          <RefreshControl
            refreshing={loading || syncingServer}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            message={
              loading && !normalized
                ? 'Memuat data suhu server…'
                : error ?? 'Tidak ada data pembacaan suhu.'
            }
            loading={loading && !normalized}
          />
        }
        contentContainerStyle={styles.content}
      />

      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddSubmit}
        title={`Input Suhu (${selectedRoomForInput})`}
        subtitle="Pencatatan suhu & kelembapan ruang server harian"
        fields={[
          {
            key: 'room',
            label: 'Ruangan Server',
            type: 'chip',
            chipOptions: ['R. Server Lantai 5', 'R. 610 Kaca'],
            initialValue: selectedRoomForInput,
          },
          { key: 'temperature', label: 'Suhu (°C)', placeholder: 'Contoh: 24.5°C', required: true },
          { key: 'humidity', label: 'Kelembapan (%)', placeholder: 'Contoh: 50%', required: true },
          {
            key: 'status',
            label: 'Status Kondisi',
            type: 'chip',
            chipOptions: ['Normal', 'Abnormal'],
            initialValue: 'Normal',
          },
          { key: 'paraf', label: 'Paraf Petugas', placeholder: 'Nama Admin / Petugas', initialValue: 'Admin' },
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
        ]}
      />

      <PrintPreviewModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        moduleName={`Suhu Ruang Server (${roomFilter})`}
        items={printItems}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  headerWrap: { marginBottom: 4 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleTextWrap: { flex: 1, minWidth: 0 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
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
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  heroGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  roomCardTouch: { flex: 1 },
  roomCard: { backgroundColor: COLORS.surface },
  roomTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  roomName: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, flex: 1 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeSuccess: { backgroundColor: COLORS.successBg },
  badgeDanger: { backgroundColor: COLORS.dangerBg },
  statusBadgeText: { fontSize: 10, fontWeight: '800' },
  textSuccess: { color: '#047857' },
  textDanger: { color: '#B91C1C' },
  tempBig: { fontSize: 26, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5, marginBottom: 4 },
  humidityRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  humidityText: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  readingMeta: { fontSize: 11, color: COLORS.textMuted, fontStyle: 'italic' },
  filterCard: { marginBottom: 14, backgroundColor: COLORS.surface },
  filterCardTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sectionHeaderWrap: { marginBottom: 8 },
  footerWrap: { marginTop: 14, gap: 14 },
  loadMoreBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  loadMoreText: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  syncCard: { backgroundColor: COLORS.surface },
});
