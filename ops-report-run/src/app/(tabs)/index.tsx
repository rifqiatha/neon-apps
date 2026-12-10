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
import { COLORS } from '../../constants/colors';

export default function IndexScreen() {
  const { normalized, loading, error, refresh } = useAppState();
  const router = useRouter();

  const onRefresh = useCallback(() => refresh(), [refresh]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => (
      <ListItem
        title={item.title || item.judul || 'Item'}
        subtitle={item.tanggal || item.date || '—'}
        onPress={() => {}}
      />
    ),
    []
  );

  return (
    <View style={styles.container}>
      <RefreshControl refreshing={loading} onRefresh={onRefresh} />

      <View style={styles.header}>
        <Text style={styles.title}>Ringkasan</Text>
        <Text style={styles.subtitle}>
          {normalized?.initialized
            ? 'Data tersinkron dari sisops-bsi.site'
            : 'Menunggu sinkronisasi data'}
        </Text>
      </View>

      {loading ? (
        <EmptyState message="Memuat data…" loading />
      ) : (
        <FlatList
          data={[]}
          keyExtractor={(_, i) => String(i)}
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
  header: {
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