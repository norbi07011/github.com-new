import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Body, Button, Card, Heading, Icon, Label, ProgressBar, Scale, Sheet, Title } from '../components/ui';
import { Waves } from '../components/Waves';
import type { Entry, Sound, Talk } from '../storage';
import { today } from '../storage';
import { radius, space, useTheme } from '../theme';
import { REPLY_SECONDS, TrainerExercise, firstMessages, promptFor, replyMessage } from '../trainer/coach';
import { ChatMessage, chat, helperStatus, pickModel, transcribe } from '../trainer/helper';
import { MicSession, MicTick, micSupported, startMic } from '../trainer/mic';

type Props = {
  exercise: TrainerExercise;
  model: string | null;
  sound: Sound;
  onSound: (s: Sound) => void;
  onClose: () => void;
  onSave: (entry: Entry, talk: Talk) => void;
};

type Phase = 'setup' | 'write' | 'intro' | 'speak' | 'thinking' | 'coach' | 'end';

const soundFiles: Record<Exclude<Sound, 'off'>, number> = {
  warm: require('../../assets/audio/ambient-warm.wav'),
  waves: require('../../assets/audio/ambient-waves.wav'),
  bells: require('../../assets/audio/ambient-bells.wav'),
};

const sounds: { id: Sound; label: string }[] = [
  { id: 'warm', label: 'Ciepły' },
  { id: 'waves', label: 'Fale' },
  { id: 'bells', label: 'Dzwonki' },
  { id: 'off', label: 'Cisza' },
];

// Background music: softer while someone is speaking, fuller otherwise.
const VOLUME_TALK = 0.06;
const VOLUME_REST = 0.3;
// After the target is reached, finish at the next pause, or at the latest after this.
const PAUSE_TO_FINISH_S = 1.2;
const OVERTIME_S = 20;

const mmss = (s: number) => {
  const x = Math.floor(s);
  return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
};

function say(text: string, onDone?: () => void) {
  try {
    void Speech.stop();
    Speech.speak(text, {
      language: 'pl-PL',
      rate: 0.95,
      onDone,
      onStopped: undefined,
      onError: () => onDone?.(),
    });
  } catch {
    onDone?.();
  }
}

const hush = () => {
  try {
    void Speech.stop();
  } catch {
    // voice is optional
  }
};

