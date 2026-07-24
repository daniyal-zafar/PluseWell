import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { BrandMark } from '@/components/BrandMark';

const modules = [
  { icon: 'message-circle', title: 'Health Coach', body: 'Ask questions about your logged patterns. AI access is securely configured before use.', route: '/coach', accent: 'teal' as const },
  { icon: 'package', title: 'Medications', body: 'Keep doses and daily adherence together with your blood-pressure routine.', route: '/medications', accent: 'blue' as const },
  { icon: 'clock', title: 'Reminders', body: 'Build a morning and evening measurement routine with local notifications.', accent: 'blue' as const },
  { icon: 'file-text', title: 'Reports', body: 'Prepare a clinician-friendly summary from your readings and context.', accent: 'navy' as const },
  { icon: 'users', title: 'Care circle', body: 'Plan future sharing with family or a trusted care provider.', accent: 'teal' as const },
];

export default function CareScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries } = usePulseWell();
  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: insets.bottom + 104 }} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.teal }]}>YOUR CARE PLAN</Text>
          <Text style={[styles.title, { color: colors.navy }]}>Care hub</Text>
        </View>
        <BrandMark compact />
      </View>
      <View style={[styles.hero, { backgroundColor: colors.navy }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroEyebrow}>STEADY SUPPORT</Text>
          <Text style={styles.heroTitle}>More context. Less guesswork.</Text>
          <Text style={styles.heroBody}>Turn your day-to-day health signals into useful next steps while keeping clinical decisions with your care team.</Text>
        </View>
        <View style={[styles.heroIcon, { backgroundColor: colors.teal }]}><Feather name="heart" size={26} color={colors.navy} /></View>
      </View>
      <Text style={[styles.sectionTitle, { color: colors.navy }]}>Explore PulseWell</Text>
      {modules.map((module) => (
        <Pressable
          key={module.title}
          onPress={() => module.route && router.push(module.route as '/coach')}
          disabled={!module.route}
          style={({ pressed }) => [styles.module, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : module.route ? 1 : 0.68 }]}
        >
          <View style={[styles.moduleIcon, { backgroundColor: module.accent === 'teal' ? colors.softTeal : module.accent === 'blue' ? colors.paleBlue : colors.muted }]}>
            <Feather name={module.icon as 'heart'} size={20} color={module.accent === 'teal' ? colors.teal : colors.navy} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.moduleTitle, { color: colors.navy }]}>{module.title}</Text>
            <Text style={[styles.moduleBody, { color: colors.softInk }]}>{module.body}</Text>
          </View>
          <Feather name={module.route ? 'chevron-right' : 'lock'} size={18} color={colors.softInk} />
        </Pressable>
      ))}
      <View style={[styles.dataNote, { backgroundColor: colors.softTeal }]}>
        <Feather name="bar-chart-2" size={19} color={colors.teal} />
        <Text style={[styles.dataNoteText, { color: colors.navy }]}>{entries.length ? `${entries.length} reading${entries.length === 1 ? '' : 's'} ready to inform your next report.` : 'Log a reading to start building your personal care picture.'}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.8, marginTop: 7 },
  hero: { borderRadius: 24, padding: 20, minHeight: 180, flexDirection: 'row', gap: 14, marginBottom: 28 },
  heroEyebrow: { color: '#8DDDD4', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  heroTitle: { color: '#FFFFFF', fontSize: 23, lineHeight: 28, fontWeight: '700', marginTop: 12 },
  heroBody: { color: '#C9D8E8', fontSize: 13, lineHeight: 19, marginTop: 9 },
  heroIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-end' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  module: { minHeight: 92, borderRadius: 20, borderWidth: 1, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  moduleIcon: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  moduleTitle: { fontSize: 15, fontWeight: '700' },
  moduleBody: { fontSize: 12, lineHeight: 17, marginTop: 4 },
  dataNote: { borderRadius: 17, padding: 15, flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 7 },
  dataNoteText: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '600' },
});