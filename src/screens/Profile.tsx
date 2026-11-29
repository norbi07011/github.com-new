import { useState } from 'react';
import { Switch, View } from 'react-native';
import { Body, Button, Card, Choice, Heading, Icon, ProgressBar, Title } from '../components/ui';
import { Path, pathInfo } from '../data/exercises';
import { Profile as ProfileData, planDay } from '../storage';
import { space, useTheme } from '../theme';

type Props = {
  profile: ProfileData;
  onStartPath: (path: Path) => void;
  onVoice: (on: boolean) => void;
  onMeasureStart: (on: boolean) => void;
  onMusic: (on: boolean) => void;
  onClearAll: () => void;
};

export function Profile({
  profile,
  onStartPath,
  onVoice,
  onMeasureStart,
  onMusic,
  onClearAll,
}: Props) {
  const t = useTheme();
  // Two-step confirmation instead of a system dialog, so it behaves the
  // same on phones and in the browser.
  const [pending, setPending] = useState<Path | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const info = pathInfo[profile.path];
  const day = Math.min(planDay(profile.startDate), info.days);

  return (
    <View style={{ gap: space.l }}>
      <Title>Profil</Title>

      <Card>
        <Heading>{info.title}</Heading>
        <ProgressBar value={day / info.days} />
        <Body muted>
          Dzień {day} z {info.days} · start {profile.startDate}
        </Body>
      </Card>

      <Card>
        <Heading>Zmień plan</Heading>
        {pending ? (
          <>
            <Body>
              Zacząć „{pathInfo[pending].title}” od dnia 1? Wpisy w dzienniku zostaną.
            </Body>
            <Button
              label="Tak, zaczynam od dziś"
              onPress={() => {
                onStartPath(pending);
                setPending(null);
              }}
            />
            <Button kind="ghost" label="Anuluj" onPress={() => setPending(null)} />
          </>
        ) : (
          (['14', '30'] as const).map((p) => (
            <Choice
              key={p}
              title={pathInfo[p].title}
              subtitle={p === profile.path ? 'Trwa · dotknij, aby zacząć od nowa' : pathInfo[p].short}
              icon={p === '14' ? 'play-circle-outline' : 'flash-outline'}
              selected={p === profile.path}
              onPress={() => setPending(p)}
            />
          ))
        )}
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <Icon name="volume-high-outline" color={t.accent} />
        <View style={{ flex: 1 }}>
          <Heading>Głos w sesjach</Heading>
          <Body muted>Telefon czyta polecenia na głos.</Body>
        </View>
        <Switch
          accessibilityLabel="Głos w sesjach"
          value={profile.voice}
          onValueChange={onVoice}
          trackColor={{ true: t.accent, false: t.border }}
        />
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <Icon name="musical-notes-outline" color={t.accent} />
        <View style={{ flex: 1 }}>
          <Heading>Podkład w sesjach</Heading>
          <Body muted>Cichy, spokojny dźwięk w tle.</Body>
        </View>
        <Switch
          accessibilityLabel="Podkład w sesjach"
          value={profile.music}
          onValueChange={onMusic}
          trackColor={{ true: t.accent, false: t.border }}
        />
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <Icon name="timer-outline" color={t.accent} />
        <View style={{ flex: 1 }}>
          <Heading>Pomiar startu</Heading>
          <Body muted>
            W nagraniach pokazuje czas do pierwszego dźwięku. Wyłącz, jeśli dodaje presji.
          </Body>
        </View>
        <Switch
          accessibilityLabel="Pomiar startu"
          value={profile.measureStart}
          onValueChange={onMeasureStart}
          trackColor={{ true: t.accent, false: t.border }}
        />
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <Icon name="lock-closed-outline" color={t.accent} />
          <Heading>Twoje dane</Heading>
        </View>
        <Body muted>Zapisane tylko na tym urządzeniu. Aplikacja niczego nie wysyła.</Body>
        {confirmClear ? (
          <>
            <Body>Usunąć dziennik, samooceny, nagrania i postęp planu? Tego nie da się cofnąć.</Body>
            <Button
              kind="danger"
              label="Tak, usuń wszystko"
              onPress={() => {
                onClearAll();
                setConfirmClear(false);
              }}
            />
            <Button kind="ghost" label="Anuluj" onPress={() => setConfirmClear(false)} />
          </>
        ) : (
          <Button kind="danger" label="Usuń wszystkie dane" onPress={() => setConfirmClear(true)} />
        )}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <Icon name="information-circle-outline" color={t.accent} />
          <Heading>Ważne</Heading>
        </View>
        <Body muted>
          To trening, nie diagnoza ani terapia. Jeśli napięcie rośnie z tygodnia na tydzień albo
          zaczynasz unikać rozmów, przerwij i porozmawiaj z lekarzem.
        </Body>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <Icon name="call-outline" color={t.accent} />
          <Heading>Pilna pomoc</Heading>
        </View>
        <Body muted>Zagrożenie życia: 112</Body>
        <Body muted>Holandia: 113 lub 0800-0113</Body>
        <Body muted>Polska: 116 123</Body>
      </Card>
    </View>
  );
}
