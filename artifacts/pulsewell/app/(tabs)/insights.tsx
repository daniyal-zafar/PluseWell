import React, { useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import type { ColorTokens } from '@/constants/colors';
import { usePulseWell } from '@/context/PulseWellContext';
import { average, BpEntry, categoryColor, categoryLabel, daysSince } from '@/lib/health';
import { EmptyState } from '@/components/EmptyState';

type Range = 7 | 30;

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries, profile } = usePulseWell();
  const [range, setRange] = useState<Range>(7);
  const filtered = useMemo(() => entries.filter((entry) => daysSince(entry.measuredAt) <= range), [entries, range]);
  const avgSys = average(filtered, 'systolic');
  const avgDia = average(filtered, 'diastolic');
  const avgPulse = average(filtered, 'pulse');
  const distribution = useMemo(() => {
    const counts = filtered.reduce<Record<string, number>>((all, entry) => ({ ...all, [entry.category]: (all[entry.category] ?? 0) + 1 }), {});
    return ['normal', 'elevated', 'stage1', 'stage2', 'crisis'].map((category) => ({ category, count: counts[category] ?? 0 }));
  }, [filtered]);
  const maxCount = Math.max(...distribution.map((item) => item.count), 1);

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: insets.bottom + 100, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
      <Text style={[styles.kicker, { color: colors.teal }]}>CLARITY, NOT JUDGMENT</Text>
      <Text style={[styles.title, { color: colors.navy }]}>Your insights</Text>
      <Text style={[styles.subtitle, { color: colors.softInk }]}>A simple view of the patterns in your own readings.</Text>
      <View style={[styles.rangeBar, { backgroundColor: colors.muted }]}>
        {[7, 30].map((value) => (
          <Pressable key={value} onPress={() => setRange(value as Range)} style={[styles.rangeOption, range === value && { backgroundColor: colors.card }]}>
            <Text style={[styles.rangeText, { color: range === value ? colors.navy : colors.softInk }]}>{value === 7 ? 'This week' : 'This month'}</Text>
          </Pressable>
        ))}
      </View>
      {filtered.length < 3 ? (
        <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <EmptyState title="A little more data, then more clarity" message="PulseWell needs at least three readings to show a meaningful trend. Keep logging at your usual times." icon="bar-chart-2" />
        </View>
      ) : (
        <>
          <View style={styles.metrics}>
            <Metric label="AVERAGE BP" value={avgSys && avgDia ? `${avgSys}/${avgDia}` : '—'} hint="mmHg" colors={colors} />
            <Metric label="AVERAGE PULSE" value={avgPulse ? `${avgPulse}` : '—'} hint="bpm" colors={colors} />
          </View>
          <View style={[styles.insightCard, { backgroundColor: colors.navy }]}>
            <View style={[styles.insightIcon, { backgroundColor: '#284C72' }]}><Feather name="sun" size={20} color="#8DDDD4" /></View>
            <Text style={styles.insightTitle}>A grounded observation</Text>
            <Text style={styles.insightBody}>
              {avgSys && avgDia && avgSys <= profile.targetSystolic + 10
                ? `Your average is close to your personal target of ${profile.targetSystolic}/${profile.targetDiastolic} mmHg over the selected period. Consistency makes this picture more useful.`
                : 'Your readings are giving you useful information. Consider sharing this trend with your clinician, especially if this pattern is new for you.'}
            </Text>
            <Text style={styles.insightNote}>Educational insight based on your logged data — not a diagnosis.</Text>
          </View>
          <View style={[styles.chartCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.navy }]}>Reading categories</Text>
            {distribution.map(({ category, count }) => (
              <View key={category} style={styles.barRow}>
                <Text style={[styles.barLabel, { color: colors.softInk }]}>{categoryLabel(category as BpEntry['category'])}</Text>
                <View style={[styles.barTrack, { backgroundColor: colors.muted }]}><View style={[styles.barFill, { width: `${(count / maxCount) * 100}%`, backgroundColor: categoryColor(category as BpEntry['category'], colors) }]} /></View>
                <Text style={[styles.barCount, { color: colors.navy }]}>{count}</Text>
              </View>
            ))}
          </View>
        </>
      )}
      <Text style={[styles.disclaimer, { color: colors.softInk }]}>If you ever have a reading of 180/120 mmHg or higher, repeat it after a few minutes and seek urgent medical advice, especially with symptoms such as chest pain, shortness of breath, weakness, or severe headache.</Text>
    </ScrollView>
  );
}

function Metric({ label, value, hint, colors }: { label: string; value: string; hint: string; colors: ColorTokens }) {
  return <View style={[styles.metric, { backgroundColor: colors.muted }]}><Text style={[styles.metricLabel, { color: colors.softInk }]}>{label}</Text><Text style={[styles.metricValue, { color: colors.navy }]}>{value}</Text><Text style={[styles.metricHint, { color: colors.softInk }]}>{hint}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  title: { fontSize: 29, fontWeight: '700', letterSpacing: -0.8, marginTop: 7 },
  subtitle: { fontSize: 15, lineHeight: 21, marginTop: 10 },
  rangeBar: { borderRadius: 14, flexDirection: 'row', padding: 4, marginTop: 24, marginBottom: 18 },
  rangeOption: { flex: 1, alignItems: 'center', borderRadius: 11, paddingVertical: 10 },
  rangeText: { fontSize: 13, fontWeight: '700' },
  emptyCard: { borderRadius: 24, borderWidth: 1, marginTop: 4 },
  metrics: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  metric: { flex: 1, borderRadius: 18, padding: 15, minHeight: 102 },
  metricLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  metricValue: { fontSize: 26, fontWeight: '700', marginTop: 13 },
  metricHint: { fontSize: 12, marginTop: 2 },
  insightCard: { borderRadius: 24, padding: 20, marginBottom: 14 },
  insightIcon: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  insightTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  insightBody: { color: '#D8E4EF', fontSize: 14, lineHeight: 21, marginTop: 9 },
  insightNote: { color: '#8DDDD4', fontSize: 11, lineHeight: 16, marginTop: 14 },
  chartCard: { borderWidth: 1, borderRadius: 24, padding: 20 },
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 18 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  barLabel: { width: 70, fontSize: 11 },
  barTrack: { flex: 1, height: 9, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5, minWidth: 4 },
  barCount: { width: 18, textAlign: 'right', fontSize: 12, fontWeight: '700' },
  disclaimer: { fontSize: 12, lineHeight: 18, marginTop: 20 },
});