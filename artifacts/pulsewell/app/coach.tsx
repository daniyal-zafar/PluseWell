import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

export default function CoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top + 10, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close Health Coach" onPress={() => router.back()} style={styles.iconButton}><Feather name="arrow-left" size={21} color={colors.navy} /></Pressable>
        <Text style={[styles.headerTitle, { color: colors.navy }]}>Health Coach</Text>
        <View style={styles.iconButton} />
      </View>
      <View style={styles.content}>
        <View style={[styles.coachIcon, { backgroundColor: colors.navy }]}><Feather name="message-circle" size={34} color={colors.teal} /></View>
        <Text style={[styles.title, { color: colors.navy }]}>Thoughtful guidance, when it is ready.</Text>
        <Text style={[styles.body, { color: colors.softInk }]}>The Coach will help you reflect on your logged readings and prepare questions for a clinician. It will never diagnose an emergency or replace professional care.</Text>
        <View style={[styles.statusCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <View style={[styles.statusDot, { backgroundColor: colors.elevated }]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.statusTitle, { color: colors.navy }]}>Coach is not connected yet</Text>
            <Text style={[styles.statusBody, { color: colors.softInk }]}>A secure AI provider must be configured by the project owner before this feature can answer questions.</Text>
          </View>
        </View>
        <View style={[styles.safety, { backgroundColor: colors.softTeal }]}>
          <Feather name="shield" size={18} color={colors.teal} />
          <Text style={[styles.safetyText, { color: colors.navy }]}>If you have chest pain, severe shortness of breath, confusion, weakness, or other urgent symptoms, call local emergency services now.</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20 },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { flex: 1, justifyContent: 'center', paddingBottom: 80 },
  coachIcon: { width: 76, height: 76, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  title: { fontSize: 29, lineHeight: 35, fontWeight: '700', letterSpacing: -0.6 },
  body: { fontSize: 15, lineHeight: 23, marginTop: 12 },
  statusCard: { borderWidth: 1, borderRadius: 19, padding: 15, flexDirection: 'row', gap: 12, marginTop: 27 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  statusTitle: { fontSize: 14, fontWeight: '700' },
  statusBody: { fontSize: 12, lineHeight: 18, marginTop: 5 },
  safety: { borderRadius: 18, padding: 15, flexDirection: 'row', gap: 10, marginTop: 12 },
  safetyText: { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '600' },
});