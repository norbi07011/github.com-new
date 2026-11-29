import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, Vibration, View } from 'react-native';
import { Button, Card, H1, H2, P, Scale } from '../components/ui';
import {
  Exercise,
  PLAN_DAYS,
  exerciseById,
  exercises,
  moduleNames,
  planForDay,
  trainingRules,
} from '../data/exercises';
import { Entry, Profile, planDay, today } from '../storage';
import { useTheme } from '../theme';

type Props = {
  profile: Profile;
  entries: Entry[];
  onSave: (e: Entry) => void;
};

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Today({ profile, entries, onSave }: Props) {
  const t = useTheme();
  const [active, setActive] = useState<Exercise | null>(null);
  const [showAll, setShowAll] = useState(false);

  if (active) {
    return (
      <Session
        exercise={active}
        onCancel={() => setActive(null)}
        onDone={(e) => {
          onSave(e);
          setActive(null);
        }}
      />
    );
  }

  const day = planDay(profile.startDate);
  const plan = planForDay(day);
  const doneToday = new Set(entries.filter((e) => e.date === today()).map((e) => e.exerciseId));
  const planned = (plan?.ids ?? []).map(exerciseById).filter((e): e is Exercise => !!e);

  const row = (e: Exercise) => (
    <Pressable
      key={e.id}
      accessibilityRole="button"
      onPress={() => setActive(e)}
      style={({ pressed }) => [
        styles.row,
        { borderColor: t.border, backgroundColor: t.card, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: t.soft }]}>
        <Text style={{ color: t.accent, fontWeight: '700' }}>{e.id}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '600' }}>{e.title}</Text>
        <Text style={{ color: t.muted, fontSize: 13 }}>
          {mmss(e.seconds)} min{doneToday.has(e.id) ? ' · zrobione dziś' : ''}
        </Text>
      </View>
      <Text style={{ color: t.muted, fontSize: 20 }}>›</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <H1>{plan ? `Dzień ${day} z ${PLAN_DAYS}` : 'Plan 14 dni ukończony'}</H1>
        <P muted>
          {plan
            ? plan.theme
            : 'Wybieraj ćwiczenia według tego, co w dzienniku obniżało napięcie.'}
        </P>
      </View>

      {planned.length > 0 && (
        <View style={{ gap: 8 }}>
          <H2>Na dziś</H2>
          {planned.map(row)}
        </View>
      )}

      <Card>
        <H2>Zasady treningu</H2>
        {trainingRules.map((r) => (
          <P key={r} muted>
            • {r}
          </P>
        ))}
      </Card>

      <View style={{ gap: 8 }}>
        <Button
          kind="secondary"
          label={showAll || !plan ? 'Wszystkie ćwiczenia' : 'Wybierz inne ćwiczenie'}
          onPress={() => setShowAll((v) => !v)}
        />
        {(showAll || !plan) &&
          (['A', 'B', 'C'] as const).map((m) => (
            <View key={m} style={{ gap: 8, marginTop: 8 }}>
              <P muted>
                Moduł {m} — {moduleNames[m]}
              </P>
              {exercises.filter((e) => e.module === m).map(row)}
            </View>
          ))}
      </View>
    </View>
  );
}

function Session({
  exercise,
  onCancel,
  onDone,
}: {
  exercise: Exercise;
  onCancel: () => void;
  onDone: (e: Entry) => void;
}) {
  const t = useTheme();
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [left, setLeft] = useState(exercise.seconds);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const endsAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    // Count against the wall clock so the timer stays right when the app
    // is in the background and intervals are throttled.
    endsAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setRunning(false);
        Vibration.vibrate(400);
      }
    }, 250);
    return () => clearInterval(id);
    // `left` is read only when the timer (re)starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const finished = started && !running;

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <P muted>
          {exercise.id} · {moduleNames[exercise.module]}
        </P>
        <H1>{exercise.title}</H1>
      </View>

      <Card>
        <P>{exercise.how}</P>
      </Card>

      <Card>
        <Scale label="Napięcie przed (0–10)" value={before} onChange={setBefore} />
      </Card>

      <Card style={{ alignItems: 'center' }}>
        <Text
          accessibilityLabel={`Pozostało ${mmss(left)}`}
          style={{ color: t.text, fontSize: 56, fontWeight: '200', fontVariant: ['tabular-nums'] }}
        >
          {mmss(left)}
        </Text>
        <View style={{ alignSelf: 'stretch', gap: 8 }}>
          {left > 0 && (
            <Button
              label={running ? 'Pauza' : started ? 'Wznów' : 'Start'}
              disabled={before === null}
              onPress={() => {
                setStarted(true);
                setRunning((r) => !r);
              }}
            />
          )}
          {started && left > 0 && (
            <Button
              kind="secondary"
              label="Zakończ wcześniej"
              onPress={() => setRunning(false)}
            />
          )}
        </View>
        {before === null && <P muted>Najpierw zaznacz napięcie przed ćwiczeniem.</P>}
      </Card>

      {finished && (
        <Card>
          <Scale label="Napięcie po (0–10)" value={after} onChange={setAfter} />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Jedno zdanie: co zauważyłem?"
            placeholderTextColor={t.muted}
            multiline
            accessibilityLabel="Notatka po ćwiczeniu"
            style={[styles.input, { color: t.text, borderColor: t.border }]}
          />
          <Button
            label="Zapisz w dzienniku"
            disabled={before === null || after === null}
            onPress={() =>
              onDone({
                id: `${Date.now()}`,
                date: today(),
                exerciseId: exercise.id,
                before: before ?? 0,
                after: after ?? 0,
                note: note.trim(),
              })
            }
          />
        </Card>
      )}

      <Button kind="secondary" label="Wróć bez zapisywania" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    minHeight: 72,
    textAlignVertical: 'top',
  },
});
