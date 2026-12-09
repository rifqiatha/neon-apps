import { Tabs } from 'expo-router';
import {
  Clock,
  CreditCard,
  FileText,
  Inbox,
  Settings,
  Tablet,
  Thermometer,
} from 'lucide-react-native';

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ringkasan',
          tabBarIcon: ({ color }: any) => (
            <TabletIcon color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="absensi"
        options={{
          title: 'Absensi',
          tabBarIcon: ({ color }: any) => (
            <ClockIcon color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="laporan"
        options={{
          title: 'Laporan',
          tabBarIcon: ({ color }: any) => (
            <FileTextIcon color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="suhu"
        options={{
          title: 'Suhu',
          tabBarIcon: ({ color }: any) => (
            <ThermometerIcon color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reimbursement"
        options={{
          title: 'Reimbursement',
          tabBarIcon: ({ color }: any) => (
            <CreditCardIcon color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="pengajuan"
        options={{
          title: 'Pengajuan',
          tabBarIcon: ({ color }: any) => (
            <InboxIcon color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="pengaturan"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ color }: any) => (
            <SettingsIcon color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

function TabletIcon({ color }: any) {
  return <Tablet size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}
function ClockIcon({ color }: any) {
  return <Clock size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}
function FileTextIcon({ color }: any) {
  return <FileText size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}
function ThermometerIcon({ color }: any) {
  return <Thermometer size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}
function CreditCardIcon({ color }: any) {
  return <CreditCard size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}
function InboxIcon({ color }: any) {
  return <Inbox size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}
function SettingsIcon({ color }: any) {
  return <Settings size={24} color={color || '#6B7280'} strokeWidth={2.4} />;
}

