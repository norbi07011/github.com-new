import AsyncStorage from '@react-native-async-storage/async-storage';

// Everything stays on the device. Nothing in this file talks to a network.

export type Profile = {
  /** Local calendar date (YYYY-MM-DD) on which the 14-day plan started. */
  startDate: string;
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

const PROFILE_KEY = 'hi.profile.v1';
const ENTRIES_KEY = 'hi.entries.v1';

export function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 1-based plan day for the given start date. */
export function planDay(startDate: string, now: string = today()): number {
  const ms = Date.parse(`${now}T00:00:00`) - Date.parse(`${startDate}T00:00:00`);
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function loadProfile(): Promise<Profile> {
  const stored = await read<Profile | null>(PROFILE_KEY, null);
  if (stored?.startDate) return stored;
  const fresh = { startDate: today() };
  await saveProfile(fresh);
  return fresh;
}

export const saveProfile = (p: Profile) => AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));

export const loadEntries = () => read<Entry[]>(ENTRIES_KEY, []);

export const saveEntries = (e: Entry[]) => AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(e));

export const clearAll = () => AsyncStorage.multiRemove([PROFILE_KEY, ENTRIES_KEY]);
