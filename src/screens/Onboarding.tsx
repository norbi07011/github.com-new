import { useState } from 'react';
import { View } from 'react-native';
import { Body, Button, Choice, Dots, Icon, Sheet, Title } from '../components/ui';
import { Path, pathInfo } from '../data/exercises';
import { Goal } from '../storage';
import { space, useTheme } from '../theme';

const goals: { id: Goal; title: string; icon: string; path: Path }[] = [
  { id: 'speaking', title: 'Swobodne mówienie', icon: 'chatbubble-ellipses-outline', path: '14' },
  { id: 'freestyle', title: 'Freestyle i skojarzenia', icon: 'flash-outline', path: '30' },
  { id: 'emotions', title: 'Wydobywanie emocji i myśli', icon: 'heart-outline', path: '30' },
  { id: 'conversations', title: 'Dłuższe, naturalne rozmowy', icon: 'people-outline', path: '14' },
  { id: 'all', title: 'Wszystko po trochu', icon: 'sparkles-outline', path: '14' },
];

type Props = { onDone: (goal: Goal | null, path: Path) => void };

/** First run: welcome, one question about the goal, one about the path. */
export function Onboarding({ onDone }: Props) {
  const t = useTheme();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal | null>(null);
  const suggested = goals.find((g) => g.id === goal)?.path ?? '14';

  return (
    <Sheet
      visible
      onClose={() => onDone(goal, suggested)}
      header={<Dots count={3} index={step} />}
      footer={step === 0 ? <Button label="Dalej" onPress={() => setStep(1)} /> : null}
    >
      {step === 0 && (
        <View style={{ gap: space.l, alignItems: 'center' }}>
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: t.soft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="mic-outline" size={44} color={t.accent} />
          </View>
          <Title center>Kilka minut dziennie na swobodniejsze mówienie</Title>
          <Body center muted>
            Krótkie ćwiczenia na głos. Bez oceniania. Wszystko zostaje na twoim urządzeniu.
          </Body>
        </View>
      )}

      {step === 1 && (
        <View style={{ gap: space.m }}>
          <Title center>Co chcesz rozwijać?</Title>
          {goals.map((g) => (
            <Choice
              key={g.id}
              title={g.title}
              icon={g.icon}
              selected={goal === g.id}
              onPress={() => {
                setGoal(g.id);
                setStep(2);
              }}
            />
          ))}
        </View>
      )}

      {step === 2 && (
        <View style={{ gap: space.m }}>
          <Title center>Wybierz plan</Title>
          <Body center muted>
            Możesz go zmienić później w profilu.
          </Body>
          {(['14', '30'] as const).map((p) => (
            <Choice
              key={p}
              title={pathInfo[p].title + (p === suggested ? ' · polecany' : '')}
              subtitle={pathInfo[p].short}
              icon={p === '14' ? 'play-circle-outline' : 'flash-outline'}
              selected={p === suggested}
              onPress={() => onDone(goal, p)}
            />
          ))}
        </View>
      )}
    </Sheet>
  );
}
