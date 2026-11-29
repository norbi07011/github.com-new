import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

const BARS = 27;
const HEIGHT = 180;

/**
 * Voice-style visual: a row of bars that move like a sound wave.
 * `level` is how lively they are: 'speak' while an instruction is read,
 * 'rest' during the pause, 'idle' when the session is paused.
 */
export function Waves({ color, level }: { color: string; level: 'speak' | 'rest' | 'idle' }) {
  const amp = useRef(new Animated.Value(0.12)).current;
  const bars = useMemo(
    () =>
      Array.from({ length: BARS }, (_, i) => ({
        value: new Animated.Value(Math.random()),
        duration: 520 + Math.random() * 900,
        // Taller in the middle, shorter at the edges.
        shape: 0.35 + 0.65 * Math.sin((Math.PI * (i + 0.5)) / BARS),
      })),
    [],
  );

  useEffect(() => {
    Animated.timing(amp, {
      toValue: level === 'speak' ? 1 : level === 'rest' ? 0.38 : 0.12,
      duration: 700,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [level, amp]);

  useEffect(() => {
    if (level === 'idle') return;
    const loops = bars.map((b) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(b.value, {
            toValue: 1,
            duration: b.duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(b.value, {
            toValue: 0.15,
            duration: b.duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [level, bars]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 5 }}
    >
      {bars.map((b, i) => (
        <Animated.View
          key={i}
          style={{
            width: 6,
            height: HEIGHT,
            borderRadius: 3,
            backgroundColor: color,
            opacity: 0.35 + 0.65 * b.shape,
            transform: [
              {
                scaleY: Animated.add(
                  0.04,
                  Animated.multiply(Animated.multiply(b.value, amp), b.shape),
                ),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}
