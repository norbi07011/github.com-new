import { Text, View } from 'react-native';
import { Body, Card, Icon, Title } from '../components/ui';
import { GuidedSession, guidedSessions, sessionLength } from '../data/guided';
import { radius, space, useTheme } from '../theme';

type Props = { voice: boolean; onOpen: (g: GuidedSession) => void };

export function Calm({ voice, onOpen }: Props) {
  const t = useTheme();
  const tint = t.tints.calm;
  return (
    <View style={{ gap: space.l }}>
      <View style={{ gap: space.s }}>
        <Title>Spokój</Title>
        <Body muted>Krótkie sesje prowadzone krok po kroku.</Body>
      </View>

      {guidedSessions.map((g) => (
        <Card
          key={g.id}
          onPress={() => onOpen(g)}
          label={g.title}
          style={{ backgroundColor: tint.bg, borderColor: tint.bg, gap: space.m }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name={g.icon} size={30} color={tint.fg} />
            <View style={{ flex: 1 }} />
            <View
              style={{
                backgroundColor: t.card,
                borderRadius: radius.pill,
                paddingHorizontal: 12,
                paddingVertical: 5,
              }}
            >
              <Text style={{ color: tint.fg, fontWeight: '700', fontSize: 13 }}>
                {Math.max(1, Math.round(sessionLength(g) / 60))} min
              </Text>
            </View>
          </View>
          <View style={{ gap: 4 }}>
            <Text style={{ color: t.text, fontSize: 22, fontWeight: '700' }}>{g.title}</Text>
            <Text style={{ color: t.text, opacity: 0.75, fontSize: 16 }}>{g.short}</Text>
          </View>
        </Card>
      ))}

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <Icon name={voice ? 'volume-high-outline' : 'volume-mute-outline'} size={26} color={t.accent} />
        <View style={{ flex: 1 }}>
          <Body muted>
            {voice
              ? 'Polecenia czyta głos telefonu. Wyłączysz go w profilu.'
              : 'Głos jest wyłączony. Polecenia pojawiają się na ekranie.'}
          </Body>
        </View>
      </Card>
    </View>
  );
}
