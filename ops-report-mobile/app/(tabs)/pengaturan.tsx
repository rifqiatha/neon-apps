import {
  View, Text, FlatList, RefreshControl, Alert, StyleSheet,
} from 'react-native';
import React, { useCallback } from 'react';
import { useAppState } from '../../hooks/useAppState';
import { useSession } from '../../store/session';
import { ListItem, Card } from '../../components';
import { Settings, LogOut, Share2, Info, RefreshCw } from 'lucide-react-native';
import * as Linking from 'expo-linking';
import { COLORS } from '../../constants/colors';

export default function PengaturanScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const { logout, user } = useSession();

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const handleLogout = () => {
    Alert.alert(
      'Keluar',
      'Anda yakin ingin keluar dari aplikasi?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: async () => {
          await logout();
        } },
      ]
    );
  };

  const rows = [
    { title: 'Sinkronkan Data Sekarang', subtitle: 'Muat ulang dari sisops-bsi.site', icon: RefreshCw, onPress: onRefresh, syncing: loading },
    { title: 'Buka di Browser', subtitle: 'Kunjungi situs web OPS Report', icon: Share2, onPress: () => Linking.openURL('https://sisops-bsi.site/') },
    { title: 'Informasi Aplikasi', subtitle: 'OPS Report Mobile v1.0.0 · Bangun Tjipta', icon: Info, onPress: () => Alert.alert('Tentang', 'OPS Report Mobile\nSuper App terhubung ke https://sisops-bsi.site\n\nVersi: 1.0.0') },
    { title: 'Keluar', subtitle: 'Akhirkan sesi admin', icon: LogOut, onPress: handleLogout, danger: true },
  ];

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />
      <View style={styles.header}>
        <Text style={styles.title}>Pengaturan</Text>
        <Text style={styles.subtitle}>
          Konfigurasi dan akun — {user?.email || 'admin@sisops-bsi.site'}
        </Text>
      </View>

      <Card style={styles.infoCard}>
        <ListItem title="API Server" rightText="sisops-bsi.site" subtitle="Endpoint operasional" />
        <ListItem title="Build" rightText="2026.12.05-r51" subtitle="Versi aplikasi mobile" />
        <ListItem title="Terakhir sinkron" rightText={normalized?.raw?.updatedAt ? new Date(normalized.raw.updatedAt).toLocaleString('id-ID') : '—'} subtitle="Data operasional" />
      </Card>

      <SectionHeaderImpl title="Menu Pengaturan" />
      <FlatList
        data={rows}
        keyExtractor={(item) => item.title}
        renderItem={({ item }) => (
          <ListItem
            title={item.title}
            subtitle={item.subtitle}
            onPress={item.onPress}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
        extraData={loading}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}
      <View style={styles.spacer} />
    </View>
  );
}

function SectionHeaderImpl({ title }: { title: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  infoCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginHorizontal: 16, marginBottom: 16, elevation: 1, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  section: { paddingHorizontal: 16, marginTop: 8, marginBottom: 6 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMuted },
  errorText: { fontSize: 13, color: COLORS.danger, marginHorizontal: 16, marginBottom: 8 },
  spacer: { height: 20 },
});
