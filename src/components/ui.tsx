import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '../theme';

type IconName = keyof typeof Ionicons.glyphMap;

export function Icon({ name, size = 24, color }: { name: string; size?: number; color: string }) {
  return <Ionicons name={name as IconName} size={size} color={color} />;
}

export function Card({
  children,
  style,
  onPress,
  label,
}: {
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  label?: string;
}) {
  const t = useTheme();
  const base = [styles.card, { backgroundColor: t.card, borderColor: t.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [...base, { opacity: pressed ? 0.8 : 1 }]}
    >
      {children}
    </Pressable>
  );
}

export function Title({ children, center }: { children: ReactNode; center?: boolean }) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[styles.title, { color: t.text, textAlign: center ? 'center' : 'left' }]}
    >
      {children}
    </Text>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.heading, { color: t.text }]}>{children}</Text>;
}

export function Body({
  children,
  muted,
  center,
}: {
  children: ReactNode;
  muted?: boolean;
  center?: boolean;
}) {
  const t = useTheme();
  return (
    <Text
      style={[
        styles.body,
        { color: muted ? t.muted : t.text, textAlign: center ? 'center' : 'left' },
      ]}
    >
      {children}
    </Text>
  );
}

export function Label({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.label, { color: t.muted }]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  icon?: string;
}) {
  const t = useTheme();
  const fg =
    kind === 'primary' ? t.onAccent : kind === 'danger' ? t.danger : kind === 'ghost' ? t.muted : t.accent;
  const bg = kind === 'primary' ? t.accent : kind === 'secondary' ? t.soft : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      <Text style={[styles.buttonLabel, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** A tappable option: one of several choices on a screen. */
export function Choice({
  title,
  subtitle,
  icon,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: selected ? t.soft : t.card,
          borderColor: selected ? t.accent : t.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? <Icon name={icon} color={t.accent} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: t.text, fontSize: 17, fontWeight: '600' }}>{title}</Text>
        {subtitle ? <Text style={{ color: t.muted, fontSize: 14 }}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

/** 0–10 picker laid out as a keypad. Tapping a number is the whole interaction. */
export function Scale({
  value,
  onChange,
  name,
}: {
  value: number | null;
  onChange: (n: number) => void;
  name: string;
}) {
  const t = useTheme();
  return (
    <View style={styles.scale}>
      {Array.from({ length: 11 }, (_, n) => {
        const on = value === n;
        return (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={`${name}: ${n}`}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(n)}
            style={({ pressed }) => [
              styles.scaleKey,
              {
                backgroundColor: on ? t.accent : t.card,
                borderColor: on ? t.accent : t.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={{ color: on ? t.onAccent : t.text, fontSize: 20, fontWeight: '600' }}>
              {n}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Dots({ count, index }: { count: number; index: number }) {
  const t = useTheme();
  return (
    <View
      accessibilityLabel={`Krok ${index + 1} z ${count}`}
      style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            height: 6,
            width: i === index ? 22 : 6,
            borderRadius: 3,
            backgroundColor: i <= index ? t.accent : t.border,
          }}
        />
      ))}
    </View>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const t = useTheme();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: t.border, overflow: 'hidden' }}>
      <View
        style={{
          height: 8,
          borderRadius: 4,
          width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`,
          backgroundColor: color ?? t.accent,
        }}
      />
    </View>
  );
}

/** Full-screen window for a training: the rest of the app disappears. */
export function Sheet({
  visible,
  onClose,
  header,
  children,
  footer,
  background,
}: {
  visible: boolean;
  onClose: () => void;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  background?: string;
}) {
  const t = useTheme();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: background ?? t.bg }}>
        <View style={styles.sheetBar}>
          <View style={{ flex: 1 }}>{header}</View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Zamknij"
            onPress={onClose}
            hitSlop={12}
            style={[styles.close, { backgroundColor: t.card }]}
          >
            <Icon name="close" size={22} color={t.muted} />
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={styles.sheetBody}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer ? <View style={styles.sheetFooter}>{footer}</View> : null}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.l, padding: space.l, gap: space.s },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5, lineHeight: 36 },
  heading: { fontSize: 19, fontWeight: '700' },
  body: { fontSize: 17, lineHeight: 25 },
  label: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  button: {
    borderRadius: radius.pill,
    paddingVertical: 16,
    paddingHorizontal: space.l,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonLabel: { fontSize: 17, fontWeight: '700' },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    borderWidth: 1.5,
    borderRadius: radius.l,
    padding: space.m + 2,
  },
  scale: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  scaleKey: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.l,
    paddingTop: space.m,
    paddingBottom: space.s,
    gap: space.m,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  sheetBody: {
    flexGrow: 1,
    padding: space.l,
    gap: space.l,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  sheetFooter: {
    padding: space.l,
    paddingTop: space.s,
    gap: space.s,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
});
