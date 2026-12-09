import {
  View, Text, FlatList, RefreshControl, StyleSheet, TouchableOpacity,
} from 'react-native';
import React, { useCallback } from 'react';
import { useAppState } from '../../hooks/useAppState';
import { Card, SectionHeader, ListItem, EmptyState, SyncButton } from '../../components';
import { Thermometer } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

type TempRow = {
  room: string;
  temperature: string | number;
  status: string;
  updatedAt: string | null;
};

export default function SuhuScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const ts = (normalized?.raw as { temperatureSync?: Record<string, any> } | null)
    ?.temperatureSync ?? {};

  // Coba ambil pembacaan suhu dari bentuk data yang mungkin ada.
  const readings: TempRow[] = React.useMemo(() => {
    const out: TempRow[] = [];
    const temp: any = normalized?.temperature || {};
    const rooms = temp.rooms || ['Lantai 5', 'R.610 Kaca'];
    rooms.forEach((room: string) => {
      const key = `${room.replace(' ', '-')}-reading`;
      const val = temp[key] ?? temp[room] ?? null;
      out.push({
        room,
        temperature: val && val.temperature !== undefined ? val.temperature : '&ndash;',
        status: val && val.status ? val.status : 'Belum ada data',
        updatedAt: val && val.updatedAt ? val.updatedAt : null,
      });
    });
    return out;
  }, [normalized]);

  const onRefresh = useCallback(() => refresh(), [refresh]);

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Thermometer size={26} color={COLORS.primary} strokeWidth={2.2} />
        </View>
        <View>
          <Text style={styles.title}>Suhu Server</Text>
          <Text style={styles.subtitle}>
            Pengecekan suhu ruang server — Lantai 5 & R.610 Kaca
          </Text>
        </View>
      </View>

      <Card style={styles.listCard}>
        {readings.length === 0 ? (
          <EmptyState message="Belum ada data suhu server." />
        ) : (
          <FlatList
            data={readings}
            keyExtractor={(item) => item.room}
            renderItem={({ item }) => (
              <ListItem
                title={`Suhu ${item.room}`}
                subtitle={
                  item.status === 'Belum ada data'
                    ? 'Belum ada pembacaan'
                    : `Terakhir diperiksa ${item.updatedAt || '—'}`
                }
                status={
                  item.status === 'Normal'
                    ? 'Normal'
                    : item.status === 'Abnormal'
                    ? 'Abnormal'
                    : 'Tidak diketahui'
                }
              />
            )}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
          />
        )}
      </Card>

      <Card style={styles.infoCard}>
        <SectionHeader title="Status Sinkronisasi Suhu" />
        <ListItem
          title="Sinkron otomatis"
          subtitle={ts.automatic ? 'Aktif' : 'Nonaktif'}
          status={ts.automatic ? 'Aktif' : 'Mati'}
        />
        <ListItem
          title="Interval"
          subtitle={`${ts.intervalMinutes ?? 15} menit`}
        />
        <ListItem
          title="Terakhir sinkron"
          subtitle={ts.lastSyncAt ? new Date(ts.lastSyncAt).toLocaleString('id-ID') : '—'}
        />
        {ts.lastError && (
          <ListItem
            title="Terjadi kesalahan"
            subtitle={ts.lastError}
            status="Gagal"
          />
        )}
      </Card>

      <SyncButton onPress={onRefresh} syncing={loading} />
      {error && <Text style={styles.errorText}>{error}</Text>}
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#BFDBFE' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 3 },
  listCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginHorizontal: 16, marginBottom: 12, elevation: 1, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  infoCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginHorizontal: 16, marginBottom: 16, elevation: 1, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  errorText: { fontSize: 13, color: COLORS.danger, marginHorizontal: 16, marginBottom: 8 },
  spacer: { height: 20 },
});
