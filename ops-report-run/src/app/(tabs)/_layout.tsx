import { Tabs } from 'expo-router';
import {
  Tablet,
  Clock,
  FileText,
  Thermometer,
  CreditCard,
  Inbox,
  Settings,
} from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          elevation: 8,
          shadowColor: COLORS.shadow,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: COLORS.header,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: '800',
          color: COLORS.text,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ringkasan',
          tabBarIcon: ({ focused, color }) => (
            <Tablet size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="absensi"
        options={{
          title: 'Absensi',
          tabBarIcon: ({ focused, color }) => (
            <Clock size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="laporan"
        options={{
          title: 'Laporan',
          tabBarIcon: ({ focused, color }) => (
            <FileText size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="suhu"
        options={{
          title: 'Suhu',
          tabBarIcon: ({ focused, color }) => (
            <Thermometer size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="reimbursement"
        options={{
          title: 'Reimbursement',
          tabBarIcon: ({ focused, color }) => (
            <CreditCard size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="pengajuan"
        options={{
          title: 'Pengajuan',
          tabBarIcon: ({ focused, color }) => (
            <Inbox size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
      <Tabs.Screen
        name="pengaturan"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ focused, color }) => (
            <Settings size={24} color={focused ? COLORS.primary : color} strokeWidth={2.4} />
          ),
        }}
      />
    </Tabs>
  );
}
