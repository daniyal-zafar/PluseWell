import React, { useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Alert, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useColors } from '@/hooks/useColors';
import type { ColorTokens } from '@/constants/colors';
import { usePulseWell } from '@/context/PulseWellContext';
import { BpEntry, classifyBloodPressure, categoryColor, categoryLabel, Mood } from '@/lib/health';

export default function AddEntryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addEntry } = usePulseWell();
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [arm, setArm] = useState<'Left' | 'Right'>('Left');
  const [position, setPosition] = useState<'Sitting' | 'Standing' | 'Lying'>('Sitting');
  const [medicationTaken, setMedicationTaken] = useState(false);
  const [mood, setMood] = useState<Mood | undefined>();
  const [notes, setNotes] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [saving, setSaving] = useState(false);

  const sys = Number(systolic);
  const dia = Number(diastolic);
  const previewCategory = useMemo(() => (Number.isInteger(sys) && Number.isInteger(dia) && sys > dia ? classifyBloodPressure(sys, dia) : null), [sys, dia]);
  const sysError = systolic && (!Number.isInteger(sys) || sys < 60 || sys > 260) ? 'Enter a systolic value from 60 to 260.' : '';
  const diaError = diastolic && (!Number.isInteger(dia) || dia < 30 || dia > 180) ? 'Enter a diastolic value from 30 to 180.' : '';
  const relationError = systolic && diastolic && !sysError && !diaError && sys <= dia ? 'Systolic must be higher than diastolic.' : '';
  const canSave = !saving && Number.isInteger(sys) && Number.isInteger(dia) && !sysError && !diaError && !relationError;

  const save = async () => {
    Keyboard.dismiss();
    if (!canSave) return;
    const pulseValue = pulse ? Number(pulse) : undefined;
    if (pulseValue !== undefined && (!Number.isInteger(pulseValue) || pulseValue < 30 || pulseValue > 220)) {
      Alert.alert('Check pulse', 'Pulse must be between 30 and 220 bpm.');
      return;
    }
    setSaving(true);
    const entry: BpEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      systolic: sys,
      diastolic: dia,
      pulse: pulseValue,
      measuredAt: new Date().toISOString(),
      arm,
      position,
      medicationTaken,
      mood,
      notes: notes.trim() || undefined,
      category: classifyBloodPressure(sys, dia),
    };
    await addEntry(entry);
    await Haptics.notificationAsync(entry.category === 'crisis' ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    if (entry.category === 'crisis') {
      Alert.alert('High reading detected', 'Your reading is in the crisis range. Sit quietly and repeat the measurement after a few minutes. If it remains this high, or if you have chest pain, shortness of breath, weakness, confusion, or a severe headache, seek urgent medical care now.', [{ text: 'I understand', onPress: () => router.back() }]);
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={styles.headerButton}><Feather name="x" size={22} color={colors.navy} /></Pressable>
        <Text style={[styles.headerTitle, { color: colors.navy }]}>New reading</Text>
        <View style={styles.headerButton} />
      </View>
      <KeyboardAwareScrollViewCompat contentContainerStyle={{ paddingBottom: insets.bottom + 34, paddingHorizontal: 20 }} bottomOffset={24} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={[styles.intro, { color: colors.softInk }]}>Take a slow breath, settle your arm, and enter the numbers from your monitor.</Text>
        <View style={styles.bpRow}>
          <NumberField label="SYSTOLIC" value={systolic} onChange={setSystolic} placeholder="120" error={sysError} colors={colors} />
          <Text style={[styles.slash, { color: colors.softInk }]}>/</Text>
          <NumberField label="DIASTOLIC" value={diastolic} onChange={setDiastolic} placeholder="80" error={diaError || relationError} colors={colors} />
        </View>
        <View style={[styles.unitPill, { backgroundColor: colors.muted }]}><Text style={[styles.unitText, { color: colors.softInk }]}>mmHg</Text></View>
        <View style={[styles.pulseField, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <View><Text style={[styles.fieldLabel, { color: colors.softInk }]}>PULSE <Text style={{ fontWeight: '400' }}>(OPTIONAL)</Text></Text><Text style={[styles.fieldHint, { color: colors.softInk }]}>Heart rate at the time of reading</Text></View>
          <TextInput accessibilityLabel="Pulse" value={pulse} onChangeText={setPulse} placeholder="72" placeholderTextColor={colors.softInk} keyboardType="number-pad" style={[styles.pulseInput, { color: colors.navy }]} />
          <Text style={[styles.bpm, { color: colors.softInk }]}>bpm</Text>
        </View>
        {previewCategory ? (
          <View style={[styles.preview, { backgroundColor: `${categoryColor(previewCategory, colors)}14` }]}>
            <View style={[styles.previewDot, { backgroundColor: categoryColor(previewCategory, colors) }]} />
            <Text style={[styles.previewText, { color: categoryColor(previewCategory, colors) }]}>{categoryLabel(previewCategory)} range</Text>
            <Text style={[styles.previewHint, { color: colors.softInk }]}>Classification is based on standard adult blood-pressure categories.</Text>
          </View>
        ) : null}
        <Text style={[styles.sectionLabel, { color: colors.navy }]}>Measurement details</Text>
        <Text style={[styles.fieldLabel, { color: colors.softInk }]}>ARM</Text>
        <View style={styles.chips}>{(['Left', 'Right'] as const).map((option) => <Chip key={option} label={`${option} arm`} selected={arm === option} onPress={() => setArm(option)} colors={colors} />)}</View>
        <Text style={[styles.fieldLabel, { color: colors.softInk, marginTop: 17 }]}>POSITION</Text>
        <View style={styles.chips}>{(['Sitting', 'Standing', 'Lying'] as const).map((option) => <Chip key={option} label={option} selected={position === option} onPress={() => setPosition(option)} colors={colors} />)}</View>
        <Pressable accessibilityRole="button" onPress={() => setShowDetails((current) => !current)} style={styles.detailsToggle}><Text style={[styles.detailsText, { color: colors.teal }]}>{showDetails ? 'Hide extra details' : 'Add extra details'}</Text><Feather name={showDetails ? 'chevron-up' : 'chevron-down'} size={17} color={colors.teal} /></Pressable>
        {showDetails ? (
          <View>
            <Pressable onPress={() => setMedicationTaken((current) => !current)} style={styles.checkRow}><View style={[styles.checkbox, { borderColor: medicationTaken ? colors.teal : colors.border, backgroundColor: medicationTaken ? colors.teal : colors.card }]}>{medicationTaken ? <Feather name="check" size={14} color="#FFFFFF" /> : null}</View><Text style={[styles.checkText, { color: colors.navy }]}>I took my medication</Text></Pressable>
            <Text style={[styles.fieldLabel, { color: colors.softInk, marginTop: 18 }]}>HOW ARE YOU FEELING?</Text>
            <View style={styles.chips}>{(['Calm', 'Good', 'Stressed', 'Tired'] as Mood[]).map((option) => <Chip key={option} label={option} selected={mood === option} onPress={() => setMood(option)} colors={colors} />)}</View>
            <TextInput value={notes} onChangeText={setNotes} placeholder="Add a note (optional)" placeholderTextColor={colors.softInk} multiline style={[styles.notes, { borderColor: colors.border, color: colors.navy }]} />
          </View>
        ) : null}
        <Pressable accessibilityRole="button" testID="save-reading" disabled={!canSave} onPress={() => void save()} style={({ pressed }) => [styles.saveButton, { backgroundColor: canSave ? colors.teal : colors.border, opacity: pressed && canSave ? 0.8 : 1 }]}><Text style={[styles.saveText, { color: canSave ? '#FFFFFF' : colors.softInk }]}>{saving ? 'Saving…' : 'Save reading'}</Text></Pressable>
        <Text style={[styles.footerNote, { color: colors.softInk }]}>Your reading is saved locally on this device.</Text>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

function NumberField({ label, value, onChange, placeholder, error, colors }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; error: string; colors: ColorTokens }) {
  return <View style={styles.numberWrap}><Text style={[styles.fieldLabel, { color: colors.softInk }]}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.softInk} keyboardType="number-pad" style={[styles.numberInput, { color: colors.navy, borderColor: error ? colors.destructive : colors.border, backgroundColor: colors.card }]} />{error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}</View>;
}

function Chip({ label, selected, onPress, colors }: { label: string; selected: boolean; onPress: () => void; colors: ColorTokens }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={[styles.chip, { backgroundColor: selected ? colors.navy : colors.muted }]}><Text style={[styles.chipText, { color: selected ? '#FFFFFF' : colors.softInk }]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 60, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  intro: { fontSize: 15, lineHeight: 21, marginTop: 12, marginBottom: 25 },
  bpRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 8 },
  numberWrap: { flex: 1 },
  fieldLabel: { fontSize: 10, letterSpacing: 0.9, fontWeight: '700', marginBottom: 8 },
  numberInput: { height: 84, borderWidth: 1.5, borderRadius: 21, paddingHorizontal: 12, fontSize: 37, fontWeight: '700', textAlign: 'center' },
  slash: { fontSize: 29, fontWeight: '300', marginTop: 40 },
  error: { fontSize: 11, lineHeight: 15, marginTop: 6 },
  unitPill: { alignSelf: 'center', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginTop: 12 },
  unitText: { fontSize: 12, fontWeight: '600' },
  pulseField: { borderWidth: 1, borderRadius: 18, padding: 15, flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  fieldHint: { fontSize: 11, marginTop: 1 },
  pulseInput: { marginLeft: 'auto', width: 54, fontSize: 18, fontWeight: '700', textAlign: 'right' },
  bpm: { fontSize: 12, marginLeft: 5 },
  preview: { borderRadius: 15, padding: 13, marginTop: 14, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 7 },
  previewDot: { width: 8, height: 8, borderRadius: 4 },
  previewText: { fontSize: 13, fontWeight: '700' },
  previewHint: { fontSize: 11, lineHeight: 16, marginLeft: 15, marginTop: 4, width: '100%' },
  sectionLabel: { fontSize: 18, fontWeight: '700', marginTop: 28, marginBottom: 16 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10 },
  chipText: { fontSize: 13, fontWeight: '700' },
  detailsToggle: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 21 },
  detailsText: { fontSize: 14, fontWeight: '700' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  checkbox: { width: 23, height: 23, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontSize: 14, fontWeight: '600' },
  notes: { minHeight: 86, borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 18, textAlignVertical: 'top', fontSize: 14 },
  saveButton: { height: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  saveText: { fontSize: 16, fontWeight: '700' },
  footerNote: { textAlign: 'center', fontSize: 11, marginTop: 12 },
});