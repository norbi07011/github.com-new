import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Body, Card, Heading, Icon, Label, Title } from '../components/ui';
import type { Talk } from '../storage';
import { radius, space, useTheme } from '../theme';
import { TrainerExercise, moduleA } from '../trainer/coach';
import { HelperStatus, helperStatus, pickModel } from '../trainer/helper';

type Props = {
  model: string | null;
  talks: Talk[];
  onModel: (m: string) => void;
  onOpen: (e: TrainerExercise) => void;
};

export function Trainer({ model, talks, onModel, onOpen }: Props) {
  const t = useTheme();
  const tint = t.tints.A;
  const [status, setStatus] = useState<HelperStatus | null | 'checking'>('checking');

  const check = () => {
    setStatus('checking');
    void helperStatus().then(setStatus);
  };
  useEffect(check, []);

  const ready = status !== 'checking' && status !== null && status.ollama && status.whisper;
  const current = status && status !== 'checking' ? pickModel(status.models, model) : model;
  const doneIds = new Set(talks.map((x) => x.exerciseId));

  return (
    <View style={{ gap: space.l }}>
      <View style={{ gap: space.s }}>
        <Label>Trener AI</Label>
        <Title>Mów, a trener odpowie</Title>
        <Body muted>Trener prowadzi głosem, liczy tylko czas mówienia i odpowiada na to, co powiedziałeś.</Body>
      </View>

      <Card
        onPress={check}
        label="Sprawdź pomocnika AI"
        style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}
      >
        <Icon
          name={status === 'checking' ? 'ellipsis-horizontal' : ready ? 'checkmark-circle' : 'alert-circle-outline'}
          size={28}
          color={ready ? t.accent : status === 'checking' ? t.muted : t.danger}
        />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: t.text, fontSize: 17, fontWeight: '700' }}>
            {status === 'checking' ? 'Sprawdzam pomocnika…' : ready ? 'Pomocnik AI działa' : 'Pomocnik AI nie działa'}
          </Text>
          <Text style={{ color: t.muted, fontSize: 14 }}>
            {status === 'checking'
              ? ''
              : status === null
                ? 'Uruchom start.bat w folderze aplikacji. Dotknij, by sprawdzić ponownie.'
                : !status.ollama
                  ? 'Ollama nie odpowiada. Uruchom Ollamę i dotknij tu.'
                  : !status.whisper
                    ? 'Brakuje rozpoznawania mowy (Whisper). Uruchom pomocnik/start.bat.'
                    : `Wszystko zostaje na tym komputerze · mowa: ${status.device === 'gpu' ? 'karta graficzna' : status.whisperState === 'ready' ? 'procesor' : 'ładuje się przy pierwszym nagraniu'}`}
          </Text>
        </View>
      </Card>

      {status && status !== 'checking' && status.models.length > 1 && (
        <View style={{ gap: space.s }}>
          <Heading>Model trenera</Heading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {status.models.map((m) => {
              const on = m === current;
              return (
                <Pressable
                  key={m}
                  accessibilityRole="button"
                  accessibilityLabel={`Model ${m}`}
                  accessibilityState={{ selected: on }}
                  onPress={() => onModel(m)}
                  style={{
                    backgroundColor: on ? tint.fg : t.card,
                    borderRadius: radius.pill,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                  }}
                >
                  <Text style={{ color: on ? t.card : t.text, fontWeight: '600' }}>{m}</Text>
                </Pressable>
              );
            })}
          </View>
          <Body muted>Większy model odpowiada mądrzej, ale wolniej.</Body>
        </View>
      )}

      <View style={{ gap: space.m }}>
        <View
          style={{
            alignSelf: 'flex-start',
            backgroundColor: tint.bg,
            borderRadius: radius.pill,
            paddingHorizontal: 14,
            paddingVertical: 6,
          }}
        >
          <Text style={{ color: tint.fg, fontWeight: '700' }}>Moduł A · Przełamywanie blokady</Text>
        </View>
        {moduleA.map((e, i) => (
          <Card
            key={e.id}
            onPress={() => onOpen(e)}
            label={`${e.title}. ${e.short}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: tint.bg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: tint.fg, fontWeight: '800', fontSize: 17 }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: t.text, fontSize: 17, fontWeight: '700' }}>{e.title}</Text>
              <Text style={{ color: t.muted, fontSize: 14 }}>
                {e.short} · {Math.round(e.speechSeconds / 60)} min mówienia
              </Text>
            </View>
            <Icon
              name={doneIds.has(e.exerciseId) ? 'checkmark-circle' : 'mic-circle'}
              size={34}
              color={tint.fg}
            />
          </Card>
        ))}
      </View>

      <Body muted>Trening, nie terapia. Trener nie diagnozuje i nie zastępuje logopedy ani psychologa.</Body>
    </View>
  );
}
