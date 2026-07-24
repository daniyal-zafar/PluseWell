import React, { useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { usePulseWell, type LocaleCode } from '@/context/PulseWellContext';
import { localeDirection, localeOptions, translate } from '@/lib/i18n';

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { preferences, profile, updatePreferences, updateProfile, isReady } = usePulseWell();
  const [step, setStep] = useState(0);
  const [locale, setLocale] = useState<LocaleCode>(preferences.locale);
  const [name, setName] = useState(profile.name === 'There' ? '' : profile.name);
  const direction = localeDirection(locale);
  const copy = useMemo(() => (key: Parameters<typeof translate>[1]) => translate(locale, key), [locale]);

  if (!isReady) return <View style={[styles.loading, { backgroundColor: colors.navy }]} />;

  const continueToLanguage = () => setStep(1);
  const continueToProfile = () => setStep(2);
  const finish = async () => {
    await updateProfile({ ...profile, name: name.trim() || 'There' });
    await updatePreferences({ locale, onboardingComplete: true });
    router.replace('/');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.navy }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topRow}>
          <View style={styles.logoBadge}>
            <Feather name="activity" size={22} color={colors.navy} />
          </View>
          <Text style={styles.stepText}>{step + 1} / 3</Text>
        </View>

        {step === 0 ? (
          <View style={styles.hero}>
            <View style={[styles.heroSymbol, { backgroundColor: colors.teal }]}>
              <Feather name="heart" size={44} color={colors.navy} />
              <View style={styles.pulseLine}><Feather name="activity" size={28} color={colors.navy} /></View>
            </View>
            <Text style={styles.eyebrow}>PULSEWELL</Text>
            <Text style={styles.title}>{copy('welcomeTitle')}</Text>
            <Text style={styles.body}>{copy('welcomeBody')}</Text>
            <View style={styles.featureList}>
              {[
                ['activity', 'Track readings in under a minute'],
                ['bar-chart-2', 'See patterns, not just numbers'],
                ['shield', 'Keep your health data private by default'],
              ].map(([icon, label]) => (
                <View key={label} style={styles.feature}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.softTeal }]}>
                    <Feather name={icon as 'activity'} size={17} color={colors.teal} />
                  </View>
                  <Text style={styles.featureText}>{label}</Text>
                </View>
              ))}
            </View>
            <Pressable testID="onboarding-start" onPress={continueToLanguage} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.teal, opacity: pressed ? 0.8 : 1 }]}>
              <Text style={[styles.primaryButtonText, { color: colors.navy }]}>{copy('getStarted')}</Text>
              <Feather name="arrow-right" size={19} color={colors.navy} />
            </Pressable>
          </View>
        ) : step === 1 ? (
          <View style={{ direction }}>
            <Text style={[styles.eyebrow, { textAlign: direction === 'rtl' ? 'right' : 'left' }]}>PULSEWELL</Text>
            <Text style={[styles.title, { textAlign: direction === 'rtl' ? 'right' : 'left' }]}>{copy('chooseLanguage')}</Text>
            <Text style={[styles.body, { textAlign: direction === 'rtl' ? 'right' : 'left' }]}>{copy('languageBody')}</Text>
            <View style={styles.languageGrid}>
              {localeOptions.map((option) => {
                const selected = option.code === locale;
                return (
                  <Pressable
                    key={option.code}
                    testID={`locale-${option.code}`}
                    onPress={() => setLocale(option.code)}
                    style={({ pressed }) => [styles.languageOption, { backgroundColor: selected ? colors.teal : colors.card, borderColor: selected ? colors.teal : colors.border, opacity: pressed ? 0.75 : 1 }]}
                  >
                    <Text style={[styles.languageNative, { color: selected ? colors.navy : colors.navy }]}>{option.nativeLabel}</Text>
                    <Text style={[styles.languageEnglish, { color: selected ? colors.navy : colors.softInk }]}>{option.label}</Text>
                    {selected ? <Feather name="check" size={17} color={colors.navy} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <Pressable onPress={continueToProfile} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.teal, opacity: pressed ? 0.8 : 1 }]}>
              <Text style={[styles.primaryButtonText, { color: colors.navy }]}>{copy('continue')}</Text>
              <Feather name="arrow-right" size={19} color={colors.navy} />
            </Pressable>
          </View>
        ) : (
          <View style={{ direction }}>
            <Text style={[styles.eyebrow, { textAlign: direction === 'rtl' ? 'right' : 'left' }]}>PULSEWELL</Text>
            <Text style={[styles.title, { textAlign: direction === 'rtl' ? 'right' : 'left' }]}>{copy('profileTitle')}</Text>
            <Text style={[styles.body, { textAlign: direction === 'rtl' ? 'right' : 'left' }]}>{copy('profileBody')}</Text>
            <View style={styles.profileForm}>
              <Text style={[styles.label, { color: colors.teal, textAlign: direction === 'rtl' ? 'right' : 'left' }]}>{copy('nameLabel')}</Text>
              <TextInput
                autoFocus
                value={name}
                onChangeText={setName}
                placeholder={copy('namePlaceholder')}
                placeholderTextColor={colors.softInk}
                style={[styles.input, { color: colors.navy, borderColor: colors.border, textAlign: direction === 'rtl' ? 'right' : 'left' }]}
              />
            </View>
            <View style={[styles.notice, { backgroundColor: colors.card }]}>
              <Feather name="info" size={18} color={colors.teal} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.noticeTitle, { color: colors.navy }]}>{copy('medicalNotice')}</Text>
                <Text style={[styles.noticeBody, { color: colors.softInk }]}>{copy('medicalBody')}</Text>
              </View>
            </View>
            <Pressable testID="onboarding-finish" onPress={() => void finish()} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.teal, opacity: pressed ? 0.8 : 1 }]}>
              <Text style={[styles.primaryButtonText, { color: colors.navy }]}>{copy('getStarted')}</Text>
              <Feather name="check" size={19} color={colors.navy} />
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { flex: 1 },
  content: { paddingHorizontal: 24, flexGrow: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 },
  logoBadge: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  stepText: { color: '#C9D8E8', fontSize: 13, fontWeight: '600' },
  hero: { flex: 1, justifyContent: 'center' },
  heroSymbol: { width: 116, height: 116, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 38 },
  pulseLine: { position: 'absolute', bottom: 16, right: 15, transform: [{ rotate: '-8deg' }] },
  eyebrow: { color: '#8DDDD4', fontSize: 11, letterSpacing: 2, fontWeight: '700', marginBottom: 12 },
  title: { color: '#FFFFFF', fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -1, maxWidth: 350 },
  body: { color: '#C9D8E8', fontSize: 16, lineHeight: 24, marginTop: 15, maxWidth: 350 },
  featureList: { gap: 14, marginTop: 34, marginBottom: 32 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  featureText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  primaryButton: { minHeight: 56, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 26, paddingHorizontal: 20 },
  primaryButtonText: { fontSize: 16, fontWeight: '700' },
  languageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 30 },
  languageOption: { width: '48%', minHeight: 70, borderWidth: 1, borderRadius: 17, padding: 13, justifyContent: 'center', position: 'relative' },
  languageNative: { fontSize: 15, fontWeight: '700' },
  languageEnglish: { fontSize: 11, marginTop: 4 },
  profileForm: { marginTop: 34 },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginBottom: 9 },
  input: { height: 54, backgroundColor: '#FFFFFF', borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, fontSize: 16 },
  notice: { flexDirection: 'row', gap: 11, borderRadius: 18, padding: 15, marginTop: 18 },
  noticeTitle: { fontSize: 14, fontWeight: '700' },
  noticeBody: { fontSize: 12, lineHeight: 18, marginTop: 4 },
});