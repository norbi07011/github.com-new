import { Pressable, Text, View } from 'react-native';
import { Body, Button, Card, Heading, Icon, Title } from '../components/ui';
import { exerciseById } from '../data/exercises';
import { Entry, Weekly, daysBetween, today, weeklyDimensions } from '../storage';
import { radius, space, useTheme } from '../theme';

type Props = {
  entries: Entry[];
  weekly: Weekly[];
  onDelete: (id: string) => void;
  onStartWeekly: () => void;
};

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const fmt = (n: number) => n.toFixed(1).replace('.', ',');
/** Polish plural: 1 ćwiczenie, 2–4 ćwiczenia, 5+ ćwiczeń. */
const plural = (n: number, one: string, few: string, many: string) =>
  n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));

export function Journal({ entries, weekly, onDelete, onStartWeekly }: Props) {
  const t = useTheme();
  const last = weekly[weekly.length - 1];
  const prev = weekly[weekly.length - 2];
  const weeklyDue = !last || daysBetween(last.date, today()) >= 7;

  const weeklyCard = (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <Icon name="pulse-outline" color={t.accent} />
        <Heading>Samoocena tygodnia</Heading>
      </View>
      {last ? (
        <View style={{ gap: space.s }}>
          {weeklyDimensions.map((d) => {
            const v = last.scores[d.id];
            const delta = prev ? v - prev.scores[d.id] : 0;
            return (
              <View key={d.id} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row' }}>
                  <Text style={{ color: t.text, fontSize: 15, flex: 1 }}>{d.title}</Text>
                  <Text style={{ color: t.muted, fontSize: 15, fontVariant: ['tabular-nums'] }}>
                    {v}
                    {delta !== 0 ? `  (${delta > 0 ? '+' : '−'}${Math.abs(delta)})` : ''}
                  </Text>
                </View>
                <View style={{ height: 8, borderRadius: 4, backgroundColor: t.border }}>
                  <View
                    style={{
                      height: 8,
                      borderRadius: 4,
                      width: `${v * 10}%`,
                      backgroundColor: t.accent,
                    }}
                  />
                </View>
              </View>
            );
          })}
          <Body muted>Ostatnio: {last.date}</Body>
        </View>
      ) : (
        <Body muted>Sześć krótkich pytań raz w tygodniu. Zobaczysz, co się zmienia.</Body>
      )}
      {weeklyDue ? (
        <Button
          kind={last ? 'secondary' : 'primary'}
          label={last ? 'Nowa samoocena' : 'Zacznij'}
          onPress={onStartWeekly}
        />
      ) : null}
    </Card>
  );

  if (entries.length === 0) {
    return (
      <View style={{ gap: space.l }}>
        <Title>Dziennik</Title>
        <Card style={{ alignItems: 'center', paddingVertical: space.xl }}>
          <Icon name="journal-outline" size={44} color={t.accent} />
          <Heading>Jeszcze pusto</Heading>
          <Body center muted>
            Po pierwszym ćwiczeniu zobaczysz tu swoje wpisy.
          </Body>
        </Card>
        {weeklyCard}
      </View>
    );
  }

  const days = new Set(entries.map((e) => e.date)).size;
  const change = avg(entries.map((e) => e.after - e.before));

  const byExercise = new Map<string, number[]>();
  for (const e of entries) {
    byExercise.set(e.exerciseId, [...(byExercise.get(e.exerciseId) ?? []), e.after - e.before]);
  }
  const ranking = [...byExercise.entries()]
    .map(([id, deltas]) => ({ id, delta: avg(deltas), n: deltas.length }))
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 5);

  const sorted = [...entries].sort((a, b) => (a.id < b.id ? 1 : -1));

  return (
    <View style={{ gap: space.l }}>
      <Title>Dziennik</Title>

      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Stat
          label={plural(entries.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')}
          value={String(entries.length)}
        />
        <Stat label={days === 1 ? 'dzień' : 'dni'} value={String(days)} />
        <Stat label="napięcie" value={signed(change)} good={change < 0} />
      </View>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <Icon name="trending-down-outline" color={t.accent} />
          <Heading>Co obniża napięcie</Heading>
        </View>
        {ranking.map((r) => (
          <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <Text style={{ color: t.text, fontSize: 16, flex: 1 }}>
              {exerciseById(r.id)?.title ?? r.id}
            </Text>
            <Text style={{ color: t.muted, fontSize: 13 }}>{r.n}×</Text>
            <Text
              style={{
                color: r.delta < 0 ? t.accent : r.delta > 0 ? t.danger : t.muted,
                fontSize: 17,
                fontWeight: '700',
                minWidth: 52,
                textAlign: 'right',
                fontVariant: ['tabular-nums'],
              }}
            >
              {signed(r.delta)}
            </Text>
          </View>
        ))}
        {entries.length < 5 ? <Body muted>To dopiero początek — za mało wpisów na wnioski.</Body> : null}
      </Card>

      {weeklyCard}

      <View style={{ gap: space.s }}>
        <Heading>Wpisy</Heading>
        {sorted.map((e) => {
          const ex = exerciseById(e.exerciseId);
          const tint = ex ? t.tints[ex.module] : t.tints.A;
          return (
            <Card key={e.id} style={{ padding: space.m }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                <View
                  style={{
                    backgroundColor: tint.bg,
                    borderRadius: radius.pill,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  <Text style={{ color: tint.fg, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                    {e.before} → {e.after}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.text, fontSize: 16, fontWeight: '600' }}>
                    {ex?.title ?? e.exerciseId}
                  </Text>
                  <Text style={{ color: t.muted, fontSize: 13 }}>{e.date}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Usuń wpis"
                  hitSlop={12}
                  onPress={() => onDelete(e.id)}
                >
                  <Icon name="trash-outline" size={20} color={t.muted} />
                </Pressable>
              </View>
              {e.note ? <Body>{e.note}</Body> : null}
            </Card>
          );
        })}
      </View>
    </View>
  );
}

function Stat({ label, value, good }: { label: string; value: string; good?: boolean }) {
  const t = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: t.card,
        borderColor: t.border,
        borderWidth: 1,
        borderRadius: radius.l,
        paddingVertical: space.m,
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Text style={{ color: good ? t.accent : t.text, fontSize: 26, fontWeight: '700' }}>
        {value}
      </Text>
      <Text style={{ color: t.muted, fontSize: 13 }}>{label}</Text>
    </View>
  );
}
