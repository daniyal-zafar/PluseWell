import type { ColorTokens } from '@/constants/colors';

export type BpCategory = 'normal' | 'elevated' | 'stage1' | 'stage2' | 'crisis';

export type Mood = 'Calm' | 'Stressed' | 'Tired' | 'Good';

export interface BpEntry {
  id: string;
  systolic: number;
  diastolic: number;
  pulse?: number;
  measuredAt: string;
  arm: 'Left' | 'Right';
  position: 'Sitting' | 'Standing' | 'Lying';
  medicationTaken: boolean;
  mood?: Mood;
  notes?: string;
  category: BpCategory;
}

export interface Profile {
  name: string;
  targetSystolic: number;
  targetDiastolic: number;
  routine: string;
}

export interface Medication {
  id: string;
  name: string;
  dose?: string;
  schedule: string;
  takenDates: string[];
  createdAt: string;
}

export function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function classifyBloodPressure(
  systolic: number,
  diastolic: number,
): BpCategory {
  if (systolic >= 180 || diastolic >= 120) return 'crisis';
  if (systolic >= 140 || diastolic >= 90) return 'stage2';
  if (systolic >= 130 || diastolic >= 80) return 'stage1';
  if (systolic >= 120 && diastolic < 80) return 'elevated';
  return 'normal';
}

export function categoryLabel(category: BpCategory): string {
  return {
    normal: 'Normal',
    elevated: 'Elevated',
    stage1: 'Stage 1',
    stage2: 'Stage 2',
    crisis: 'Crisis range',
  }[category];
}

export function categoryColor(
  category: BpCategory,
  colors: ColorTokens,
): string {
  return colors[category] ?? colors.primary;
}

export function formatReading(entry: BpEntry): string {
  return `${entry.systolic}/${entry.diastolic}`;
}

export function formatDate(date: string, includeYear = false): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(new Date(date));
}

export function formatTime(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

export function average(entries: BpEntry[], key: 'systolic' | 'diastolic' | 'pulse'): number | null {
  const values = entries
    .map((entry) => entry[key])
    .filter((value): value is number => typeof value === 'number');
  if (!values.length) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function daysSince(date: string): number {
  return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
}