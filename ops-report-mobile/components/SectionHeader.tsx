import { Text, View, StyleSheet, type TextStyle } from 'react-native';
import React from 'react';
import { COLORS } from '../constants/colors';

type Props = {
  title: string;
  subtitle?: string;
  titleStyle?: TextStyle;
};

export function SectionHeader({ title, subtitle, titleStyle }: Props) {
  return (
    <View style={styles.row}>
      <Text style={[styles.title, titleStyle]}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginLeft: 8,
  },
});
