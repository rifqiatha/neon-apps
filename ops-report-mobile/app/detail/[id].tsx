import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
} from 'react-native';
import React from 'react';
import { useAppState } from '../../hooks/useAppState';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ListItem, Card, SectionHeader, EmptyState } from '../../components';
import { ArrowLeft, ClipboardList, Clock } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function DetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { normalized } = useAppState();
  const attendance = normalized?.attendance || [];
  const work = normalized?.work || [];

  const row = Number(id);
  const isAbsensi = row >= 0 && row < attendance.length;
  const isLaporan = row >= 0 && row < work.length;

  const handleBack = () => router.back();

  if (isAbsensi) {
    const a = attendance[row];
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.back} onPress={handleBack} activeOpacity={0.85}>
            <ArrowLeft size={20} color={COLORS.primary} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.title}>Detail Absensi</Text>
        </View>
        <Card style={styles.card}>
          <ListItem title="Nama" subtitle={a.name} />
          <ListItem title="Tanggal" subtitle={a.date} />
          <ListItem title="Masuk" subtitle={a.timeIn || '—'} rightText={a.timeOut || '—'} />
          <ListItem title="Status" subtitle="Absensi harian" status={a.status} />
        </Card>
        <View style={styles.spacer} />
      </View>
    );
  }

  if (isLaporan) {
    const w = work[row];
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.back} onPress={handleBack} activeOpacity={0.85}>
            <ArrowLeft size={20} color={COLORS.primary} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.title}>Detail Laporan</Text>
        </View>
        <Card style={styles.card}>
          <ListItem title="Judul" subtitle={w.title} />
          <ListItem title="Kategori" subtitle={w.category} />
          <ListItem title="Tanggal" subtitle={w.date} />
          <ListItem title="Permasalahan" subtitle={w.problem || '—'} />
          <ListItem title="Solusi" subtitle={w.solution || '—'} />
          <ListItem title="Status" subtitle="Laporan pekerjaan" status="Selesai" />
        </Card>
        <View style={styles.spacer} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.back} onPress={handleBack} activeOpacity={0.85}>
          <ArrowLeft size={20} color={COLORS.primary} strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.title}>Detail</Text>
      </View>
      <EmptyState message="Data tidak ditemukan." />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14 },
  back: { padding: 6 },
  title: { flex: 1, fontSize: 20, fontWeight: '800', color: COLORS.text },
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginHorizontal: 16, marginBottom: 12, elevation: 1, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  spacer: { height: 20 },
});
