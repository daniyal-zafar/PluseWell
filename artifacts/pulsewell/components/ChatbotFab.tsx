/**
 * ChatbotFab — Dr. Mary floating action button, overlaid on all tab screens.
 * Placed bottom-right, hides on the /coach screen itself.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { EdgeInsets } from 'react-native-safe-area-context';
import { DrMaryAvatar } from './DrMaryAvatar';
import { useColors } from '@/hooks/useColors';

export function ChatbotFab({ insets }: { insets: EdgeInsets }) {
  const pathname = usePathname();
  const pulse = useRef(new Animated.Value(1)).current;
  const colors = useColors();

  useEffect(() => {
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.07, duration: 1800, useNativeDriver: native }),
        Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  if (pathname === '/coach') return null;

  const bottom = insets.bottom + 90;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open Dr. Mary Health Coach"
      accessibilityHint="Opens the PulseWell AI Health Coach chat with Dr. Mary"
      onPress={() => router.push('/coach')}
      style={({ pressed }) => [styles.wrapper, { bottom, opacity: pressed ? 0.88 : 1 }]}
    >
      <Animated.View style={[styles.container, { transform: [{ scale: pulse }] }]}>
        <DrMaryAvatar size={60} withBackground />
        <View style={[styles.label, { backgroundColor: colors.navy }]}>
          <Text style={styles.labelText}>Dr. Mary</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    right: 14,
    zIndex: 999,
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    gap: 4,
  },
  label: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  labelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