export function TrainerModal({ exercise, model, sound, onSound, onClose, onSave }: Props) {
  const t = useTheme();
  const tint = t.tints.A;
  const [phase, setPhase] = useState<Phase>('setup');
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [written, setWritten] = useState('');
  const [prompt, setPrompt] = useState<string | null>(() => promptFor(exercise));
  const shownPrompts = useRef<string[]>([]);
  const [tick, setTick] = useState<MicTick>({ speech: 0, total: 0, speaking: false, level: 0, firstVoice: null });
  const [target, setTarget] = useState(exercise.speechSeconds);
  const [busy, setBusy] = useState<'listen' | 'think'>('listen');
  const [error, setError] = useState<string | null>(null);
  const [helperMissing, setHelperMissing] = useState(false);
  const [coachText, setCoachText] = useState('');
  const [coachSpeaking, setCoachSpeaking] = useState(false);
  const [round, setRound] = useState(0);

  const mic = useRef<MicSession | null>(null);
  const lastAudio = useRef<Blob | null>(null);
  const messages = useRef<ChatMessage[]>([]);
  const turns = useRef<Talk['turns']>([]);
  const speechTotal = useRef(0);
  const usedModel = useRef<string>(model ?? 'qwen3:14b');
  const finishing = useRef(false);
  const pad = useRef<AudioPlayer | null>(null);

  // --- background music --------------------------------------------------
  useEffect(() => {
    if (sound === 'off') return;
    try {
      const p = createAudioPlayer(soundFiles[sound]);
      p.loop = true;
      p.volume = VOLUME_REST;
      pad.current = p;
    } catch {
      // no audio: session works in silence
    }
    return () => {
      pad.current?.remove();
      pad.current = null;
    };
  }, [sound]);

  const playing = phase !== 'setup' && phase !== 'write' && phase !== 'end';
  const talking = phase === 'speak' || coachSpeaking || phase === 'intro';
  useEffect(() => {
    const p = pad.current;
    if (!p) return;
    try {
      p.volume = talking ? VOLUME_TALK : VOLUME_REST;
      if (playing) p.play();
      else p.pause();
    } catch {
      // sound is optional
    }
  }, [playing, talking, sound]);

  // --- cleanup -----------------------------------------------------------
  useEffect(
    () => () => {
      hush();
      mic.current?.cancel();
    },
    [],
  );

  // Check the helper once, so a missing helper is visible before starting.
  useEffect(() => {
    void helperStatus().then((s) => {
      if (!s || !s.ollama || !s.whisper) setHelperMissing(true);
      else usedModel.current = pickModel(s.models, model);
    });
  }, [model]);

  // --- speaking ----------------------------------------------------------
  const openMic = async (seconds: number) => {
    setTarget(seconds);
    setError(null);
    finishing.current = false;
    setTick({ speech: 0, total: 0, speaking: false, level: 0, firstVoice: null });
    try {
      mic.current = await startMic(setTick);
      setPhase('speak');
      if (prompt && !shownPrompts.current.includes(prompt)) shownPrompts.current.push(prompt);
    } catch {
      setError('Nie mam dostępu do mikrofonu. Zezwól na mikrofon w przeglądarce i spróbuj jeszcze raz.');
      setPhase(round === 0 ? 'setup' : 'coach');
    }
  };

  // Finish automatically: target reached and a natural pause, or overtime.
  const quietSince = useRef<number | null>(null);
  useEffect(() => {
    if (phase !== 'speak' || finishing.current) return;
    if (tick.speech < target) return;
    if (tick.speaking) {
      quietSince.current = null;
    } else if (quietSince.current === null) {
      quietSince.current = tick.total;
    }
    const pausedLongEnough = quietSince.current !== null && tick.total - quietSince.current >= PAUSE_TO_FINISH_S;
    if (pausedLongEnough || tick.speech >= target + OVERTIME_S) void finishSpeaking();
    // finishSpeaking reads refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, phase, target]);

  const finishSpeaking = async () => {
    if (finishing.current || !mic.current) return;
    finishing.current = true;
    const m = mic.current;
    mic.current = null;
    lastAudio.current = null;
    let result: Awaited<ReturnType<MicSession['stop']>>;
    try {
      result = await m.stop();
    } catch {
      setPhase('thinking');
      setError('Nie udało się odczytać nagrania. Spróbuj powiedzieć to jeszcze raz.');
      return;
    }
    const { audio, tick: last } = result;
    speechTotal.current += last.speech;
    lastAudio.current = audio;
    await askCoach(audio, last);
  };

  // --- coach ---------------------------------------------------------------
  const askCoach = async (audio: Blob, last: MicTick) => {
    setPhase('thinking');
    setError(null);
    try {
      setBusy('listen');
      const tr = await transcribe(audio);
      turns.current.push({ who: 'me', text: tr.text });
      setBusy('think');
      if (messages.current.length === 0) {
        messages.current = firstMessages(exercise, {
          transcript: tr.text,
          written: exercise.write ? written.trim() : undefined,
          prompts: shownPrompts.current,
          speech: last.speech,
          total: last.total,
        });
      } else {
        messages.current.push(replyMessage(tr.text));
      }
      const reply = await chat(usedModel.current, messages.current);
      messages.current.push({ role: 'assistant', content: reply });
      turns.current.push({ who: 'coach', text: reply });
      setCoachText(reply);
      setPhase('coach');
      setCoachSpeaking(true);
      say(reply, () => setCoachSpeaking(false));
    } catch (e) {
      // Drop the user turn we may have added, so a retry does not duplicate it.
      if (turns.current.length && turns.current[turns.current.length - 1].who === 'me') turns.current.pop();
      if (messages.current.length && messages.current[messages.current.length - 1].role === 'user') {
        if (messages.current.length <= 2) messages.current = [];
        else messages.current.pop();
      }
      setError(e instanceof Error ? e.message : 'Trener nie odpowiedział.');
    }
  };

  const retry = () => {
    if (lastAudio.current) void askCoach(lastAudio.current, tick);
    else void openMic(target);
  };

  // --- flow ----------------------------------------------------------------
  const begin = async () => {
    setError(null);
    // Ask for the microphone now, while the click counts as permission.
    if (!micSupported()) {
      setError('Sesje z trenerem działają na razie w przeglądarce na komputerze.');
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((x) => x.stop());
    } catch {
      setError('Nie mam dostępu do mikrofonu. Zezwól na mikrofon w przeglądarce.');
      return;
    }
    if (exercise.write) {
      setPhase('write');
      return;
    }
    startIntro();
  };

  const startIntro = () => {
    setPhase('intro');
    const text = prompt ? `${exercise.intro} ${introPromptLine(exercise, prompt)}` : exercise.intro;
    say(text, () => void openMic(exercise.speechSeconds));
  };

  const answerCoach = () => {
    hush();
    setCoachSpeaking(false);
    setRound((r) => r + 1);
    void openMic(REPLY_SECONDS);
  };

  const finishAll = () => {
    hush();
    mic.current?.cancel();
    mic.current = null;
    setCoachSpeaking(false);
    setPhase('end');
  };

  const save = () => {
    const id = `${Date.now()}`;
    const firstCoach = turns.current.find((x) => x.who === 'coach')?.text ?? '';
    const a = after ?? before ?? 5;
    onSave(
      {
        id,
        date: today(),
        exerciseId: exercise.exerciseId,
        before: before ?? a,
        after: a,
        note: firstCoach ? `Trener: ${firstCoach.slice(0, 160)}${firstCoach.length > 160 ? '…' : ''}` : '',
      },
      {
        id,
        date: today(),
        exerciseId: exercise.exerciseId,
        speechSeconds: Math.round(speechTotal.current),
        turns: turns.current,
      },
    );
  };

  const close = () => {
    hush();
    mic.current?.cancel();
    onClose();
  };

  // --- view ----------------------------------------------------------------
  const footer = (() => {
    switch (phase) {
      case 'setup':
        return <Button label="Zaczynamy" icon="play" onPress={() => void begin()} />;
      case 'write':
        return (
          <Button label="Dalej: przeczytaj na głos" icon="arrow-forward" disabled={written.trim().length < 10} onPress={startIntro} />
        );
      case 'intro':
        return (
          <Button
            kind="secondary"
            label="Pomiń wprowadzenie"
            onPress={() => {
              hush();
              void openMic(exercise.speechSeconds);
            }}
          />
        );
      case 'speak':
        return (
          <Button
            kind={tick.speech >= 5 ? 'primary' : 'secondary'}
            label="Skończyłem"
            icon="checkmark"
            onPress={() => void finishSpeaking()}
          />
        );
      case 'thinking':
        return error ? (
          <>
            <Button label="Spróbuj jeszcze raz" icon="refresh" onPress={retry} />
            <Button kind="ghost" label="Zakończ bez trenera" onPress={finishAll} />
          </>
        ) : null;
      case 'coach':
        return (
          <>
            <Button label={`Odpowiedz (${REPLY_SECONDS / 60} min mówienia)`} icon="mic" onPress={answerCoach} />
            <Button kind="ghost" label="Zakończ na dziś" onPress={finishAll} />
          </>
        );
      case 'end':
        return <Button label="Zapisz w dzienniku" icon="checkmark" disabled={after === null} onPress={save} />;
    }
  })();

  return (
    <Sheet
      visible
      onClose={close}
      background={tint.bg}
      header={
        phase === 'speak' ? (
          <ProgressBar value={tick.speech / target} color={tint.fg} />
        ) : (
          <Label>{exercise.title}</Label>
        )
      }
      footer={footer}
    >
      {phase === 'setup' && (
        <View style={{ gap: space.l }}>
          <View style={{ gap: space.s }}>
            <Title center>{exercise.title}</Title>
            <Body center muted>
              {exercise.short} Trener poprowadzi cię głosem i odpowie na to, co powiesz.
            </Body>
          </View>
          {helperMissing && (
            <Card style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
              <Icon name="alert-circle-outline" size={26} color={t.danger} />
              <View style={{ flex: 1 }}>
                <Body>Pomocnik AI nie działa. Uruchom plik start.bat w folderze aplikacji i otwórz sesję jeszcze raz.</Body>
              </View>
            </Card>
          )}
          <View style={{ gap: space.s }}>
            <Heading>Jakie masz teraz napięcie?</Heading>
            <Body muted>0 to pełny spokój, 10 to bardzo duże napięcie. Możesz pominąć.</Body>
            <Scale value={before} onChange={setBefore} name="Napięcie przed" />
          </View>
          <View style={{ gap: space.s }}>
            <Heading>Muzyka w tle</Heading>
            <Chips value={sound} onChange={onSound} color={tint.fg} />
          </View>
          {error && <Body muted>{error}</Body>}
        </View>
      )}

      {phase === 'write' && (
        <View style={{ gap: space.m }}>
          <Title>Napisz 2–3 zdania</Title>
          <Body muted>O czymś, co cię ostatnio zajmuje. Potem przeczytasz to na głos i powiesz po swojemu.</Body>
          <TextInput
            accessibilityLabel="Twoje zdania"
            multiline
            autoFocus
            value={written}
            onChangeText={setWritten}
            placeholder="Ostatnio myślę o…"
            placeholderTextColor={t.muted}
            style={{
              minHeight: 140,
              backgroundColor: t.card,
              color: t.text,
              borderRadius: radius.m,
              borderWidth: 1,
              borderColor: t.border,
              padding: space.m,
              fontSize: 18,
              lineHeight: 26,
              textAlignVertical: 'top',
            }}
          />
        </View>
      )}

      {phase === 'intro' && (
        <View style={{ alignItems: 'center', gap: space.l }}>
          <Waves color={tint.fg} level="speak" />
          <Body center muted>
            Trener mówi. Za chwilę włączy się mikrofon.
          </Body>
          {prompt && <PromptCard exercise={exercise} prompt={prompt} />}
        </View>
      )}

      {phase === 'speak' && (
        <View style={{ alignItems: 'center', gap: space.l }}>
          <Waves color={tint.fg} level={tick.speaking ? 'speak' : 'rest'} />
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text
              accessibilityLabel={`Czas mówienia ${mmss(tick.speech)} z ${mmss(target)}`}
              style={{ color: t.text, fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'] }}
            >
              {mmss(Math.min(tick.speech, target))}
            </Text>
            <Body center muted>
              {tick.speech >= target ? 'Gotowe. Dokończ myśl.' : `z ${mmss(target)} mówienia · pauzy się nie liczą`}
            </Body>
          </View>
          {exercise.write && round === 0 ? (
            <Card style={{ width: '100%' }}>
              <Body>{written}</Body>
              <Body muted>Przeczytaj, a potem powiedz to samo własnymi słowami.</Body>
            </Card>
          ) : round === 0 && prompt ? (
            <PromptCard
              exercise={exercise}
              prompt={prompt}
              onNext={
                exercise.prompt === 'opener'
                  ? () => {
                      const n = promptFor(exercise, prompt);
                      if (n) {
                        setPrompt(n);
                        shownPrompts.current.push(n);
                      }
                    }
                  : undefined
              }
            />
          ) : round > 0 ? (
            <Card style={{ width: '100%' }}>
              <Body muted>{coachText}</Body>
            </Card>
          ) : null}
          <Body center muted>
            Nie wiesz, co powiedzieć? Powiedz to na głos.
          </Body>
        </View>
      )}

      {phase === 'thinking' && (
        <View style={{ alignItems: 'center', gap: space.l }}>
          {error ? (
            <>
              <Icon name="cloud-offline-outline" size={44} color={t.danger} />
              <Body center>{error}</Body>
              <Body center muted>
                Sprawdź, czy okno „Pomocnik AI” jest otwarte. Nagranie czeka, nic nie zginęło.
              </Body>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color={tint.fg} />
              <Body center muted>
                {busy === 'listen' ? 'Trener słucha nagrania…' : 'Trener zastanawia się nad odpowiedzią…'}
              </Body>
            </>
          )}
        </View>
      )}

      {phase === 'coach' && (
        <View style={{ gap: space.l }}>
          <View style={{ alignItems: 'center' }}>
            <Waves color={tint.fg} level={coachSpeaking ? 'speak' : 'rest'} />
          </View>
          <Card>
            <Label>Trener</Label>
            <Text style={{ color: t.text, fontSize: 20, lineHeight: 30 }}>{coachText}</Text>
          </Card>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={coachSpeaking ? 'Zatrzymaj głos trenera' : 'Przeczytaj jeszcze raz'}
            onPress={() => {
              if (coachSpeaking) {
                hush();
                setCoachSpeaking(false);
              } else {
                setCoachSpeaking(true);
                say(coachText, () => setCoachSpeaking(false));
              }
            }}
            style={{ flexDirection: 'row', gap: 8, alignSelf: 'center', alignItems: 'center' }}
          >
            <Icon name={coachSpeaking ? 'stop-circle-outline' : 'volume-high-outline'} size={22} color={tint.fg} />
            <Text style={{ color: tint.fg, fontWeight: '600' }}>
              {coachSpeaking ? 'Zatrzymaj głos' : 'Przeczytaj jeszcze raz'}
            </Text>
          </Pressable>
          {error && <Body muted>{error}</Body>}
        </View>
      )}

      {phase === 'end' && (
        <View style={{ gap: space.l }}>
          <View style={{ gap: space.s }}>
            <Title center>Dobra robota</Title>
            <Body center muted>
              Dziś mówiłeś łącznie {mmss(speechTotal.current)}. Liczyło się to, że zacząłeś, nie tempo.
            </Body>
          </View>
          <View style={{ gap: space.s }}>
            <Heading>Jakie masz napięcie teraz?</Heading>
            <Scale value={after} onChange={setAfter} name="Napięcie po" />
          </View>
        </View>
      )}
    </Sheet>
  );
}

function introPromptLine(ex: TrainerExercise, prompt: string) {
  if (ex.prompt === 'object') return `Jeśli nie masz nic pod ręką, mów o tym: ${prompt}.`;
  if (ex.prompt === 'topic') return `Twój temat to: ${prompt}.`;
  return `Pierwszy początek zdania: ${prompt}`;
}

function PromptCard({ exercise, prompt, onNext }: { exercise: TrainerExercise; prompt: string; onNext?: () => void }) {
  const t = useTheme();
  const label = exercise.prompt === 'object' ? 'Przedmiot' : exercise.prompt === 'topic' ? 'Temat' : 'Początek zdania';
  return (
    <Card style={{ width: '100%', alignItems: 'center' }}>
      <Label>{label}</Label>
      <Text style={{ color: t.text, fontSize: 26, fontWeight: '700', textAlign: 'center' }}>{prompt}</Text>
      {onNext && (
        <Pressable accessibilityRole="button" accessibilityLabel="Następny początek zdania" onPress={onNext} hitSlop={10}>
          <Text style={{ color: t.accent, fontWeight: '700', marginTop: 6 }}>Następny →</Text>
        </Pressable>
      )}
    </Card>
  );
}

function Chips({ value, onChange, color }: { value: Sound; onChange: (s: Sound) => void; color: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {sounds.map((x) => {
        const on = x.id === value;
        return (
          <Pressable
            key={x.id}
            accessibilityRole="button"
            accessibilityLabel={`Muzyka: ${x.label}`}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(x.id)}
            style={{
              backgroundColor: on ? color : t.card,
              borderRadius: radius.pill,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <Text style={{ color: on ? t.card : t.text, fontWeight: '600' }}>{x.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
