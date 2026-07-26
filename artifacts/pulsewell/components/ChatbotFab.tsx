import React, { useEffect, useRef } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { EdgeInsets } from 'react-native-safe-area-context';

// Shows the chatbot FAB on all tab screens except the coach screen itself
export function ChatbotFab({ insets }: { insets: EdgeInsets }) {
  const pathname = usePathname();
  const pulse = useRef(new Animated.Value(1)).current;

  // Subtle pulse animation to draw attention
  useEffect(() => {
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.08, duration: 1600, useNativeDriver: native }),
        Animated.timing(pulse, { toValue: 1, duration: 1600, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  // Don't show on the coach screen itself
  if (pathname === '/coach') return null;

  const bottom = insets.bottom + 94;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open Health Coach"
      accessibilityHint="Opens the PulseWell AI Health Coach chat"
      onPress={() => router.push('/coach')}
      style={({ pressed }) => [styles.wrapper, { bottom, opacity: pressed ? 0.85 : 1 }]}
    >
      <Animated.View style={[styles.shadow, { transform: [{ scale: pulse }] }]}>
        {/* Outer glow ring */}
        <View style={styles.glowRing} />
        {/* Logo image — the brand chatbot logo with transparent bg */}
        <Image
          source={require('@/assets/images/brand/chatbot-logo.png')}
          style={styles.logo}
          accessibilityLabel="PulseWell Health Coach"
        />
      </Animated.View>
    </Pressable>
  );
}

const SIZE = 62;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    right: 18,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shadow: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    shadowColor: '#1E3A5F',
    shadowOpacity: 0.32,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: SIZE + 8,
    height: SIZE + 8,
    borderRadius: (SIZE + 8) / 2,
    borderWidth: 2,
    borderColor: '#14B8A6',
    opacity: 0.5,
  },
  logo: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
  },
});
