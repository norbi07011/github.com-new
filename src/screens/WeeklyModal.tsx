import { useState } from 'react';
import { View } from 'react-native';
import { LevelPicker, amountLevels } from '../components/LevelPicker';
import { Body, Dots, Label, Sheet, Title } from '../components/ui';
import { Weekly, WeeklyId, today, weeklyDimensions } from '../storage';
import { space } from '../theme';

type Props = { onClose: () => void; onSave: (w: Weekly) => void };

/** Six questions, one per screen; tapping a number moves on. */
export function WeeklyModal({ onClose, onSave }: Props) {
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<Partial<Record<WeeklyId, number>>>({});
  const dim = weeklyDimensions[index];

  const pick = (n: number) => {
    const next = { ...scores, [dim.id]: n };
    setScores(next);
    setTimeout(() => {
      if (index + 1 < weeklyDimensions.length) setIndex(index + 1);
      else onSave({ id: `${Date.now()}`, date: today(), scores: next as Record<WeeklyId, number> });
    }, 220);
  };

  return (
    <Sheet
      visible
      onClose={onClose}
      header={<Dots count={weeklyDimensions.length} index={index} />}
    >
      <View style={{ gap: space.l, alignItems: 'center' }}>
        <Label>{dim.title}</Label>
        <Title center>{dim.question}</Title>
        <Body center muted>
          Pomyśl o ostatnim tygodniu.
        </Body>
        <LevelPicker
          name={dim.title}
          levels={amountLevels}
          value={scores[dim.id] ?? null}
          onChange={pick}
        />
      </View>
    </Sheet>
  );
}
