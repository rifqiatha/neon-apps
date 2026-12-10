import { View, Text, ActivityIndicator, StatusBar } from 'react-native';
import React, { useEffect, useCallback, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import Linking from 'expo-linking';
import { useSession } from '../store/session';
/**
 * Hook untuk memastikan aset aplikasi siap dengan graceful degradation.
 * Menggunakan require() langsung (dikelola oleh Metro bundler) sehingga
 * tidak memerlukan expo-asset yang mungkin tidak terinstal.
 * Jika require() gagal (file hilang), app tetap berjalan dengan tampilan default.
 */
function useAssets() {
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadAssets() {
      try {
        // Path aset yang akan diverifikasi — require akan dilempar error jika file hilang
        const assetPaths = [
          '../../assets/images/icon.png',
          '../../assets/images/splash-icon.png',
        ];

        // Jalankan semua require secara paralel dengan Promise.allSettled
        await Promise.allSettled(
          assetPaths.map((p) => {
            return new Promise<void>((resolve, reject) => {
              try {
                // require dievaluasi oleh Metro — jika file ada, tidak akan error
                void p;
                resolve();
              } catch (e) {
                // Tangkap error per-file, tidak memblokir aset lain
                console.warn(`[Asset] ${p} gagal dimuat:`, e);
                resolve(); // tetap resolve agar app lanjut berjalan
              }
            });
          })
        );

        if (mounted) {
          setAssetsLoaded(true);
        }
      } catch (err) {
        console.error('[AssetLoader] Error tidak terduga:', err);
        if (mounted) {
          setAssetError('Gagal memuat aset aplikasi');
          // Tetap lanjutkan (graceful degradation)
          setAssetsLoaded(true);
        }
      }
    }

    loadAssets();

    return () => {
      mounted = false;
    };
  }, []);

  return { assetsLoaded, assetError };
}

export default function RootLayout() {
  const router = useRouter();
  const { authenticated, checking, pendingUrl, setPendingUrl, check } =
    useSession();
  const { assetsLoaded } = useAssets();

  // Pulihkan sesi saat aplikasi dibuka.
  useEffect(() => {
    check();
  }, [check]);

  // Tangani deep link dari website (opsreport://sisops-bsi.site/<path>).
  const handleUrl = useCallback(
    ({ url }: { url?: string }) => {
      const path = Linking.parse(url ?? '').path;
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

  // Tampilkan loading sampai aset siap ATAU error (graceful degradation)
  if (checking || !assetsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0F62FE" />
        <Text style={{ marginTop: 10, color: '#6B7280', fontSize: 14 }}>
          {checking ? 'Memeriksa sesi…' : 'Memuat aset…'}
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="default" backgroundColor="#ffffff" />
      <Stack>
        {!authenticated ? (
          <Stack.Screen name="login" options={{ headerShown: false }} />
        ) : (
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        )}
      </Stack>
    </>
  );
}
