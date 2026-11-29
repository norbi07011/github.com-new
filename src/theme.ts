import { useColorScheme } from 'react-native';

const light = {
  bg: '#F6F4EF',
  card: '#FFFFFF',
  text: '#1F2933',
  muted: '#667380',
  border: '#E2DED5',
  accent: '#2F6F6A',
  onAccent: '#FFFFFF',
  soft: '#E3EFED',
  danger: '#B4443C',
};

const dark: typeof light = {
  bg: '#14181B',
  card: '#1E2428',
  text: '#ECEFF1',
  muted: '#9AA5AE',
  border: '#2E363C',
  accent: '#6FBFB6',
  onAccent: '#0F1A19',
  soft: '#22332F',
  danger: '#E08A82',
};

export type Theme = typeof light;

export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
