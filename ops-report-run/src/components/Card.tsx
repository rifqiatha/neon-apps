import { View, StyleSheet, type ViewProps } from 'react-native';
import React from 'react';
import { COLORS } from '../constants/colors';

type Props = ViewProps & {
  children: React.ReactNode;
  padding?: number;
  elevation?: number;
};

export function Card({
  children,
  style,
  padding = 16,
  elevation = 1,
  ...rest
}: Props) {
  return (
    <View
      style={[
        styles.container(elevation),
        { padding },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = {
  container: (elevation: number) => ({
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    elevation,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: elevation },
    shadowOpacity: 0.06,
    shadowRadius: elevation * 2,
  }),
};
