import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.wrap, compact && styles.compactWrap, { backgroundColor: colors.softTeal }]}>
      <Image
        source={require('@/assets/images/brand/symbol-navy.png')}
        style={[styles.image, compact && styles.compactImage]}
        accessibilityLabel="PulseWell"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactWrap: {
    width: 38,
    height: 38,
    borderRadius: 13,
  },
  image: {
    width: 44,
    height: 44,
    borderRadius: 14,
  },
  compactImage: {
    width: 32,
    height: 32,
    borderRadius: 10,
  },
});