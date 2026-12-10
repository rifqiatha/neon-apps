import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, CheckCircle2, Droplets, Plus, Thermometer } from 'lucide-react-native';
import { Card, EmptyState, FilterChips, FormModal, ListItem, SectionHeader, SyncButton } from '../../components';
import { COLORS } from '../../constants/colors';
import { useAppState } from '../../hooks/useAppState';
import { useAppStore } from '../../store/state';
import type { ServerReading } from '../../services/api';

const ROOMS = ['R. Server Lantai 5', 'R. 610 Kaca'];
const ROOM_FILTERS = ['Semua', 'R. Server Lantai 5', 'R. 610 Kaca'];
const PAGE_SIZE = 40;

export default function SuhuScreen() {
  const { normalized, loading, syncingServer, error, syncNotice, refresh, syncSheets } = useAppState();
  const addServerReading = useAppStore((state) => state.addServerReading);
  const [roomFilter, setRoomFilter] = useState('Semua');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [modalVisible, setModalVisible] = useState(false);

  const sync = normalized?.temperatureSync as Record<string, unknown> | null;
  const rows = useMemo(() => normalized?.server ?? [], [normalized?.server]);

  const latestByRoom = useMemo(
    () =>
      ROOMS.map((room) => ({
        room,
        reading: rows.find((r) => r.room.toLowerCase().includes(room.toLowerCase().replace('r. server ', '')) && r.hasReading) ?? null,
      })),
    [rows],
  );

  const historyRows = useMemo(() => {
    const filled = rows.filter((row) => row.hasReading || row.isHoliday);
    if (roomFilter === 'Semua') return filled;
    const cleanFilter = roomFilter.toLowerCase().replace('r. server ', '');
    return filled.filter((row) => row.room.toLowerCase().includes(cleanFilter));
  }, [rows, roomFilter]);

  const pagedRows = useMemo(
    () => historyRows.slice(0, visibleCount),
    [historyRows, visibleCount],
  );

  const lastSyncAt = typeof sync?.lastSyncAt === 'string' ? new Date(sync.lastSyncAt) : null;
  const lastResult = (sync?.lastResult as { rows?: number; rooms?: string[]; partial?: boolean } | null) ?? null;

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleAddSubmit = async (data: Record<string, string>) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const formattedTemp = data.temperature.includes('°C') ? data.temperature : `${data.temperature}°C`;
    const formattedHumidity = data.humidity ? (data.humidity.includes('%') ? data.humidity : `${data.humidity}%`) : '50%';
    await addServerReading({
      room: data.room || 'R. Server Lantai 5',
      temperature: formattedTemp,
      humidity: formattedHumidity,
      status: data.status || 'Normal',
      paraf: data.paraf || 'Admin',
      date: data.date,
      time: timeStr,
    });
  };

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
        <View style={styles.headerIcon}>
          <Thermometer size={22} color={COLORS.primary} strokeWidth={2.3} />
        </View>
        <View style={styles.titleTextWrap}>
          <Text style={styles.title} numberOfLines={1}>Suhu Server</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            Monitoring R. Server Lantai 5 & R. 610 Kaca
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <Plus size={18} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.addBtnText}>Input</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.heroGrid}>
        {latestByRoom.map(({ room, reading }) => {
          const abnormal = reading?.status.toLowerCase() === 'abnormal';
          return (
            <Card key={room} style={styles.roomCard} padding={14}>
              <View style={styles.roomTopRow}>
                <Text style={styles.roomName} numberOfLines={1}>{room}</Text>
                <View style={[styles.statusBadge, abnormal ? styles.badgeDanger : styles.badgeSuccess]}>
                  {abnormal ? (
                    <AlertTriangle size={12} color="#B91C1C" strokeWidth={2.4} />
                  ) : (
                    <CheckCircle2 size={12} color="#047857" strokeWidth={2.4} />
                  )}
                  <Text style={[styles.statusBadgeText, abnormal ? styles.textDanger : styles.textSuccess]} numberOfLines={1}>
                    {reading?.status || '—'}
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
                  : 'Belum ada pembacaan'}
              </Text>
            </Card>
          );
        })}
      </View>

      <View style={styles.filterSection}>
        <SectionHeader
          title="Riwayat Pembacaan"
          subtitle={`${historyRows.length} data`}
        />
        <FilterChips
          options={ROOM_FILTERS}
          selected={roomFilter}
          onSelect={(val) => {
            setRoomFilter(val);
            setVisibleCount(PAGE_SIZE);
          }}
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
        {lastResult ? (
          <ListItem
            title="Hasil terakhir"
            subtitle={`Ruangan: ${(lastResult.rooms ?? []).join(', ') || '—'}`}
            rightText={`${lastResult.rows ?? 0} baris`}
            status={lastResult.partial ? 'Parsial' : 'Selesai'}
            chevron={false}
          />
        ) : null}

        {typeof sync?.lastError === 'string' && sync.lastError.length > 0 ? (
          <View style={styles.warningBox}>
            <AlertTriangle size={16} color="#B45309" strokeWidth={2.2} />
            <Text style={styles.warningText}>{sync.lastError}</Text>
          </View>
        ) : null}

        {syncNotice ? (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>{syncNotice}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.actionStack}>
          <SyncButton
            onPress={onRefresh}
            syncing={loading}
            label="Muat ulang data suhu"
          />
          <SyncButton
            onPress={() => void syncSheets()}
            syncing={syncingServer}
            label="Tarik ulang Google Sheet di server"
            variant="secondary"
          />
        </View>
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlatList
        style={styles.list}
        data={pagedRows}
        keyExtractor={(item, idx) => `${item.date}-${item.room}-${item.time}-${idx}`}
        renderItem={renderItem}
        ListHeaderComponent={headerComponent}
        ListFooterComponent={footerComponent}
        ListEmptyComponent={
          <EmptyState
            message={loading && !normalized ? 'Memuat data suhu server…' : 'Belum ada riwayat pembacaan suhu.'}
            loading={loading && !normalized}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={styles.content}
      />

      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddSubmit}
        title="Input Pembacaan Suhu Server"
        subtitle="Formulir pencatatan suhu & kelembapan ruang server"
        fields={[
          {
            key: 'room',
            label: 'Pilih Ruangan',
            type: 'chip',
            chipOptions: ['R. Server Lantai 5', 'R. 610 Kaca'],
            initialValue: 'R. Server Lantai 5',
          },
          { key: 'temperature', label: 'Nilai Suhu (°C)', placeholder: 'Contoh: 22.5', keyboardType: 'numeric', required: true },
          { key: 'humidity', label: 'Kelembapan (%)', placeholder: 'Contoh: 55%', keyboardType: 'numeric' },
          {
            key: 'status',
            label: 'Status Pembacaan',
            type: 'chip',
            chipOptions: ['Normal', 'Abnormal'],
            initialValue: 'Normal',
          },
          { key: 'paraf', label: 'Paraf / Petugas', placeholder: 'Nama/Paraf pencatat', initialValue: 'Admin' },
          { key: 'date', label: 'Tanggal', placeholder: 'DD/MM/YYYY', initialValue: new Date().toLocaleDateString('id-ID') },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  list: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  headerWrap: { marginBottom: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleTextWrap: { flex: 1, minWidth: 0 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    flexShrink: 0,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  heroGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  roomCard: { flex: 1, minWidth: 0 },
  roomTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 4,
  },
  roomName: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, flex: 1, minWidth: 0 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
    flexShrink: 0,
  },
  badgeSuccess: { backgroundColor: COLORS.successBg },
  badgeDanger: { backgroundColor: COLORS.dangerBg },
  statusBadgeText: { fontSize: 9.5, fontWeight: '800', textTransform: 'uppercase' },
  textSuccess: { color: '#047857' },
  textDanger: { color: '#B91C1C' },
  tempBig: { fontSize: 24, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  humidityRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  humidityText: { fontSize: 11.5, color: COLORS.textSecondary, fontWeight: '600', flex: 1 },
  readingMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  filterSection: { gap: 8, marginBottom: 4 },
  footerWrap: { marginTop: 6, gap: 12 },
  loadMoreBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  loadMoreText: { fontSize: 13.5, fontWeight: '700', color: COLORS.primary },
  syncCard: { marginTop: 4 },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.warningBg,
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  warningText: { flex: 1, fontSize: 12.5, color: '#92400E', lineHeight: 18 },
  noticeBox: {
    backgroundColor: COLORS.infoBg,
    borderWidth: 1,
    borderColor: COLORS.infoBorder,
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  noticeText: { fontSize: 12.5, color: '#1E40AF', fontWeight: '600' },
  errorBox: {
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  errorText: { fontSize: 12.5, color: COLORS.danger, fontWeight: '600' },
  actionStack: { gap: 10, marginTop: 14 },
})
