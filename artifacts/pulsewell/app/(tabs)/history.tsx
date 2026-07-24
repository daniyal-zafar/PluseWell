import React, { useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { BpEntry, categoryColor, categoryLabel, formatDate, formatReading, formatTime } from '@/lib/health';
import { EmptyState } from '@/components/EmptyState';

type Filter = 'All' | 'Normal' | 'Needs attention';

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries, deleteEntry } = usePulseWell();
  const [filter, setFilter] = useState<Filter>('All');
  const visible = useMemo(() => entries.filter((entry) => filter === 'All' || (filter === 'Normal' ? entry.category === 'normal' : entry.category !== 'normal')), [entries, filter]);

  const confirmDelete = (entry: BpEntry) => {
    Alert.alert('Delete this reading?', 'It will be removed from your local PulseWell history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteEntry(entry.id) },
    ]);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: insets.bottom + 104, paddingHorizontal: 20, flexGrow: visible.length ? 0 : 1 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View>
                <Text style={[styles.kicker, { color: colors.teal }]}>YOUR JOURNEY</Text>
                <Text style={[styles.title, { color: colors.navy }]}>Reading history</Text>
              </View>
              <Pressable onPress={() => router.push('/add-entry')} style={({ pressed }) => [styles.addIcon, { backgroundColor: colors.navy, opacity: pressed ? 0.7 : 1 }]}>
                <Feather name="plus" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={[styles.subtitle, { color: colors.softInk }]}>Every entry helps you and your care team see the bigger picture.</Text>
            <View style={styles.filters}>
              {(['All', 'Normal', 'Needs attention'] as Filter[]).map((option) => (
                <Pressable key={option} onPress={() => setFilter(option)} style={[styles.filter, { backgroundColor: filter === option ? colors.navy : colors.muted }]}>
                  <Text style={[styles.filterText, { color: filter === option ? '#FFFFFF' : colors.softInk }]}>{option}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={[styles.count, { color: colors.softInk }]}>{visible.length} {visible.length === 1 ? 'reading' : 'readings'}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onLongPress={() => confirmDelete(item)}
            accessibilityLabel={`${formatReading(item)} ${categoryLabel(item.category)}, ${formatDate(item.measuredAt, true)}`}
            style={({ pressed }) => [styles.row, { borderColor: colors.border, backgroundColor: colors.card, opacity: pressed ? 0.75 : 1 }]}
          >
            <View style={[styles.statusRail, { backgroundColor: categoryColor(item.category, colors) }]} />
            <View style={styles.rowMain}>
              <Text style={[styles.rowDate, { color: colors.softInk }]}>{formatDate(item.measuredAt, true)} · {formatTime(item.measuredAt)}</Text>
              <View style={styles.rowReading}>
                <Text style={[styles.rowValue, { color: colors.navy }]}>{formatReading(item)}</Text>
                <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor(item.category, colors)}18` }]}>
                  <Text style={[styles.categoryText, { color: categoryColor(item.category, colors) }]}>{categoryLabel(item.category)}</Text>
                </View>
              </View>
              <Text style={[styles.rowContext, { color: colors.softInk }]}>{item.position} · {item.arm} arm{item.pulse ? ` · ${item.pulse} bpm` : ''}</Text>
            </View>
            <Feather name="chevron-right" size={19} color={colors.softInk} />
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState title="No readings match this filter" message="Log your next blood-pressure reading and it will appear here." icon="calendar" />}
      />
      <Pressable accessibilityRole="button" onPress={() => router.push('/add-entry')} style={({ pressed }) => [styles.fab, { backgroundColor: colors.teal, bottom: insets.bottom + 84, opacity: pressed ? 0.8 : 1 }]}>
        <Feather name="plus" size={26} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  title: { fontSize: 29, fontWeight: '700', letterSpacing: -0.8, marginTop: 7 },
  subtitle: { fontSize: 15, lineHeight: 21, marginTop: 10, maxWidth: 330 },
  addIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  filters: { flexDirection: 'row', gap: 8, marginTop: 24 },
  filter: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  filterText: { fontSize: 13, fontWeight: '700' },
  count: { fontSize: 12, fontWeight: '600', marginTop: 22, marginBottom: 10 },
  row: { borderWidth: 1, borderRadius: 19, marginBottom: 10, paddingVertical: 16, paddingRight: 14, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  statusRail: { width: 5, height: 58, borderRadius: 3, marginRight: 14 },
  rowMain: { flex: 1 },
  rowDate: { fontSize: 12 },
  rowReading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  rowValue: { fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  categoryBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 5 },
  categoryText: { fontSize: 11, fontWeight: '700' },
  rowContext: { fontSize: 12, marginTop: 5 },
  fab: { position: 'absolute', right: 20, width: 58, height: 58, borderRadius: 21, justifyContent: 'center', alignItems: 'center', shadowColor: '#152B45', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
});