import { useState } from 'react';
import { Text, View } from 'react-native';
import { ExerciseCard } from '../components/ExerciseCard';
import { Body, Button, Card, Heading, Icon, Label, ProgressBar, Sheet, Title } from '../components/ui';
import {
  Exercise,
  Module,
  exerciseById,
  exercises,
  moduleNames,
  pathInfo,
  planForDay,
  tips,
} from '../data/exercises';
import { Entry, Profile, planDay, today } from '../storage';
import { radius, space, useTheme } from '../theme';

type Props = {
  profile: Profile;
  entries: Entry[];
  onOpenExercise: (e: Exercise) => void;
  onOpenWarmup: () => void;
};

export function Today({ profile, entries, onOpenExercise, onOpenWarmup }: Props) {
  const t = useTheme();
  const [showAll, setShowAll] = useState(false);

  const info = pathInfo[profile.path];
  const day = planDay(profile.startDate);
  const plan = planForDay(profile.path, day);
  const doneToday = new Set(entries.filter((e) => e.date === today()).map((e) => e.exerciseId));
  const planned = (plan?.ids ?? []).map(exerciseById).filter((e): e is Exercise => !!e);
  const doneCount = planned.filter((e) => doneToday.has(e.id)).length;
  const calm = t.tints.calm;

  return (
    <View style={{ gap: space.l }}>
      <View style={{ gap: space.s }}>
        <Label>{info.title}</Label>
        <Title>{plan ? `Dzień ${day} z ${info.days}` : 'Plan ukończony'}</Title>
        <ProgressBar value={Math.min(day, info.days) / info.days} />
        <Body muted>
          {plan
            ? `${plan.theme} · dziś ${doneCount} z ${planned.length}`
            : 'Wybieraj to, co w dzienniku obniżało napięcie.'}
        </Body>
      </View>

      <Card
        onPress={onOpenWarmup}
        label="Rozgrzewka, 1 minuta"
        style={{ backgroundColor: calm.bg, borderColor: calm.bg, flexDirection: 'row', alignItems: 'center', gap: space.m }}
      >
        <Icon name="sunny-outline" size={30} color={calm.fg} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.text, fontSize: 18, fontWeight: '700' }}>Rozgrzewka</Text>
          <Text style={{ color: t.text, opacity: 0.7, fontSize: 15 }}>Minuta przed mówieniem</Text>
        </View>
        <Icon name="play-circle" size={36} color={calm.fg} />
      </Card>

      {planned.map((e) => (
        <ExerciseCard
          key={e.id}
          exercise={e}
          done={doneToday.has(e.id)}
          onPress={() => onOpenExercise(e)}
        />
      ))}

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <Icon name="bulb-outline" size={26} color={t.accent} />
        <View style={{ flex: 1 }}>
          <Body>{tips[day % tips.length]}</Body>
        </View>
      </Card>

      <Button
        kind="secondary"
        icon="grid-outline"
        label="Wszystkie ćwiczenia"
        onPress={() => setShowAll(true)}
      />

      <Sheet
        visible={showAll}
        onClose={() => setShowAll(false)}
        header={<Heading>Wszystkie ćwiczenia</Heading>}
      >
        {(['A', 'B', 'C', 'D'] as Module[]).map((m) => (
          <View key={m} style={{ gap: space.m }}>
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: t.tints[m].bg,
                borderRadius: radius.pill,
                paddingHorizontal: 14,
                paddingVertical: 6,
              }}
            >
              <Text style={{ color: t.tints[m].fg, fontWeight: '700' }}>{moduleNames[m]}</Text>
            </View>
            {exercises
              .filter((e) => e.module === m)
              .map((e) => (
                <ExerciseCard
                  key={e.id}
                  exercise={e}
                  done={doneToday.has(e.id)}
                  onPress={() => {
                    setShowAll(false);
                    onOpenExercise(e);
                  }}
                />
              ))}
          </View>
        ))}
      </Sheet>
    </View>
  );
}
