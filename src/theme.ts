import { useColorScheme } from 'react-native';
import type { Module } from './data/exercises';

type Tint = { bg: string; fg: string };

const light = {
  bg: '#F7F3EC',
  card: '#FFFFFF',
  text: '#22303A',
  muted: '#74808A',
  border: '#ECE6DB',
  accent: '#2F7D75',
  onAccent: '#FFFFFF',
  soft: '#E4F1EE',
  danger: '#B5483F',
  tints: {
    A: { bg: '#E4F1EE', fg: '#22695F' },
    B: { bg: '#FBEBD8', fg: '#9A5B14' },
    C: { bg: '#E6ECFA', fg: '#3B58A6' },
    D: { bg: '#F6E4F0', fg: '#8E3C77' },
    calm: { bg: '#E9E6F7', fg: '#5546A0' },
  } as Record<Module | 'calm', Tint>,
};

const dark: typeof light = {
  bg: '#12171A',
  card: '#1C2327',
  text: '#EEF1F2',
  muted: '#98A4AC',
  border: '#2A3338',
  accent: '#74C7BC',
  onAccent: '#0E1B19',
  soft: '#1F302D',
  danger: '#E58D85',
  tints: {
    A: { bg: '#1F302D', fg: '#86D3C8' },
    B: { bg: '#35291A', fg: '#F0BC7C' },
    C: { bg: '#1F2740', fg: '#9DB3F2' },
    D: { bg: '#352230', fg: '#E3A2D0' },
    calm: { bg: '#262240', fg: '#B5A9F0' },
  },
};

export type Theme = typeof light;

export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);

export const space = { xs: 6, s: 10, m: 16, l: 24, xl: 36 };
export const radius = { m: 16, l: 24, pill: 999 };
