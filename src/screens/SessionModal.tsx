import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, Vibration, View } from 'react-native';
import { Recorded, RecordingRun } from '../components/RecordingRun';
import { LevelPicker, tensionLevels } from '../components/LevelPicker';
import { Body, Button, Dots, Icon, Label, Sheet, Title } from '../components/ui';
import { Exercise, moduleIcons, moduleNames } from '../data/exercises';
import { Depth, depthNames, nextPrompt, promptLabels } from '../data/prompts';
import { Entry, today } from '../storage';
import { radius, space, useTheme } from '../theme';

type Step = 'intro' | 'before' | 'run' | 'after' | 'note';
const order: Step[] = ['intro', 'before', 'run', 'after', 'note'];

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type Props = {
  exercise: Exercise;
  /** Deep self-questions unlock in the third week. */
  allowDeep: boolean;
  onClose: () => void;
  onSave: (e: Entry, recorded: Recorded | null) => void;
};

/** One exercise, one thing per screen: intro → tension → exercise → tension → note. */
export function SessionModal({ exercise, allowDeep, onClose, onSave }: Props) {
  const t = useTheme();
  const tint = t.tints[exercise.module];
  const [step, setStep] = useState<Step>('intro');
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [depth, setDepth] = useState<Depth>('light');
  const [prompt, setPrompt] = useState(() =>
    exercise.prompt ? nextPrompt(exercise.prompt, 'light') : '',
  );
  const [recorded, setRecorded] = useState<Recorded | null>(null);
  const [left, setLeft] = useState(exercise.seconds);
  const [running, setRunning] = useState(false);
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
        setStep('after');
      }
    }, 250);
    return () => clearInterval(id);
    // `left` is read only when the timer (re)starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // Let the tapped number show as selected for a moment before moving on.
  const pickThen = (set: (n: number) => void, next: Step) => (n: number) => {
    set(n);
    setTimeout(() => setStep(next), 220);
  };

  const changeDepth = (d: Depth) => {
    setDepth(d);
    if (exercise.prompt) setPrompt(nextPrompt(exercise.prompt, d));
  };

  const save = () =>
    onSave(
      {
        id: `${Date.now()}`,
        date: today(),
        exerciseId: exercise.id,
        before: before ?? 0,
        after: after ?? 0,
        note: note.trim(),
      },
      recorded,
    );

  const footer =
    step === 'intro' ? (
      <Button label="Zaczynam" onPress={() => setStep('before')} />
    ) : step === 'run' && exercise.record ? null : step === 'run' ? (
      <>
        <Button
          label={running ? 'Pauza' : left === exercise.seconds ? 'Start' : 'Wznów'}
          icon={running ? 'pause' : 'play'}
          onPress={() => setRunning((r) => !r)}
        />
        <Button
          kind="ghost"
          label="Gotowe"
          onPress={() => {
            setRunning(false);
            setStep('after');
          }}
        />
      </>
    ) : step === 'note' ? (
      <Button label="Zapisz" icon="checkmark" onPress={save} />
    ) : null;

  return (
    <Sheet
      visible
      onClose={onClose}
      background={step === 'run' ? tint.bg : undefined}
      header={<Dots count={order.length} index={order.indexOf(step)} />}
      footer={footer}
    >
      {step === 'intro' && (
        <View style={{ gap: space.l, alignItems: 'center' }}>
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: tint.bg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={moduleIcons[exercise.module]} size={44} color={tint.fg} />
          </View>
          <Label>{moduleNames[exercise.module]}</Label>
          <Title center>{exercise.title}</Title>
          <Body center>{exercise.how}</Body>
          <Body center muted>
            Pauza jest w porządku. Nie poprawiaj się.
          </Body>
        </View>
      )}

      {step === 'before' && (
        <View style={{ gap: space.l }}>
          <Title center>Jak czuje się teraz twoje ciało?</Title>
          <Body center muted>
            Sprawdź ramiona, szczękę i oddech. Nie ma złej odpowiedzi.
          </Body>
          <LevelPicker
            name="Przed"
            levels={tensionLevels}
            value={before}
            onChange={pickThen(setBefore, 'run')}
          />
          <Body center muted>
            Zapytam jeszcze raz po ćwiczeniu. Tak zobaczysz, co ci pomaga.
          </Body>
        </View>
      )}

      {step === 'run' && (
        <View style={{ gap: space.l, alignItems: 'center' }}>
          {exercise.prompt === 'self' && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['light', 'medium', 'deep'] as const)
                .filter((d) => d !== 'deep' || allowDeep)
                .map((d) => {
                  const on = d === depth;
                  return (
                    <Pressable
                      key={d}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      onPress={() => changeDepth(d)}
                      style={{
                        backgroundColor: on ? tint.fg : t.card,
                        borderRadius: radius.pill,
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                      }}
                    >
                      <Text style={{ color: on ? t.card : t.text, fontWeight: '600' }}>
                        {depthNames[d]}
                      </Text>
                    </Pressable>
                  );
                })}
            </View>
          )}

          {exercise.prompt ? (
            <View
              style={{
                backgroundColor: t.card,
                borderRadius: radius.l,
                padding: space.l,
                gap: space.s,
                alignSelf: 'stretch',
                alignItems: 'center',
              }}
            >
              <Label>{promptLabels[exercise.prompt].title}</Label>
              <Text
                style={{ color: t.text, fontSize: 28, fontWeight: '700', textAlign: 'center' }}
              >
                {prompt}
              </Text>
              <Button
                kind="ghost"
                icon="shuffle"
                label={promptLabels[exercise.prompt].next}
                onPress={() => setPrompt(nextPrompt(exercise.prompt!, depth, prompt))}
              />
            </View>
          ) : (
            <Body center>{exercise.short}</Body>
          )}

          {exercise.steps ? (
            <View
              style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}
            >
              {exercise.steps.map((s, i) => (
                <View
                  key={s}
                  style={{
                    backgroundColor: t.card,
                    borderRadius: radius.pill,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                  }}
                >
                  <Text style={{ color: tint.fg, fontWeight: '600' }}>
                    {i + 1}. {s}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {exercise.record ? (
            <RecordingRun
              seconds={exercise.seconds}
              color={tint.fg}
              onDone={(r) => {
                setRecorded(r);
                setStep('after');
              }}
            />
          ) : (
          <Text
            accessibilityLabel={`Pozostało ${mmss(left)}`}
            style={{
              color: tint.fg,
              fontSize: 76,
              fontWeight: '200',
              fontVariant: ['tabular-nums'],
            }}
          >
            {mmss(left)}
          </Text>
          )}
        </View>
      )}

      {step === 'after' && (
        <View style={{ gap: space.l }}>
          <Title center>A teraz?</Title>
          <Body center muted>
            Jak czuje się ciało po ćwiczeniu?
          </Body>
          <LevelPicker
            name="Po"
            levels={tensionLevels}
            value={after}
            onChange={pickThen(setAfter, 'note')}
          />
        </View>
      )}

      {step === 'note' && (
        <View style={{ gap: space.l }}>
          <Title center>Co udało się zauważyć?</Title>
          <Body center muted>
            Jedno zdanie. Możesz też zostawić puste.
          </Body>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Np. łatwiej po spokojnym wydechu"
            placeholderTextColor={t.muted}
            multiline
            accessibilityLabel="Notatka po ćwiczeniu"
            style={{
              color: t.text,
              backgroundColor: t.card,
              borderColor: t.border,
              borderWidth: 1,
              borderRadius: radius.l,
              padding: space.m,
              fontSize: 17,
              minHeight: 110,
              textAlignVertical: 'top',
            }}
          />
        </View>
      )}
    </Sheet>
  );
}
