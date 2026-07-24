import React, { useMemo } from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { average, daysSince } from '@/lib/health';
import { BrandMark } from '@/components/BrandMark';
import { EmptyState } from '@/components/EmptyState';
import { ReadingCard } from '@/components/ReadingCard';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries, profile, isReady } = usePulseWell();
  const latest = entries[0];
  const last7 = useMemo(() => entries.filter((entry) => daysSince(entry.measuredAt) <= 7), [entries]);
  const avgSys = average(last7, 'systolic');
  const avgDia = average(last7, 'diastolic');
  const loggedToday = entries.some((entry) => daysSince(entry.measuredAt) === 0);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: insets.bottom + 104 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <BrandMark compact />
            <View>
              <Text style={[styles.brandName, { color: colors.navy }]}>PulseWell</Text>
              <Text style={[styles.greeting, { color: colors.softInk }]}>Your calm health companion</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open notifications"
            onPress={() => router.push('/notifications')}
            style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.muted, opacity: pressed ? 0.7 : 1 }]}
          >
            <Feather name="bell" size={20} color={colors.navy} />
            {entries.length > 0 ? <View style={[styles.notificationDot, { backgroundColor: colors.teal }]} /> : null}
          </Pressable>
        </View>

        <View style={[styles.welcome, { backgroundColor: colors.navy }]}>
          <View style={styles.welcomeCopy}>
            <Text style={styles.welcomeKicker}>GOOD {new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date()).toUpperCase()}</Text>
            <Text style={styles.welcomeTitle}>Small steps make a steady difference.</Text>
            <Text style={styles.welcomeBody}>Keep your readings together and make them easier to understand.</Text>
          </View>
          <View style={styles.waveMark}>
            <Feather name="activity" size={34} color={colors.teal} />
          </View>
        </View>

        {!isReady ? (
          <View style={[styles.loading, { backgroundColor: colors.muted }]}><Text style={{ color: colors.softInk }}>Loading your local health data…</Text></View>
        ) : latest ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.navy }]}>Your latest</Text>
              <Pressable onPress={() => router.push('/history')}><Text style={[styles.link, { color: colors.teal }]}>See history</Text></Pressable>
            </View>
            <ReadingCard entry={latest} prominent />
            <View style={styles.statsRow}>
              <View style={[styles.stat, { backgroundColor: colors.muted }]}>
                <Text style={[styles.statLabel, { color: colors.softInk }]}>7-DAY AVG</Text>
                <Text style={[styles.statValue, { color: colors.navy }]}>{avgSys && avgDia ? `${avgSys}/${avgDia}` : '—'}</Text>
                <Text style={[styles.statHint, { color: colors.softInk }]}>mmHg</Text>
              </View>
              <View style={[styles.stat, { backgroundColor: colors.muted }]}>
                <Text style={[styles.statLabel, { color: colors.softInk }]}>LOGGING</Text>
                <Text style={[styles.statValue, { color: colors.navy }]}>{loggedToday ? '1' : '0'}</Text>
                <Text style={[styles.statHint, { color: colors.softInk }]}>today</Text>
              </View>
              <View style={[styles.stat, { backgroundColor: colors.muted }]}>
                <Text style={[styles.statLabel, { color: colors.softInk }]}>TARGET</Text>
                <Text style={[styles.statValue, { color: colors.navy }]}>{profile.targetSystolic}</Text>
                <Text style={[styles.statHint, { color: colors.softInk }]}>systolic</Text>
              </View>
            </View>
          </>
        ) : (
          <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <EmptyState title="Start with one reading" message="Your first entry becomes the beginning of a clearer picture. It takes less than a minute." />
            <Pressable
              accessibilityRole="button"
              testID="home-log-first-reading"
              onPress={() => router.push('/add-entry')}
              style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.teal, opacity: pressed ? 0.8 : 1 }]}
            >
              <Feather name="plus" size={19} color={colors.primaryForeground} />
              <Text style={styles.primaryButtonText}>Log your first reading</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.navy }]}>Quick actions</Text>
        </View>
        <View style={styles.actionsRow}>
          <Pressable accessibilityRole="button" testID="home-add-reading" onPress={() => router.push('/add-entry')} style={({ pressed }) => [styles.action, { backgroundColor: colors.softTeal, opacity: pressed ? 0.75 : 1 }]}>
            <Feather name="plus-circle" size={22} color={colors.teal} />
            <Text style={[styles.actionText, { color: colors.navy }]}>Add reading</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/insights')} style={({ pressed }) => [styles.action, { backgroundColor: colors.paleBlue, opacity: pressed ? 0.75 : 1 }]}>
            <Feather name="bar-chart-2" size={22} color={colors.navy} />
            <Text style={[styles.actionText, { color: colors.navy }]}>View trends</Text>
          </Pressable>
        </View>
        <Text style={[styles.disclaimer, { color: colors.softInk }]}>PulseWell provides educational wellness information and is not a substitute for care from a licensed medical professional.</Text>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add blood pressure reading"
        testID="floating-add-reading"
        onPress={() => router.push('/add-entry')}
        style={({ pressed }) => [styles.fab, { backgroundColor: colors.teal, bottom: insets.bottom + 84, opacity: pressed ? 0.8 : 1 }]}
      >
        <Feather name="plus" size={26} color={colors.primaryForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandName: { fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
  greeting: { fontSize: 12, marginTop: 2 },
  iconButton: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  notificationDot: { width: 7, height: 7, borderRadius: 4, position: 'absolute', top: 10, right: 11 },
  welcome: { borderRadius: 25, padding: 21, minHeight: 164, flexDirection: 'row', marginBottom: 27, overflow: 'hidden' },
  welcomeCopy: { flex: 1, paddingRight: 10 },
  welcomeKicker: { color: '#8DDDD4', fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  welcomeTitle: { color: '#FFFFFF', fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.6, marginTop: 12 },
  welcomeBody: { color: '#C9D8E8', fontSize: 13, lineHeight: 19, marginTop: 9 },
  waveMark: { width: 64, height: 64, borderRadius: 22, backgroundColor: '#284C72', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-end' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  link: { fontSize: 14, fontWeight: '700' },
  loading: { padding: 22, borderRadius: 20, marginBottom: 24 },
  emptyCard: { borderRadius: 24, borderWidth: 1, padding: 6, marginBottom: 26 },
  primaryButton: { height: 52, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, margin: 14 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 9, marginBottom: 27 },
  stat: { flex: 1, borderRadius: 18, padding: 13, minHeight: 88 },
  statLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.7 },
  statValue: { fontSize: 21, fontWeight: '700', marginTop: 9 },
  statHint: { fontSize: 11, marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 19 },
  action: { flex: 1, borderRadius: 18, padding: 17, gap: 13 },
  actionText: { fontSize: 14, fontWeight: '700' },
  disclaimer: { fontSize: 12, lineHeight: 17, paddingBottom: 4 },
  fab: { position: 'absolute', right: 20, width: 58, height: 58, borderRadius: 21, justifyContent: 'center', alignItems: 'center', shadowColor: '#152B45', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
});
