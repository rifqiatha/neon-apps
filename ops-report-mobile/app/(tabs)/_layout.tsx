import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Tabs } from 'expo-router';
import { useAppStore } from '../../store/state';
import { useSession } from '../../store/session';

export default function TabsLayout() {
  const authenticated = useSession((state) => state.authenticated);
  const load = useAppStore((state) => state.load);

  useEffect(() => {
    if (!authenticated) return;
    void load(true);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void load(true);
    });
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') void load(true);
    }, 60_000);
    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, [authenticated, load]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' }, // Tab bar dihapus 100% sesuai permintaan user
      }}
    >
      <Tabs.Screen name="menu" options={{ title: 'Menu' }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="absensi" options={{ href: null }} />
      <Tabs.Screen name="laporan" options={{ href: null }} />
      <Tabs.Screen name="suhu" options={{ href: null }} />
      <Tabs.Screen name="pengaturan" options={{ href: null }} />
    </Tabs>
  );
}
