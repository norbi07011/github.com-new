import { Pressable, Text, View } from 'react-native';
import { Exercise, moduleIcons } from '../data/exercises';
import { radius, space, useTheme } from '../theme';
import { Icon } from './ui';

export const minutes = (seconds: number) => `${Math.round(seconds / 60)} min`;

export function ExerciseCard({
  exercise,
  done,
  onPress,
}: {
  exercise: Exercise;
  done?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const tint = t.tints[exercise.module];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${exercise.title}, ${minutes(exercise.seconds)}`}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: tint.bg,
        borderRadius: radius.l,
        padding: space.l,
        gap: space.m,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <Icon name={moduleIcons[exercise.module]} color={tint.fg} size={26} />
        <View style={{ flex: 1 }} />
        {done ? <Icon name="checkmark-circle" color={tint.fg} size={24} /> : null}
        <View
          style={{
            backgroundColor: t.card,
            borderRadius: radius.pill,
            paddingHorizontal: 12,
            paddingVertical: 5,
          }}
        >
          <Text style={{ color: tint.fg, fontWeight: '700', fontSize: 13 }}>
            {minutes(exercise.seconds)}
          </Text>
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text style={{ color: t.text, fontSize: 22, fontWeight: '700' }}>{exercise.title}</Text>
        <Text style={{ color: t.text, opacity: 0.75, fontSize: 16, lineHeight: 22 }}>
          {exercise.short}
        </Text>
      </View>
    </Pressable>
  );
}
