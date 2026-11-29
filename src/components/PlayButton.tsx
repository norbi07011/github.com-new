import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Pressable } from 'react-native';
import { recordingUri } from '../recordingFiles';
import { useTheme } from '../theme';
import { Icon } from './ui';

/** Plays one saved recording; tap again to stop. */
export function PlayButton({ recordingRef, label }: { recordingRef: string; label: string }) {
  const t = useTheme();
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const player = useRef<AudioPlayer | null>(null);

  const stop = () => {
    player.current?.remove();
    player.current = null;
    setPlaying(false);
  };

  useEffect(() => stop, []);

  const toggle = async () => {
    if (playing) return stop();
    try {
      const uri = await recordingUri(recordingRef);
      if (!uri) return setMissing(true);
      // After recording the phone stays in "record" mode and plays quietly
      // through the earpiece; switch back to normal playback.
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const p = createAudioPlayer({ uri });
      p.addListener('playbackStatusUpdate', (s) => {
        if (s.didJustFinish) stop();
      });
      player.current = p;
      p.play();
      setPlaying(true);
    } catch {
      setMissing(true);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={missing ? `${label}: brak pliku` : playing ? `Zatrzymaj: ${label}` : `Odtwórz: ${label}`}
      disabled={missing}
      hitSlop={8}
      onPress={() => void toggle()}
      style={{ opacity: missing ? 0.35 : 1 }}
    >
      <Icon
        name={missing ? 'alert-circle-outline' : playing ? 'stop-circle' : 'play-circle'}
        size={40}
        color={t.accent}
      />
    </Pressable>
  );
}
