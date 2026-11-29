import { Pressable, Text, View } from 'react-native';
import { radius, space, useTheme } from '../theme';
import { Icon } from './ui';

export type Level = { value: number; label: string; hint?: string; icon?: string };

/** How tense the body feels, in words. Values stay on the 0–10 scale used in the journal. */
export const tensionLevels: Level[] = [
  { value: 0, label: 'Spokojnie', hint: 'Luźne ramiona, równy oddech', icon: 'happy-outline' },
  { value: 3, label: 'Lekkie napięcie', hint: 'Coś czuję, ale nie przeszkadza', icon: 'remove-circle-outline' },
  { value: 5, label: 'Średnie', hint: 'Wyraźnie czuję je w ciele', icon: 'ellipse-outline' },
  { value: 8, label: 'Mocne', hint: 'Ściśnięte gardło, szybki oddech', icon: 'alert-circle-outline' },
  { value: 10, label: 'Bardzo mocne', hint: 'Trudno mi się skupić', icon: 'flame-outline' },
];

/** How much something was true this week, in words. */
export const amountLevels: Level[] = [
  { value: 0, label: 'Wcale' },
  { value: 3, label: 'Trochę' },
  { value: 5, label: 'Średnio' },
  { value: 8, label: 'Dość często' },
  { value: 10, label: 'Bardzo' },
];

/** The word for a stored 0–10 value (older entries may hold any number). */
export function tensionWord(value: number): string {
  return tensionLevels.reduce((best, l) =>
    Math.abs(l.value - value) < Math.abs(best.value - value) ? l : best,
  ).label;
}

/** A short list of answers in plain words. Tapping one is the whole interaction. */
export function LevelPicker({
  levels,
  value,
  onChange,
  name,
}: {
  levels: Level[];
  value: number | null;
  onChange: (n: number) => void;
  name: string;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: space.s, alignSelf: 'stretch' }}>
      {levels.map((l) => {
        const on = value === l.value;
        return (
          <Pressable
            key={l.value}
            accessibilityRole="button"
            accessibilityLabel={`${name}: ${l.label}`}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(l.value)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.m,
              backgroundColor: on ? t.soft : t.card,
              borderColor: on ? t.accent : t.border,
              borderWidth: 1.5,
              borderRadius: radius.l,
              paddingVertical: 14,
              paddingHorizontal: space.m + 2,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            {l.icon ? <Icon name={l.icon} size={26} color={t.accent} /> : null}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: t.text, fontSize: 18, fontWeight: '600' }}>{l.label}</Text>
              {l.hint ? <Text style={{ color: t.muted, fontSize: 14 }}>{l.hint}</Text> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
