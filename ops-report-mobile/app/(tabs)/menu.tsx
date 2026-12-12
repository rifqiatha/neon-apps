import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  Clock3,
  CreditCard,
  FileText,
  User,
  Users,
  Volume2,
  Wallet,
  Wifi,
} from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = Math.min(width * 0.85, 340);
const RADIUS = CIRCLE_SIZE * 0.38;

export default function RadialMenuScreen() {
  const router = useRouter();

  // Radial items around the center Clock-In button (Gambar 2 layout)
  const radialItems = [
    { id: 'request', label: 'Request', icon: <FileText size={20} color="#E11D48" />, angle: -90, route: '/pengajuan' },
    { id: 'schedule', label: 'Schedule', icon: <Calendar size={20} color="#7C3AED" />, angle: -45, route: '/(tabs)/laporan' },
    { id: 'status', label: 'My Status', icon: <BookOpen size={20} color="#65A30D" />, angle: 0, route: '/(tabs)/suhu' },
    { id: 'announce', label: 'Announce', icon: <Volume2 size={20} color="#D97706" />, angle: 45, route: '/internet' },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} color="#059669" />, angle: 90, route: '/catatan-keuangan' },
    { id: 'contact', label: 'Contact', icon: <Users size={20} color="#2563EB" />, angle: 135, route: '/reimbursement' },
    { id: 'attendance', label: 'Attendance', icon: <CalendarCheck size={20} color="#DB2777" />, angle: 180, route: '/(tabs)/absensi' },
    { id: 'profile', label: 'Profile', icon: <User size={20} color="#2563EB" />, angle: -135, route: '/(tabs)/pengaturan' },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Menu</Text>

        <View style={styles.radialWrapper}>
          <View style={styles.radialCircle}>
            {/* Center Clock-In Button */}
            <TouchableOpacity
              style={styles.centerBtn}
              onPress={() => router.push('/(tabs)/absensi')}
              activeOpacity={0.85}
            >
              <View style={styles.centerInner}>
                <Clock3 size={28} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.centerText}>Clock-In</Text>
              </View>
            </TouchableOpacity>

            {/* Radial Items */}
            {radialItems.map((item) => {
              const rad = (item.angle * Math.PI) / 180;
              const x = RADIUS * Math.cos(rad);
              const y = RADIUS * Math.sin(rad);

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.radialItem,
                    {
                      transform: [{ translateX: x }, { translateY: y }],
                    },
                  ]}
                  onPress={() => router.push(item.route as any)}
                  activeOpacity={0.8}
                >
                  <View style={styles.itemIconBox}>{item.icon}</View>
                  <Text style={styles.itemLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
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
    zIndex: 10,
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
  },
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
