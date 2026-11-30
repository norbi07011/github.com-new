import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Path } from './data/exercises';

// Everything stays on the device. Nothing in this file talks to a network.

export type Goal = 'speaking' | 'freestyle' | 'emotions' | 'conversations' | 'all';

export type Visual = 'breath' | 'waves';

export type Sound = 'warm' | 'waves' | 'bells' | 'off';

export type Profile = {
  /** Local calendar date (YYYY-MM-DD) on which the current path started. */
  startDate: string;
  path: Path;
  goal: Goal | null;
  /** Read guided sessions aloud with the device voice. */
  voice: boolean;
  /** What a guided session shows: breathing circle or sound waves. */
  visual: Visual;
  /** Background sound in guided sessions. */
  sound: Sound;
  /** Show the time from start to first sound in recordings. Off by default. */
  measureStart: boolean;
  onboarded: boolean;
  /** Ollama model the AI trainer uses; null picks the best installed one. */
  trainerModel: string | null;
};

export type Entry = {
  id: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  exerciseId: string;
  /** Tension 0–10 before and after the exercise. */
  before: number;
  after: number;
  note: string;
};

/** One saved voice recording. The audio itself lives in recordingFiles. */
export type Sample = {
  id: string;
  date: string;
  exerciseId: string;
  seconds: number;
  /** Milliseconds from pressing record to the first sound, if it was heard. */
  firstWordMs: number | null;
  ref: string;
};

export const weeklyDimensions = [
  { id: 'start', title: 'Start', question: 'Czy łatwo było zacząć mówić?' },
  { id: 'flow', title: 'Ciągłość', question: 'Czy udawało się mówić dalej, bez poprawiania zdań?' },
  { id: 'links', title: 'Skojarzenia', question: 'Czy jedna myśl łatwo prowadziła do następnej?' },
  { id: 'courage', title: 'Odwaga', question: 'Czy udawało się mówić to, co naprawdę myślę?' },
  { id: 'depth', title: 'Rozwijanie', question: 'Czy udawało się rozwinąć myśl, a nie kończyć na jednym zdaniu?' },
  { id: 'natural', title: 'Naturalność', question: 'Czy udawało się mówić bez układania zdań w głowie?' },
] as const;

/** One conversation with the AI trainer: what was said and what it answered. */
export type Talk = {
  id: string;
  date: string;
  exerciseId: string;
  /** Seconds of actual speaking (pauses not counted), summed over all answers. */
  speechSeconds: number;
  turns: { who: 'me' | 'coach'; text: string }[];
};

export type WeeklyId = (typeof weeklyDimensions)[number]['id'];

export type Weekly = { id: string; date: string; scores: Record<WeeklyId, number> };

const PROFILE_KEY = 'hi.profile.v1';
const ENTRIES_KEY = 'hi.entries.v1';
const WEEKLY_KEY = 'hi.weekly.v1';
const SAMPLES_KEY = 'hi.samples.v1';
const TALKS_KEY = 'hi.talks.v1';

export function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Whole days from one local calendar date to another. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00`) - Date.parse(`${from}T00:00:00`)) / 86_400_000);
}

/** 1-based plan day for the given start date. */
export const planDay = (startDate: string, now: string = today()) =>
  Math.max(1, daysBetween(startDate, now) + 1);

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const freshProfile = (): Profile => ({
  startDate: today(),
  path: '14',
  goal: null,
  voice: true,
  visual: 'breath',
  sound: 'warm',
  measureStart: false,
  onboarded: false,
  trainerModel: null,
});

export async function loadProfile(): Promise<Profile> {
  const stored = await read<Partial<Profile> | null>(PROFILE_KEY, null);
  // Profiles saved by version 0.1 only have startDate; fill in the rest.
  return { ...freshProfile(), ...(stored ?? {}) };
}

export const saveProfile = (p: Profile) => AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));

export const loadEntries = () => read<Entry[]>(ENTRIES_KEY, []);
export const saveEntries = (e: Entry[]) => AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(e));

export const loadWeekly = () => read<Weekly[]>(WEEKLY_KEY, []);
export const saveWeekly = (w: Weekly[]) => AsyncStorage.setItem(WEEKLY_KEY, JSON.stringify(w));

export const loadSamples = () => read<Sample[]>(SAMPLES_KEY, []);
export const saveSamples = (s: Sample[]) => AsyncStorage.setItem(SAMPLES_KEY, JSON.stringify(s));

export const loadTalks = () => read<Talk[]>(TALKS_KEY, []);
export const saveTalks = (t: Talk[]) => AsyncStorage.setItem(TALKS_KEY, JSON.stringify(t));

export const clearAll = () =>
  AsyncStorage.multiRemove([PROFILE_KEY, ENTRIES_KEY, WEEKLY_KEY, SAMPLES_KEY, TALKS_KEY]);
