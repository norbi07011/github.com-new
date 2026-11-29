import { Text, View } from 'react-native';
import { Button, Card, H1, H2, P } from '../components/ui';
import { exerciseById } from '../data/exercises';
import { Entry } from '../storage';
import { useTheme } from '../theme';

type Props = { entries: Entry[]; onDelete: (id: string) => void };

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const fmt = (n: number) => n.toFixed(1).replace('.', ',');
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));

export function Journal({ entries, onDelete }: Props) {
  const t = useTheme();

  if (entries.length === 0) {
    return (
      <View style={{ gap: 16 }}>
        <H1>Dziennik</H1>
        <Card>
          <P>Nie ma jeszcze wpisów.</P>
          <P muted>
            Po każdym ćwiczeniu zapisz napięcie przed i po. Po kilku dniach zobaczysz tutaj, które
            ćwiczenia je obniżają.
          </P>
        </Card>
      </View>
    );
  }

  const days = new Set(entries.map((e) => e.date)).size;

  const byExercise = new Map<string, number[]>();
  for (const e of entries) {
    byExercise.set(e.exerciseId, [...(byExercise.get(e.exerciseId) ?? []), e.after - e.before]);
  }
  const ranking = [...byExercise.entries()]
    .map(([id, deltas]) => ({ id, delta: avg(deltas), n: deltas.length }))
    .sort((a, b) => a.delta - b.delta);

  const sorted = [...entries].sort((a, b) => (a.id < b.id ? 1 : -1));

  return (
    <View style={{ gap: 16 }}>
      <H1>Dziennik</H1>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Stat label="Wpisy" value={String(entries.length)} />
        <Stat label="Dni" value={String(days)} />
        <Stat label="Śr. przed" value={fmt(avg(entries.map((e) => e.before)))} />
        <Stat label="Śr. po" value={fmt(avg(entries.map((e) => e.after)))} />
      </View>

      <Card>
        <H2>Co obniża napięcie</H2>
        <P muted>Średnia zmiana napięcia po ćwiczeniu. Wartość ujemna oznacza spadek.</P>
        {ranking.map((r) => (
          <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: t.text, fontSize: 16, flex: 1 }}>
              {r.id} · {exerciseById(r.id)?.title ?? '—'}
            </Text>
            <Text style={{ color: t.muted, fontSize: 13 }}>{r.n}×</Text>
            <Text
              style={{
                color: r.delta < 0 ? t.accent : r.delta > 0 ? t.danger : t.muted,
                fontSize: 16,
                fontWeight: '700',
                minWidth: 48,
                textAlign: 'right',
                fontVariant: ['tabular-nums'],
              }}
            >
              {signed(r.delta)}
            </Text>
          </View>
        ))}
        {entries.length < 5 && (
          <P muted>To dopiero kilka wpisów — traktuj ten ranking ostrożnie.</P>
        )}
      </Card>

      <View style={{ gap: 8 }}>
        <H2>Wpisy</H2>
        {sorted.map((e) => (
          <Card key={e.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: t.text, fontSize: 16, fontWeight: '600', flex: 1 }}>
                {e.exerciseId} · {exerciseById(e.exerciseId)?.title ?? '—'}
              </Text>
              <Text style={{ color: t.muted }}>{e.date}</Text>
            </View>
            <P muted>
              Napięcie: {e.before} → {e.after}
            </P>
            {e.note ? <P>{e.note}</P> : null}
            <Button kind="danger" label="Usuń wpis" onPress={() => onDelete(e.id)} />
          </Card>
        ))}
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: t.card,
        borderColor: t.border,
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Text style={{ color: t.text, fontSize: 22, fontWeight: '700' }}>{value}</Text>
      <Text style={{ color: t.muted, fontSize: 12 }}>{label}</Text>
    </View>
  );
}
