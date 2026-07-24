import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top + 10, paddingBottom: insets.bottom }]}>
      <View style={styles.header}><Pressable onPress={() => router.back()} style={styles.close}><Feather name="arrow-left" size={21} color={colors.navy} /></Pressable><Text style={[styles.title, { color: colors.navy }]}>Notifications</Text><View style={styles.close} /></View>
      <View style={styles.empty}><View style={[styles.icon, { backgroundColor: colors.softTeal }]}><Feather name="bell-off" size={25} color={colors.teal} /></View><Text style={[styles.emptyTitle, { color: colors.navy }]}>You’re all caught up</Text><Text style={[styles.emptyBody, { color: colors.softInk }]}>Reminders and insights will appear here as you build your PulseWell routine.</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20 },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80, paddingHorizontal: 30 },
  icon: { width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 17 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyBody: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 },
});