import {
  Animated,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useRef } from 'react';
import { Stack, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ShieldCheck } from 'lucide-react-native';
import { NeonLogo } from '../components/NeonLogo';
import { FloatingAiButton } from '../components/FloatingAiButton';
import { useSession } from '../store/session';
import { COLORS } from '../constants/colors';

function AnimatedSplashScreen() {
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const pulseAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const loopAnim = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.06,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.92,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.6,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    loopAnim.start();
    return () => loopAnim.stop();
  }, [scaleAnim, pulseAnim]);

  return (
    <SafeAreaProvider>
      <RNStatusBar barStyle="light-content" />
      <View style={styles.splashScreen}>
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.logoGlow} />
          <NeonLogo size={92} animated />
        </Animated.View>

        <Text style={styles.appName}>OPS Report</Text>
        <Text style={styles.appTagline}>Sistem Informasi Operasional Terpadu</Text>

        <Animated.View style={[styles.loadingBadge, { opacity: pulseAnim }]}>
          <ShieldCheck size={14} color="#34D399" strokeWidth={2.2} />
          <Text style={styles.loadingBadgeText}>Memuat aplikasi…</Text>
        </Animated.View>
      </View>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const authenticated = useSession((state) => state.authenticated);
  const checking = useSession((state) => state.checking);
  const pendingUrl = useSession((state) => state.pendingUrl);
  const setPendingUrl = useSession((state) => state.setPendingUrl);
  const check = useSession((state) => state.check);

  useEffect(() => {
    void check();
  }, [check]);

  const handleUrl = useCallback(
    ({ url }: { url: string }) => {
      const parsed = Linking.parse(url);
      const path = parsed.path?.replace(/^\/+/, '') ?? '';
      const destination = path ? `/${path}` : '/menu';

      if (authenticated) router.push(destination as any);
      else setPendingUrl(destination);
    },
    [authenticated, router, setPendingUrl],
  );

  useEffect(() => {
    const subscription = Linking.addEventListener('url', handleUrl);
    void Linking.getInitialURL().then((url) => {
      if (url) handleUrl({ url });
    });
    return () => subscription.remove();
  }, [handleUrl]);

  useEffect(() => {
    if (!checking) {
      if (!authenticated) {
        router.replace('/login');
      } else if (pendingUrl) {
        router.replace(pendingUrl as any);
        setPendingUrl(null);
      }
    }
  }, [authenticated, checking, pendingUrl, router, setPendingUrl]);

  if (checking) {
    return <AnimatedSplashScreen />;
  }

  return (
    <SafeAreaProvider>
      <RNStatusBar barStyle="dark-content" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="catatan-keuangan" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="reimbursement" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="pengajuan" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="internet" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="absensi" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="laporan" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="suhu" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="pengaturan" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="detail/[id]" options={{ animation: 'slide_from_right' }} />
      </Stack>
      <FloatingAiButton />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashScreen: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoGlow: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  appName: {
    fontSize: 27,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  appTagline: {
    fontSize: 13,
    color: '#93C5FD',
    marginTop: 4,
    fontWeight: '600',
  },
  loadingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 36,
  },
  loadingBadgeText: {
    color: '#EFF6FF',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
