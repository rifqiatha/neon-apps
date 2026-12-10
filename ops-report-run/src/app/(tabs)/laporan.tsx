import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAppState } from '../../hooks/useAppState';
import { EmptyState, ListItem, SyncButton } from '../../components';
import { ClipboardList } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function LaporanScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const router = useRouter();
  const work = normalized?.work || [];

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const renderItem = useCallback(
    ({ item, index }: { item: { date: string; category: string; title: string; problem: string; solution: string }; index: number }) => (
      <ListItem
        title={item.title}
        subtitle={`${item.date} · ${item.category}`}
        status="Selesai"
        onPress={() => router.push(`/detail/${index}`)}
      />
    ),
    []
  );

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />

      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Laporan Pekerjaan</Text>
          <Text style={styles.subtitle}>
            {work.length} laporan mencatat dari server
          </Text>
        </View>
        <ClipboardList size={26} color={COLORS.primary} strokeWidth={2.2} />
      </View>

      {loading ? (
        <EmptyState message="Memuat laporan…" loading />
      ) : work.length === 0 ? (
        <EmptyState message="Belum ada laporan pekerjaan." />
      ) : (
        <FlatList
          data={work}
          keyExtractor={(item, i) => `${item.date}-${item.title}-${i}`}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
        />
      )}

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <SyncButton onPress={onRefresh} syncing={loading} />
      <View style={styles.bottomSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 10,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.danger,
  },
  bottomSpacer: { height: 20 },
});
