import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BpEntry, Profile } from '@/lib/health';

const STORAGE_KEY = '@pulsewell/local-data-v1';

interface PersistedData {
  entries: BpEntry[];
  profile: Profile;
}

interface PulseWellContextValue {
  entries: BpEntry[];
  profile: Profile;
  isReady: boolean;
  addEntry: (entry: BpEntry) => Promise<void>;
  updateEntry: (entry: BpEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  clearAllData: () => Promise<void>;
}

const defaultProfile: Profile = {
  name: 'There',
  targetSystolic: 120,
  targetDiastolic: 80,
  routine: 'Morning and evening',
};

const PulseWellContext = createContext<PulseWellContextValue | null>(null);

export function PulseWellProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<BpEntry[]>([]);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as PersistedData;
          setEntries(parsed.entries ?? []);
          setProfile(parsed.profile ?? defaultProfile);
        } catch {
          // Invalid local data is ignored; the app remains usable offline.
        }
      }
      setIsReady(true);
    });
  }, []);

  const persist = async (nextEntries: BpEntry[], nextProfile = profile) => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ entries: nextEntries, profile: nextProfile }),
    );
  };

  const value = useMemo<PulseWellContextValue>(
    () => ({
      entries,
      profile,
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
      clearAllData: async () => {
        setEntries([]);
        await persist([]);
      },
    }),
    [entries, profile, isReady],
  );

  return <PulseWellContext.Provider value={value}>{children}</PulseWellContext.Provider>;
}

export function usePulseWell() {
  const context = useContext(PulseWellContext);
  if (!context) throw new Error('usePulseWell must be used inside PulseWellProvider');
  return context;
}