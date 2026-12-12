import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CalendarCheck,
  ClipboardList,
  Clock3,
  CreditCard,
  FileText,
  Settings,
  Thermometer,
  Wallet,
  Wifi,
} from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = Math.min(width * 0.88, 350);
const TARGET_RADIUS = CIRCLE_SIZE * 0.38;

export default function RadialMenuScreen() {
  const router = useRouter();

  // Buka-tutup toggle animation state (Default: Expanded / Buka)
  const [isOpen, setIsOpen] = useState(true);
  const animValue = useRef(new Animated.Value(1)).current;

  const toggleMenu = () => {
    const toValue = isOpen ? 0 : 1;
    setIsOpen(!isOpen);
    Animated.spring(animValue, {
      toValue,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  // 8 Modul Operasional Presisi sisops-bsi.site dengan Nama Sederhana
  const menuItems = [
    { id: 'absensi', label: 'Absensi', icon: <CalendarCheck size={20} color="#E11D48" />, angle: -90, route: '/(tabs)/absensi' },
    { id: 'laporan', label: 'Laporan', icon: <ClipboardList size={20} color="#7C3AED" />, angle: -45, route: '/(tabs)/laporan' },
    { id: 'suhu', label: 'Suhu Server', icon: <Thermometer size={20} color="#0284C7" />, angle: 0, route: '/(tabs)/suhu' },
    { id: 'reimburse', label: 'Reimburse', icon: <CreditCard size={20} color="#8B5CF6" />, angle: 45, route: '/reimbursement' },
    { id: 'pengajuan', label: 'Pengajuan', icon: <FileText size={20} color="#D97706" />, angle: 90, route: '/pengajuan' },
    { id: 'keuangan', label: 'Keuangan', icon: <Wallet size={20} color="#059669" />, angle: 135, route: '/catatan-keuangan' },
    { id: 'internet', label: 'Cek Internet', icon: <Wifi size={20} color="#DB2777" />, angle: 180, route: '/internet' },
    { id: 'pengaturan', label: 'Pengaturan', icon: <Settings size={20} color="#475569" />, angle: -135, route: '/(tabs)/pengaturan' },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Menu</Text>

        <View style={styles.radialWrapper}>
          <View style={styles.radialCircle}>
            {/* Center Presensi / Clock-In Button (Animasi Buka-Tutup) */}
            <TouchableOpacity
              style={styles.centerBtn}
              onPress={toggleMenu}
              activeOpacity={0.85}
              accessibilityLabel="Buka atau Tutup Menu Terpusat"
            >
              <Animated.View
                style={[
                  styles.centerInner,
                  {
                    transform: [
                      {
                        rotate: animValue.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Clock3 size={28} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.centerText}>{isOpen ? 'Clock-In' : 'Buka'}</Text>
              </Animated.View>
            </TouchableOpacity>

            {/* Radial Submenu Items dengan Animasi Mekar / Collapse */}
            {menuItems.map((item) => {
              const rad = (item.angle * Math.PI) / 180;
              const targetX = TARGET_RADIUS * Math.cos(rad);
              const targetY = TARGET_RADIUS * Math.sin(rad);

              const translateX = animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, targetX],
              });

              const translateY = animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, targetY],
              });

              const scale = animValue.interpolate({
                inputRange: [0, 0.2, 1],
                outputRange: [0, 0.3, 1],
              });

              const opacity = animValue.interpolate({
                inputRange: [0, 0.4, 1],
                outputRange: [0, 0.5, 1],
              });

              return (
                <Animated.View
                  key={item.id}
                  style={[
                    styles.radialItem,
                    {
                      opacity,
                      transform: [{ translateX }, { translateY }, { scale }],
                    },
                  ]}
                >
                  <TouchableOpacity
                    style={styles.touchableItem}
                    onPress={() => router.push(item.route as any)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.itemIconBox}>{item.icon}</View>
                    <Text style={styles.itemLabel} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </View>

        <View style={styles.bgDecoration} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.8,
  },
  radialWrapper: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radialCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerBtn: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: '#FFEDD5',
    elevation: 8,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    zIndex: 20,
  },
  centerInner: { alignItems: 'center', justifyContent: 'center' },
  centerText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  radialItem: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: 76,
    zIndex: 10,
  },
  touchableItem: { alignItems: 'center', justifyContent: 'center', width: 76 },
  itemIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    marginBottom: 4,
  },
  itemLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
  },
  bgDecoration: {
    width: '100%',
    height: 120,
    backgroundColor: '#DC2626',
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
    opacity: 0.9,
  },
});
