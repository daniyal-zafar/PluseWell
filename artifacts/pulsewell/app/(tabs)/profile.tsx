import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { localeOptions } from '@/lib/i18n';
import { BrandMark } from '@/components/BrandMark';

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, entries, preferences, updatePreferences, clearAllData } = usePulseWell();
  const [name, setName] = useState(profile.name === 'There' ? '' : profile.name);
  const [target, setTarget] = useState(String(profile.targetSystolic));
  const [saved, setSaved] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const save = async () => {
    const targetValue = Number(target);
    if (!name.trim() || !Number.isInteger(targetValue) || targetValue < 80 || targetValue > 200) {
      Alert.alert('Check your details', 'Add your name and a target systolic between 80 and 200.');
      return;
    }
    await updateProfile({ ...profile, name: name.trim(), targetSystolic: targetValue });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const clear = () => Alert.alert('Clear local data?', 'This removes your readings and profile from this device. This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear data', style: 'destructive', onPress: () => void clearAllData() },
  ]);

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: insets.bottom + 100, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.kicker, { color: colors.teal }]}>YOUR SPACE</Text>
          <Text style={[styles.title, { color: colors.navy }]}>Profile & settings</Text>
        </View>
        <BrandMark compact />
      </View>
      <View style={[styles.profileCard, { backgroundColor: colors.navy }]}>
        <View style={[styles.avatar, { backgroundColor: colors.teal }]}><Text style={styles.avatarText}>{(name.trim()[0] ?? 'P').toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.profileName}>{name.trim() || 'Your profile'}</Text><Text style={styles.profileMeta}>{entries.length} {entries.length === 1 ? 'reading' : 'readings'} saved on this device</Text></View>
        <Feather name="edit-3" size={19} color="#8DDDD4" />
      </View>
      <Text style={[styles.sectionTitle, { color: colors.navy }]}>Personal details</Text>
      <View style={[styles.formCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[styles.label, { color: colors.softInk }]}>FIRST NAME OR NICKNAME</Text>
        <TextInput value={name} onChangeText={setName} placeholder="How should we greet you?" placeholderTextColor={colors.softInk} style={[styles.input, { color: colors.navy, borderColor: colors.border }]} />
        <Text style={[styles.label, { color: colors.softInk }]}>PERSONAL SYSTOLIC TARGET</Text>
        <View style={styles.inputWithUnit}><TextInput value={target} onChangeText={setTarget} keyboardType="number-pad" style={[styles.targetInput, { color: colors.navy }]} /><Text style={[styles.unit, { color: colors.softInk }]}>mmHg</Text></View>
        <Text style={[styles.helper, { color: colors.softInk }]}>Use the target your clinician has recommended for you.</Text>
        <Pressable accessibilityRole="button" onPress={() => void save()} style={({ pressed }) => [styles.save, { backgroundColor: colors.teal, opacity: pressed ? 0.8 : 1 }]}><Text style={styles.saveText}>{saved ? 'Saved' : 'Save details'}</Text></Pressable>
      </View>
      <Text style={[styles.sectionTitle, { color: colors.navy }]}>About PulseWell</Text>
      <View style={[styles.infoRow, { borderColor: colors.border, backgroundColor: colors.card }]}><View style={[styles.infoIcon, { backgroundColor: colors.softTeal }]}><Feather name="shield" size={18} color={colors.teal} /></View><View style={{ flex: 1 }}><Text style={[styles.infoTitle, { color: colors.navy }]}>Private by default</Text><Text style={[styles.infoBody, { color: colors.softInk }]}>Your first readings stay on this device. Cloud backup and care sharing can be added when you choose.</Text></View></View>
      <View style={[styles.infoRow, { borderColor: colors.border, backgroundColor: colors.card }]}><View style={[styles.infoIcon, { backgroundColor: colors.paleBlue }]}><Feather name="info" size={18} color={colors.navy} /></View><View style={{ flex: 1 }}><Text style={[styles.infoTitle, { color: colors.navy }]}>Health information</Text><Text style={[styles.infoBody, { color: colors.softInk }]}>PulseWell is an educational wellness tool, not a diagnostic device or a replacement for medical care.</Text></View></View>
      <Text style={[styles.sectionTitle, { color: colors.navy }]}>Preferences</Text>
      <Pressable accessibilityRole="button" onPress={() => setLanguageOpen(true)} style={({ pressed }) => [styles.preferenceRow, { borderColor: colors.border, backgroundColor: colors.card, opacity: pressed ? 0.75 : 1 }]}>
        <View style={[styles.infoIcon, { backgroundColor: colors.softTeal }]}><Feather name="globe" size={18} color={colors.teal} /></View>
        <View style={{ flex: 1 }}><Text style={[styles.infoTitle, { color: colors.navy }]}>Language</Text><Text style={[styles.infoBody, { color: colors.softInk }]}>{localeOptions.find((option) => option.code === preferences.locale)?.nativeLabel ?? 'English'}</Text></View>
        <Feather name="chevron-right" size={18} color={colors.softInk} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={clear} style={({ pressed }) => [styles.clearButton, { opacity: pressed ? 0.7 : 1 }]}><Feather name="trash-2" size={16} color={colors.destructive} /><Text style={[styles.clearText, { color: colors.destructive }]}>Clear local data</Text></Pressable>
      <Modal visible={languageOpen} animationType="slide" transparent onRequestClose={() => setLanguageOpen(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: 'rgba(21,43,69,0.42)' }]}>
          <View style={[styles.languageSheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + 18 }]}>
            <View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: colors.navy }]}>Choose your language</Text><Pressable accessibilityRole="button" accessibilityLabel="Close language picker" onPress={() => setLanguageOpen(false)} style={styles.closeButton}><Feather name="x" size={21} color={colors.navy} /></Pressable></View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {localeOptions.map((option) => {
                const selected = option.code === preferences.locale;
                return <Pressable key={option.code} onPress={() => { void updatePreferences({ ...preferences, locale: option.code }); setLanguageOpen(false); }} style={({ pressed }) => [styles.localeRow, { borderColor: selected ? colors.teal : colors.border, backgroundColor: selected ? colors.softTeal : colors.card, opacity: pressed ? 0.75 : 1 }]}><View><Text style={[styles.localeNative, { color: colors.navy }]}>{option.nativeLabel}</Text><Text style={[styles.localeLabel, { color: colors.softInk }]}>{option.label}</Text></View>{selected ? <Feather name="check" size={18} color={colors.teal} /> : null}</Pressable>;
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  title: { fontSize: 29, fontWeight: '700', letterSpacing: -0.8, marginTop: 7 },
  profileCard: { borderRadius: 24, padding: 19, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 28 },
  avatar: { width: 48, height: 48, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  profileName: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  profileMeta: { color: '#C9D8E8', fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  formCard: { borderWidth: 1, borderRadius: 22, padding: 18, marginBottom: 25 },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8 },
  input: { height: 49, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 15, marginBottom: 18 },
  inputWithUnit: { borderWidth: 1, borderColor: '#DCE5EC', borderRadius: 14, height: 49, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  targetInput: { flex: 1, fontSize: 16 },
  unit: { fontSize: 13 },
  helper: { fontSize: 12, lineHeight: 17 },
  save: { height: 49, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  infoRow: { borderWidth: 1, borderRadius: 20, padding: 16, flexDirection: 'row', gap: 12, marginBottom: 10 },
  preferenceRow: { borderWidth: 1, borderRadius: 20, padding: 14, flexDirection: 'row', gap: 12, marginBottom: 25, alignItems: 'center' },
  infoIcon: { width: 37, height: 37, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  infoTitle: { fontSize: 15, fontWeight: '700' },
  infoBody: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  clearButton: { alignSelf: 'center', flexDirection: 'row', gap: 7, alignItems: 'center', paddingVertical: 22 },
  clearText: { fontSize: 14, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  languageSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 20, maxHeight: '78%' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sheetTitle: { fontSize: 21, fontWeight: '700' },
  closeButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  localeRow: { minHeight: 62, borderRadius: 16, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 10, marginBottom: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  localeNative: { fontSize: 15, fontWeight: '700' },
  localeLabel: { fontSize: 12, marginTop: 3 },
});