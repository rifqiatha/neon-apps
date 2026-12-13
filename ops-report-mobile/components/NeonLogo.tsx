import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface NeonLogoProps {
  size?: number;
  animated?: boolean;
}

const AnimatedG = Animated.createAnimatedComponent(G);

export function NeonLogo({ size = 88, animated = true }: NeonLogoProps) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    if (!animated) return;

    const rotateLoop = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 4500,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.92,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    rotateLoop.start();
    pulseLoop.start();

    return () => {
      rotateLoop.stop();
      pulseLoop.stop();
    };
  }, [animated, rotateAnim, pulseAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale: animated ? pulseAnim : 1 }] }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Defs>
          <LinearGradient id="neonGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0.0" stopColor="#00f0ff" />
            <Stop offset="1.0" stopColor="#0077ff" />
          </LinearGradient>
        </Defs>
        <Rect width="200" height="200" rx="44" fill="#07070d" />
        <Rect
          x="3"
          y="3"
          width="194"
          height="194"
          rx="41"
          fill="none"
          stroke="url(#neonGrad)"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
        <G fill="none" stroke="url(#neonGrad)" strokeLinecap="round" strokeLinejoin="round">
          <Circle
            cx="100"
            cy="100"
            r="76"
            strokeWidth="5"
            strokeDasharray="150 40 60 40"
          />
          <Path d="M68 140V60L132 140V60" strokeWidth="10" />
          <Circle cx="100" cy="100" r="3" fill="#00f0ff" stroke="none" />
        </G>
      </Svg>
    </Animated.View>
  );
}
