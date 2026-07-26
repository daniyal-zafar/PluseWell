import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { BrandMark } from '@/components/BrandMark';

const modules = [
  {
    icon: 'package' as const,
    title: 'Medications',
    body: 'Keep doses and daily adherence together with your blood-pressure routine.',
    route: '/medications',
    accent: 'blue' as const,
  },
  {
    icon: 'clock' as const,
    title: 'Reminders',
    body: 'Build a morning and evening measurement routine with local notifications.',
    route: null,
    accent: 'blue' as const,
  },
  {
    icon: 'file-text' as const,
    title: 'Reports',
    body: 'Prepare a clinician-friendly summary from your readings and context.',
    route: null,
    accent: 'navy' as const,
  },
  {
    icon: 'users' as const,
    title: 'Care circle',
    body: 'Plan future sharing with family or a trusted care provider.',
    route: null,
    accent: 'teal' as const,
  },
];

export default function CareScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries } = usePulseWell();

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: insets.bottom + 130 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.teal }]}>YOUR CARE PLAN</Text>
          <Text style={[styles.title, { color: colors.navy }]}>Care hub</Text>
        </View>
        <BrandMark compact />
      </View>

      {/* ── Health Coach card — prominent ── */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open Health Coach"
        onPress={() => router.push('/coach')}
        style={({ pressed }) => [styles.coachCard, { backgroundColor: colors.navy, opacity: pressed ? 0.92 : 1 }]}
      >
        <Image
          source={require('@/assets/images/brand/chatbot-logo.png')}
          style={styles.coachAvatar}
          accessibilityLabel="PulseWell Health Coach"
        />
        <View style={styles.coachCopy}>
          <Text style={styles.coachEyebrow}>AI-POWERED</Text>
          <Text style={styles.coachTitle}>Health Coach</Text>
          <Text style={styles.coachBody}>
            Ask questions about blood pressure, medications, lifestyle, and more — grounded in your own data.
          </Text>
          <View style={[styles.coachBadge, { backgroundColor: colors.teal }]}>
            <Text style={styles.coachBadgeText}>Start a conversation</Text>
            <Feather name="arrow-right" size={14} color="#fff" />
          </View>
        </View>
      </Pressable>

      {/* ── Other modules ── */}
      <Text style={[styles.sectionTitle, { color: colors.navy }]}>More tools</Text>
      {modules.map((module) => (
        <Pressable
          key={module.title}
          onPress={() => module.route && router.push(module.route as '/medications')}
          disabled={!module.route}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.module,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.75 : module.route ? 1 : 0.62,
            },
          ]}
        >
          <View
            style={[
              styles.moduleIcon,
              {
                backgroundColor:
                  module.accent === 'teal'
                    ? colors.softTeal
                    : module.accent === 'blue'
                    ? colors.paleBlue
                    : colors.muted,
              },
            ]}
          >
            <Feather
              name={module.icon}
              size={20}
              color={module.accent === 'teal' ? colors.teal : colors.navy}
            />
          </View>
          <View style={styles.moduleText}>
            <Text style={[styles.moduleTitle, { color: colors.navy }]}>{module.title}</Text>
            <Text style={[styles.moduleBody, { color: colors.softInk }]}>{module.body}</Text>
          </View>
          <Feather name={module.route ? 'chevron-right' : 'lock'} size={18} color={colors.softInk} />
        </Pressable>
      ))}

      {/* ── Data note ── */}
      <View style={[styles.dataNote, { backgroundColor: colors.softTeal }]}>
        <Feather name="bar-chart-2" size={18} color={colors.teal} />
        <Text style={[styles.dataNoteText, { color: colors.navy }]}>
          {entries.length
            ? `${entries.length} reading${entries.length === 1 ? '' : 's'} ready to inform your next report.`
            : 'Log a reading to start building your personal care picture.'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.8, marginTop: 7 },

  // Coach card
  coachCard: {
    borderRadius: 26,
    padding: 20,
    flexDirection: 'row',
    gap: 16,
    marginBottom: 28,
    overflow: 'hidden',
  },
  coachAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    flexShrink: 0,
    alignSelf: 'center',
  },
  coachCopy: { flex: 1 },
  coachEyebrow: {
    color: '#8DDDD4',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  coachTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: -0.4,
  },
  coachBody: {
    color: '#C9D8E8',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
  coachBadge: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
  },
  coachBadgeText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  // Other modules
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  module: {
    minHeight: 88,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  moduleIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleText: { flex: 1 },
  moduleTitle: { fontSize: 15, fontWeight: '700' },
  moduleBody: { fontSize: 12, lineHeight: 17, marginTop: 3 },

  // Data note
  dataNote: {
    borderRadius: 17,
    padding: 14,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  dataNoteText: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '600' },
});
