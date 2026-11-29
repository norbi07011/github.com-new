import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { keepRecording } from '../recordingFiles';
import { space, useTheme } from '../theme';
import { Body, Button, Icon } from './ui';

export type Recorded = { ref: string; seconds: number; firstWordMs: number | null };

type Props = {
  /** Longest recording, in seconds. */
  seconds: number;
  color: string;
  onDone: (r: Recorded | null) => void;
};

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Sound level (dBFS) above which we count the microphone as hearing a voice.
const VOICE_LEVEL = -40;

/** One take, no retakes: start, speak, finish. */
export function RecordingRun({ seconds, color, onDone }: Props) {
  const t = useTheme();
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const [state, setState] = useState<'idle' | 'recording' | 'saving' | 'denied'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(0);
  const firstWord = useRef<number | null>(null);
  const finishing = useRef(false);

  const finish = async () => {
    if (finishing.current) return;
    finishing.current = true;
    setState('saving');
    const length = Math.round((Date.now() - startedAt.current) / 1000);
    try {
      await recorder.stop();
      const uri = recorder.uri;
      if (!uri) throw new Error('no recording');
      const ref = await keepRecording(uri, `${Date.now()}`);
      onDone({ ref, seconds: length, firstWordMs: firstWord.current });
    } catch {
      onDone(null);
    }
  };

  useEffect(() => {
    if (state !== 'recording') return;
    const id = setInterval(() => {
      const now = Date.now();
      const level = recorder.getStatus().metering;
      if (firstWord.current === null && typeof level === 'number' && level > VOICE_LEVEL) {
        firstWord.current = now - startedAt.current;
      }
      const s = Math.round((now - startedAt.current) / 1000);
      setElapsed(s);
      if (s >= seconds) void finish();
    }, 100);
    return () => clearInterval(id);
    // `finish` only reads refs and the recorder.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const start = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) throw new Error('denied');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      startedAt.current = Date.now();
      setState('recording');
    } catch {
      setState('denied');
    }
  };

  if (state === 'denied') {
    return (
      <View style={{ gap: space.m, alignItems: 'center', alignSelf: 'stretch' }}>
        <Icon name="mic-off-outline" size={44} color={color} />
        <Body center>Nie mam dostępu do mikrofonu.</Body>
        <Body center muted>
          Możesz zrobić ćwiczenie bez nagrania albo włączyć mikrofon w ustawieniach i spróbować
          jeszcze raz.
        </Body>
        <View style={{ alignSelf: 'stretch', gap: space.s }}>
          <Button label="Spróbuj ponownie" onPress={() => setState('idle')} />
          <Button kind="ghost" label="Dalej bez nagrania" onPress={() => onDone(null)} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ gap: space.l, alignItems: 'center', alignSelf: 'stretch' }}>
      <View
        style={{
          width: 110,
          height: 110,
          borderRadius: 55,
          backgroundColor: t.card,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={state === 'recording' ? 'mic' : 'mic-outline'} size={48} color={color} />
      </View>
      <Text
        accessibilityLabel={`Nagranie ${mmss(elapsed)}`}
        style={{ color, fontSize: 64, fontWeight: '200', fontVariant: ['tabular-nums'] }}
      >
        {mmss(elapsed)}
      </Text>
      <Body center muted>
        {state === 'idle'
          ? 'Jedno podejście. Nie nagrywamy ponownie.'
          : state === 'recording'
            ? 'Nagrywam. Pauza jest w porządku.'
            : 'Zapisuję…'}
      </Body>
      <View style={{ alignSelf: 'stretch' }}>
        {state === 'idle' ? (
          <Button label="Nagrywaj" icon="mic" onPress={start} />
        ) : (
          <Button
            label="Gotowe"
            icon="stop"
            disabled={state === 'saving'}
            onPress={() => void finish()}
          />
        )}
      </View>
    </View>
  );
}
