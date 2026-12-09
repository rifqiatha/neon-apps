import { View, Text, ActivityIndicator, StatusBar } from 'react-native';
import React, { useEffect, useCallback } from 'react';
import { Stack, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useSession } from '../store/session';

export default function RootLayout() {
  const router = useRouter();
  const { authenticated, checking, pendingUrl, setPendingUrl, check } =
    useSession();

  // Pulihkan sesi saat aplikasi dibuka.
  useEffect(() => {
    check();
  }, [check]);

  // Tangani deep link dari website (opsreport://sisops-bsi.site/<path>).
  const handleUrl = useCallback(
    ({ url }: { url: string }) => {
      const path = Linking.parse(url).path;
      const destination = path ? `/${path}` : '/(tabs)';
      if (authenticated) {
        router.push(destination);
      } else {
        setPendingUrl(destination);
      }
    },
    [authenticated, router, setPendingUrl]
  );

  useEffect(() => {
    const sub = Linking.addEventListener('url', handleUrl);
    Linking.getInitialURL().then((url) => {
      if (url) handleUrl({ url });
    });
    return () => sub.remove();
  }, [handleUrl]);

  // Setelah login, arahkan ke URL pending (deep link) atau layar utama.
  useEffect(() => {
    if (authenticated && pendingUrl) {
      router.push(pendingUrl);
      setPendingUrl(null);
    }
  }, [authenticated, pendingUrl, router, setPendingUrl]);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0F62FE" />
        <Text style={{ marginTop: 10, color: '#6B7280', fontSize: 14 }}>
          Memeriksa sesi…
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Stack>
        {!authenticated ? (
          <Stack.Screen
            name="login"
            options={{ headerShown: false }}
          />
        ) : (
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />
        )}
      </Stack>
    </>
  );
}
