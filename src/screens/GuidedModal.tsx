import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { Body, Button, Icon, ProgressBar, Sheet, Title } from '../components/ui';
import { Waves } from '../components/Waves';
import { GuidedSession, sayLength, sessionLength, stepLength } from '../data/guided';
import type { Visual } from '../storage';
import { radius, space, useTheme } from '../theme';

type Props = {
  session: GuidedSession;
  voice: boolean;
  /** Play the soft background sound. */
  music: boolean;
  visual: Visual;
  onVisual: (v: Visual) => void;
  onClose: () => void;
};

const visuals: { id: Visual; label: string }[] = [
  { id: 'breath', label: 'Oddech' },
  { id: 'waves', label: 'Fale' },
];

const stopVoice = () => {
  try {
    void Speech.stop();
  } catch {
    // Speech is optional; the text is always on screen.
  }
};

/** Voice-led session: one instruction, a pause to follow it, then the next. */
// Quieter while the voice speaks, fuller in the pause.
const VOLUME_SPEAK = 0.12;
const VOLUME_REST = 0.4;

export function GuidedModal({ session, voice, music, visual, onVisual, onClose }: Props) {
  const t = useTheme();
  const tint = t.tints.calm;
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(stepLength(session.steps[0]));
  const [done, setDone] = useState(false);
  const endsAt = useRef(0);
  const breath = useRef(new Animated.Value(0)).current;
  const clip = useRef<AudioPlayer | null>(null);

  const stopClip = () => {
    clip.current?.remove();
    clip.current = null;
  };

  const step = session.steps[index];
  const total = sessionLength(session);
  const before = session.steps.slice(0, index).reduce((s, x) => s + stepLength(x), 0);
  const elapsed = done ? total : before + (stepLength(step) - left);

  // Slow breathing circle: in for four seconds, out for six.
  useEffect(() => {
    if (!running) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [running, breath]);

  // Say each instruction once, when its step begins.
  useEffect(() => {
    if (!running || !voice) return;
    if (left !== stepLength(step)) return; // resumed mid-step: do not repeat
    try {
      if (step.audio) {
        // A recorded clip for this step.
        clip.current?.remove();
        const c = createAudioPlayer(step.audio);
        clip.current = c;
        c.play();
      } else {
        Speech.speak(step.say, { language: 'pl-PL', rate: 0.9 });
      }
    } catch {
      // No voice on this device: the text on screen is enough.
    }
    // Speak only on step change or (re)start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, running, voice]);

  useEffect(() => {
    if (!running) return;
    endsAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s > 0) return;
      clearInterval(id);
      if (index + 1 < session.steps.length) {
        setLeft(stepLength(session.steps[index + 1]));
        setIndex(index + 1);
      } else {
        setRunning(false);
        setDone(true);
      }
    }, 250);
    return () => clearInterval(id);
    // `left` is read only when a step starts or the session resumes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, index]);

  useEffect(
    () => () => {
      stopVoice();
      stopClip();
    },
    [],
  );

  // Background sound: one looping file, started by the Start button.
  const pad = useRef<AudioPlayer | null>(null);
  useEffect(() => {
    if (!music) return;
    try {
      const p = createAudioPlayer(require('../../assets/audio/pad.wav'));
      p.loop = true;
      p.volume = VOLUME_SPEAK;
      pad.current = p;
    } catch {
      // No audio on this device: the session works in silence.
    }
    return () => {
      pad.current?.remove();
      pad.current = null;
    };
  }, [music]);

  const speakingNow = running && stepLength(step) - left < sayLength(step);
  useEffect(() => {
    const p = pad.current;
    if (!p) return;
    try {
      p.volume = speakingNow ? VOLUME_SPEAK : VOLUME_REST;
      if (running && !done) p.play();
      else p.pause();
    } catch {
      // Ignore: sound is optional.
    }
  }, [running, done, speakingNow]);

  const close = () => {
    stopVoice();
    stopClip();
    onClose();
  };

  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  // The bars are lively while the instruction is being read, calm in the pause.
  const speaking = speakingNow;
  const level = !running ? 'idle' : speaking ? 'speak' : 'rest';

  return (
    <Sheet
      visible
      onClose={close}
      background={tint.bg}
      header={<ProgressBar value={elapsed / total} color={tint.fg} />}
      footer={
        done ? (
          <Button label="Zamknij" onPress={close} />
        ) : (
          <Button
            label={running ? 'Pauza' : started ? 'Wznów' : 'Start'}
            icon={running ? 'pause' : 'play'}
            onPress={() => {
              if (running) {
                stopVoice();
                stopClip();
              }
              setStarted(true);
              setRunning((r) => !r);
            }}
          />
        )
      }
    >
      <View style={{ alignItems: 'center', gap: space.xl }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {visuals.map((v) => {
            const on = v.id === visual;
            return (
              <Pressable
                key={v.id}
                accessibilityRole="button"
                accessibilityLabel={`Widok: ${v.label}`}
                accessibilityState={{ selected: on }}
                onPress={() => onVisual(v.id)}
                style={{
                  backgroundColor: on ? tint.fg : t.card,
                  borderRadius: radius.pill,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                }}
              >
                <Text style={{ color: on ? t.card : t.text, fontWeight: '600' }}>{v.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ height: 220, alignItems: 'center', justifyContent: 'center' }}>
          {visual === 'waves' ? (
            <Waves color={tint.fg} level={done ? 'idle' : level} />
          ) : (
            <>
              <Animated.View
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: 75,
                  backgroundColor: tint.fg,
                  opacity: 0.22,
                  transform: [{ scale }],
                }}
              />
              <View style={{ position: 'absolute' }}>
                <Icon name={done ? 'checkmark' : session.icon} size={44} color={tint.fg} />
              </View>
            </>
          )}
        </View>

        {!started ? (
          <View style={{ gap: space.s }}>
            <Title center>{session.title}</Title>
            <Body center muted>
              {Math.max(1, Math.round(total / 60))} min ·{' '}
              {voice ? 'głos poprowadzi cię krok po kroku' : 'czytaj polecenia z ekranu'}
            </Body>
          </View>
        ) : done ? (
          <View style={{ gap: space.s }}>
            <Title center>Gotowe</Title>
            <Body center muted>
              Zauważ, jak się teraz czujesz.
            </Body>
          </View>
        ) : (
          <Text
            accessibilityLiveRegion="polite"
            style={{
              color: t.text,
              fontSize: 26,
              lineHeight: 36,
              fontWeight: '600',
              textAlign: 'center',
            }}
          >
            {step.say}
          </Text>
        )}
        {started && !done && step.answer && !speaking ? (
          <Body center muted>
            Odpowiedz na głos albo w myślach.
          </Body>
        ) : null}
      </View>
    </Sheet>
  );
}
