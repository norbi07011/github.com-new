import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, H1, H2, P } from '../components/ui';
import { PLAN_DAYS } from '../data/exercises';
import { Profile as ProfileData, planDay } from '../storage';

type Props = {
  profile: ProfileData;
  entryCount: number;
  onRestartPlan: () => void;
  onClearAll: () => void;
};

export function Profile({ profile, entryCount, onRestartPlan, onClearAll }: Props) {
  // Two-step confirmation instead of a system dialog, so it behaves the
  // same on phones and in the browser.
  const [confirm, setConfirm] = useState<'restart' | 'clear' | null>(null);
  const day = planDay(profile.startDate);

  return (
    <View style={{ gap: 16 }}>
      <H1>Profil</H1>

      <Card>
        <H2>Plan 14 dni</H2>
        <P muted>
          Start: {profile.startDate} ·{' '}
          {day <= PLAN_DAYS ? `dzień ${day} z ${PLAN_DAYS}` : 'ukończony'}
        </P>
        {confirm === 'restart' ? (
          <>
            <P>Plan zacznie się od dnia 1. Wpisy w dzienniku zostaną.</P>
            <Button
              label="Tak, zacznij od dziś"
              onPress={() => {
                onRestartPlan();
                setConfirm(null);
              }}
            />
            <Button kind="secondary" label="Anuluj" onPress={() => setConfirm(null)} />
          </>
        ) : (
          <Button
            kind="secondary"
            label="Zacznij plan od dziś"
            onPress={() => setConfirm('restart')}
          />
        )}
      </Card>

      <Card>
        <H2>Twoje dane</H2>
        <P muted>
          Dziennik ({entryCount} wpisów) jest zapisany wyłącznie na tym urządzeniu. Aplikacja
          niczego nie wysyła.
        </P>
        {confirm === 'clear' ? (
          <>
            <P>Usunąć cały dziennik i postęp planu? Tego nie da się cofnąć.</P>
            <Button
              kind="danger"
              label="Tak, usuń wszystko"
              onPress={() => {
                onClearAll();
                setConfirm(null);
              }}
            />
            <Button kind="secondary" label="Anuluj" onPress={() => setConfirm(null)} />
          </>
        ) : (
          <Button kind="danger" label="Usuń wszystkie dane" onPress={() => setConfirm('clear')} />
        )}
      </Card>

      <Card>
        <H2>Ważne</H2>
        <P muted>
          To aplikacja edukacyjna i treningowa. Nie stawia diagnoz i nie zastępuje logopedy,
          psychologa ani lekarza. Jeśli napięcie po ćwiczeniach rośnie z tygodnia na tydzień albo
          zaczynasz unikać rozmów, przerwij trening i porozmawiaj z lekarzem pierwszego kontaktu.
        </P>
      </Card>

      <Card>
        <H2>Pilna pomoc</H2>
        <P muted>Zagrożenie życia (cała UE): 112</P>
        <P muted>Holandia: 113 Zelfmoordpreventie — 113 lub 0800-0113</P>
        <P muted>Polska: 116 123 — kryzysowy telefon zaufania dla dorosłych</P>
      </Card>
    </View>
  );
}
