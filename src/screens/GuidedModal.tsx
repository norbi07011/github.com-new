import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { Body, Button, Icon, ProgressBar, Sheet, Title } from '../components/ui';
import { GuidedSession, sessionLength, stepLength } from '../data/guided';
import { space, useTheme } from '../theme';

type Props = { session: GuidedSession; voice: boolean; onClose: () => void };

const stopVoice = () => {
  try {
    void Speech.stop();
  } catch {
    // Speech is optional; the text is always on screen.
  }
};

/** Voice-led session: one instruction, a pause to follow it, then the next. */
export function GuidedModal({ session, voice, onClose }: Props) {
  const t = useTheme();
  const tint = t.tints.calm;
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(stepLength(session.steps[0]));
  const [done, setDone] = useState(false);
  const endsAt = useRef(0);
  const breath = useRef(new Animated.Value(0)).current;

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
      Speech.speak(step.say, { language: 'pl-PL', rate: 0.9 });
    } catch {
      // No speech engine on this device: the text on screen is enough.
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

  useEffect(() => stopVoice, []);

  const close = () => {
    stopVoice();
    onClose();
  };

  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });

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
              if (running) stopVoice();
              setStarted(true);
              setRunning((r) => !r);
            }}
          />
        )
      }
    >
      <View style={{ alignItems: 'center', gap: space.xl }}>
        <View style={{ height: 220, alignItems: 'center', justifyContent: 'center' }}>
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
      </View>
    </Sheet>
  );
}
