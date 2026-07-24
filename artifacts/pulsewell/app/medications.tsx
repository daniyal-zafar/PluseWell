import React, { useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { todayKey, type Medication } from '@/lib/health';

const idForMedication = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function MedicationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { medications, addMedication, deleteMedication, toggleMedicationTaken } = usePulseWell();
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [schedule, setSchedule] = useState('Morning');
  const [showForm, setShowForm] = useState(medications.length === 0);
  const today = todayKey();
  const takenCount = useMemo(() => medications.filter((medication) => medication.takenDates.includes(today)).length, [medications, today]);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Add a medication', 'Enter the medication name before saving.');
      return;
    }
    const medication: Medication = {
      id: idForMedication(),
      name: name.trim(),
      dose: dose.trim() || undefined,
      schedule,
      takenDates: [],
      createdAt: new Date().toISOString(),
    };
    await addMedication(medication);
    setName('');
    setDose('');
    setSchedule('Morning');
    setShowForm(false);
  };

  const remove = (medication: Medication) => Alert.alert(
    `Remove ${medication.name}?`,
    'This removes the medication and its local adherence history.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => void deleteMedication(medication.id) },
    ],
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close medications" onPress={() => router.back()} style={styles.iconButton}>
          <Feather name="arrow-left" size={21} color={colors.navy} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.navy }]}>Medications</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Add medication" onPress={() => setShowForm((current) => !current)} style={styles.iconButton}>
          <Feather name={showForm ? 'x' : 'plus'} size={21} color={colors.teal} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={[styles.summary, { backgroundColor: colors.navy }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryKicker}>TODAY'S ROUTINE</Text>
            <Text style={styles.summaryTitle}>{takenCount} of {medications.length} doses marked</Text>
            <Text style={styles.summaryBody}>Mark each dose after taking it so your adherence picture stays connected to your readings.</Text>
          </View>
          <View style={[styles.summaryIcon, { backgroundColor: colors.teal }]}><Feather name="check-circle" size={25} color={colors.navy} /></View>
        </View>

        {showForm ? (
          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.navy }]}>Add medication</Text>
            <Text style={[styles.label, { color: colors.softInk }]}>MEDICATION NAME</Text>
            <TextInput value={name} onChangeText={setName} placeholder="e.g. Lisinopril" placeholderTextColor={colors.softInk} style={[styles.input, { color: colors.navy, borderColor: colors.border }]} />
            <Text style={[styles.label, { color: colors.softInk }]}>DOSE (OPTIONAL)</Text>
            <TextInput value={dose} onChangeText={setDose} placeholder="e.g. 10 mg" placeholderTextColor={colors.softInk} style={[styles.input, { color: colors.navy, borderColor: colors.border }]} />
            <Text style={[styles.label, { color: colors.softInk }]}>SCHEDULE</Text>
            <View style={styles.scheduleRow}>
              {['Morning', 'Evening', 'As needed'].map((option) => {
                const selected = schedule === option;
                return <Pressable key={option} onPress={() => setSchedule(option)} style={[styles.scheduleOption, { backgroundColor: selected ? colors.softTeal : colors.muted, borderColor: selected ? colors.teal : colors.border }]}><Text style={{ color: selected ? colors.navy : colors.softInk, fontSize: 12, fontWeight: '700' }}>{option}</Text></Pressable>;
              })}
            </View>
            <Pressable accessibilityRole="button" onPress={() => void save()} style={({ pressed }) => [styles.saveButton, { backgroundColor: colors.teal, opacity: pressed ? 0.8 : 1 }]}><Text style={[styles.saveText, { color: colors.navy }]}>Save medication</Text></Pressable>
          </View>
        ) : null}

        <View style={styles.listHeader}>
          <Text style={[styles.sectionTitle, { color: colors.navy }]}>Your medications</Text>
          {medications.length ? <Text style={[styles.count, { color: colors.softInk }]}>{medications.length} active</Text> : null}
        </View>
        {medications.length ? medications.map((medication) => {
          const taken = medication.takenDates.includes(today);
          return (
            <View key={medication.id} style={[styles.medicationCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.medicationIcon, { backgroundColor: taken ? colors.softTeal : colors.paleBlue }]}><Feather name="heart" size={19} color={taken ? colors.teal : colors.navy} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.medicationName, { color: colors.navy }]}>{medication.name}</Text>
                <Text style={[styles.medicationMeta, { color: colors.softInk }]}>{[medication.dose, medication.schedule].filter(Boolean).join(' · ')}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${taken ? 'Unmark' : 'Mark'} ${medication.name} as taken`} onPress={() => void toggleMedicationTaken(medication.id)} style={[styles.takeButton, { backgroundColor: taken ? colors.teal : colors.muted, borderColor: taken ? colors.teal : colors.border }]}>
                <Feather name={taken ? 'check' : 'circle'} size={16} color={taken ? colors.navy : colors.softInk} />
                <Text style={{ color: taken ? colors.navy : colors.softInk, fontSize: 11, fontWeight: '700' }}>{taken ? 'Taken' : 'Mark'}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${medication.name}`} onPress={() => remove(medication)} style={styles.removeButton}><Feather name="trash-2" size={16} color={colors.destructive} /></Pressable>
            </View>
          );
        }) : (
          <View style={[styles.empty, { backgroundColor: colors.muted }]}>
            <Feather name="package" size={25} color={colors.teal} />
            <Text style={[styles.emptyTitle, { color: colors.navy }]}>No medications yet</Text>
            <Text style={[styles.emptyBody, { color: colors.softInk }]}>Add the medicines your clinician has prescribed to keep daily adherence visible.</Text>
          </View>
        )}
        <Text style={[styles.disclaimer, { color: colors.softInk }]}>PulseWell records what you choose to log. It does not recommend, change, or prescribe medication.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20 },
  header: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  summary: { borderRadius: 24, padding: 19, minHeight: 166, flexDirection: 'row', gap: 12, marginBottom: 20 },
  summaryKicker: { color: '#8DDDD4', fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  summaryTitle: { color: '#FFFFFF', fontSize: 23, lineHeight: 28, fontWeight: '700', marginTop: 11 },
  summaryBody: { color: '#C9D8E8', fontSize: 12, lineHeight: 18, marginTop: 8 },
  summaryIcon: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-end' },
  formCard: { borderWidth: 1, borderRadius: 21, padding: 17, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginTop: 16, marginBottom: 8 },
  input: { height: 49, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 15 },
  scheduleRow: { flexDirection: 'row', gap: 7 },
  scheduleOption: { flex: 1, minHeight: 42, borderWidth: 1, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  saveButton: { height: 49, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 17 },
  saveText: { fontSize: 15, fontWeight: '700' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 },
  count: { fontSize: 12 },
  medicationCard: { minHeight: 76, borderWidth: 1, borderRadius: 19, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  medicationIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  medicationName: { fontSize: 15, fontWeight: '700' },
  medicationMeta: { fontSize: 12, marginTop: 4 },
  takeButton: { minWidth: 54, height: 36, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 2 },
  removeButton: { width: 28, height: 36, alignItems: 'center', justifyContent: 'center' },
  empty: { borderRadius: 20, padding: 25, alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 17, fontWeight: '700', marginTop: 11 },
  emptyBody: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 5 },
  disclaimer: { fontSize: 12, lineHeight: 17, textAlign: 'center', paddingVertical: 18 },
});