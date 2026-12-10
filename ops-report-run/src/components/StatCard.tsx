import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { COLORS } from '../constants/colors';

type IconProps = React.ComponentProps<typeof import('lucide-react-native').Activity>;

type Props = {
  label: string;
  value: string | number;
  icon: React.ElementType<IconProps>;
  color: string;
  onPress?: () => void;
};

export function StatCard({ label, value, icon: Icon, color, onPress }: Props) {
  const Comp = Icon;
  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderLeftWidth: 4, borderLeftColor: color },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.iconWrap}>
        <Comp size={22} color={color} strokeWidth={2.4} />
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    elevation: 1,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textWrap: { flex: 1 },
  label: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: 2,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
});
