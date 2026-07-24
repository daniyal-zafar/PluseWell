import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { ColorTokens } from '@/constants/colors';
import { BpEntry, categoryColor, categoryLabel, formatDate, formatReading, formatTime } from '@/lib/health';

export function ReadingCard({
  entry,
  prominent = false,
}: {
  entry: BpEntry;
  prominent?: boolean;
}) {
  const colors = useColors();
  const statusColor = categoryColor(entry.category, colors);
  return (
    <View style={[styles.card, prominent && styles.prominentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardTop}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.softInk }]}>LATEST READING</Text>
          <Text style={[styles.date, { color: colors.softInk }]}>
            {formatDate(entry.measuredAt, true)} · {formatTime(entry.measuredAt)}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: `${statusColor}18` }]}>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <Text style={[styles.badgeText, { color: statusColor }]}>{categoryLabel(entry.category)}</Text>
        </View>
      </View>
      <View style={styles.readingRow}>
        <Text accessibilityLabel={`Blood pressure ${formatReading(entry)}`} style={[styles.reading, { color: colors.navy }]}>
          {formatReading(entry)}
        </Text>
        <Text style={[styles.unit, { color: colors.softInk }]}>mmHg</Text>
        {entry.pulse ? (
          <View style={[styles.pulsePill, { backgroundColor: colors.paleBlue }]}>
            <Text style={[styles.pulseText, { color: colors.navy }]}>♥ {entry.pulse} bpm</Text>
          </View>
        ) : null}
      </View>
      <Text style={[styles.context, { color: colors.softInk }]}>
        {entry.position} · {entry.arm} arm{entry.medicationTaken ? ' · Medication taken' : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    marginBottom: 14,
  },
  prominentCard: {
    padding: 22,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: '700',
  },
  date: {
    fontSize: 14,
    marginTop: 6,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  readingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 18,
  },
  reading: {
    fontSize: 48,
    letterSpacing: -2,
    fontWeight: '700',
  },
  unit: {
    fontSize: 14,
    marginLeft: 9,
  },
  pulsePill: {
    marginLeft: 'auto',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pulseText: {
    fontSize: 13,
    fontWeight: '600',
  },
  context: {
    fontSize: 14,
    marginTop: 8,
  },
});