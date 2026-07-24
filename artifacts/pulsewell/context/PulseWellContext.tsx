import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BpEntry, Medication, Profile, todayKey } from '@/lib/health';

const STORAGE_KEY = '@pulsewell/local-data-v1';

interface PersistedData {
  entries: BpEntry[];
  profile: Profile;
  medications?: Medication[];
  preferences?: UserPreferences;
}

export type LocaleCode =
  | 'en'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'hi'
  | 'ar'
  | 'ja'
  | 'ko'
  | 'zh'
  | 'it'
  | 'nl'
  | 'tr'
  | 'id'
  | 'sw';

export interface UserPreferences {
  locale: LocaleCode;
  onboardingComplete: boolean;
}

interface PulseWellContextValue {
  entries: BpEntry[];
  profile: Profile;
  medications: Medication[];
  preferences: UserPreferences;
  isReady: boolean;
  addEntry: (entry: BpEntry) => Promise<void>;
  updateEntry: (entry: BpEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  addMedication: (medication: Medication) => Promise<void>;
  updateMedication: (medication: Medication) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  toggleMedicationTaken: (id: string, date?: string) => Promise<void>;
  updatePreferences: (preferences: UserPreferences) => Promise<void>;
  clearAllData: () => Promise<void>;
}

const defaultProfile: Profile = {
  name: 'There',
  targetSystolic: 120,
  targetDiastolic: 80,
  routine: 'Morning and evening',
};

const defaultPreferences: UserPreferences = {
  locale: 'en',
  onboardingComplete: false,
};

const PulseWellContext = createContext<PulseWellContextValue | null>(null);

export function PulseWellProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<BpEntry[]>([]);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as PersistedData;
          setEntries(parsed.entries ?? []);
          setProfile(parsed.profile ?? defaultProfile);
          setMedications(parsed.medications ?? []);
          setPreferences({ ...defaultPreferences, ...(parsed.preferences ?? {}) });
        } catch {
          // Invalid local data is ignored; the app remains usable offline.
        }
      }
      setIsReady(true);
    });
  }, []);

  const persist = async (
    nextEntries: BpEntry[],
    nextProfile = profile,
    nextPreferences = preferences,
    nextMedications = medications,
  ) => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        entries: nextEntries,
        profile: nextProfile,
        medications: nextMedications,
        preferences: nextPreferences,
      }),
    );
  };

  const value = useMemo<PulseWellContextValue>(
    () => ({
      entries,
      profile,
      medications,
      preferences,
      isReady,
      addEntry: async (entry) => {
        const next = [entry, ...entries].sort(
          (a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime(),
        );
        setEntries(next);
        await persist(next);
      },
      updateEntry: async (entry) => {
        const next = entries
          .map((item) => (item.id === entry.id ? entry : item))
          .sort((a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime());
        setEntries(next);
        await persist(next);
      },
      deleteEntry: async (id) => {
        const next = entries.filter((entry) => entry.id !== id);
        setEntries(next);
        await persist(next);
      },
      updateProfile: async (nextProfile) => {
        setProfile(nextProfile);
        await persist(entries, nextProfile);
      },
      addMedication: async (medication) => {
        const next = [medication, ...medications];
        setMedications(next);
        await persist(entries, profile, preferences, next);
      },
      updateMedication: async (medication) => {
        const next = medications.map((item) => (item.id === medication.id ? medication : item));
        setMedications(next);
        await persist(entries, profile, preferences, next);
      },
      deleteMedication: async (id) => {
        const next = medications.filter((medication) => medication.id !== id);
        setMedications(next);
        await persist(entries, profile, preferences, next);
      },
      toggleMedicationTaken: async (id, date = todayKey()) => {
        const next = medications.map((medication) => {
          if (medication.id !== id) return medication;
          const takenDates = medication.takenDates.includes(date)
            ? medication.takenDates.filter((item) => item !== date)
            : [...medication.takenDates, date];
          return { ...medication, takenDates };
        });
        setMedications(next);
        await persist(entries, profile, preferences, next);
      },
      updatePreferences: async (nextPreferences) => {
        setPreferences(nextPreferences);
        await persist(entries, profile, nextPreferences);
      },
      clearAllData: async () => {
        setEntries([]);
        setMedications([]);
        setPreferences(defaultPreferences);
        await persist([], profile, defaultPreferences, []);
      },
    }),
    [entries, profile, medications, preferences, isReady],
  );

  return <PulseWellContext.Provider value={value}>{children}</PulseWellContext.Provider>;
}

export function usePulseWell() {
  const context = useContext(PulseWellContext);
  if (!context) throw new Error('usePulseWell must be used inside PulseWellProvider');
  return context;
}