import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './src/components/ui';
import { Exercise, Path, exerciseById } from './src/data/exercises';
import { GuidedSession, guidedById } from './src/data/guided';
import { deleteRecording } from './src/recordingFiles';
import { Calm } from './src/screens/Calm';
import { GuidedModal } from './src/screens/GuidedModal';
import { Journal } from './src/screens/Journal';
import { Library } from './src/screens/Library';
import { Onboarding } from './src/screens/Onboarding';
import { Profile } from './src/screens/Profile';
import { SessionModal } from './src/screens/SessionModal';
import { Today } from './src/screens/Today';
import { Trainer } from './src/screens/Trainer';
import { TrainerModal } from './src/screens/TrainerModal';
import type { TrainerExercise } from './src/trainer/coach';
import { WeeklyModal } from './src/screens/WeeklyModal';
import {
  Entry,
  Profile as ProfileData,
  Sample,
  Talk,
  Weekly,
  clearAll,
  loadEntries,
  loadProfile,
  loadSamples,
  loadTalks,
  loadWeekly,
  planDay,
  saveEntries,
  saveProfile,
  saveSamples,
  saveTalks,
  saveWeekly,
  today,
} from './src/storage';
import { space, useTheme } from './src/theme';

const tabs = [
  { id: 'today', label: 'Dziś', icon: 'today-outline' },
  { id: 'trainer', label: 'Trener', icon: 'chatbubbles-outline' },
  { id: 'calm', label: 'Spokój', icon: 'leaf-outline' },
  { id: 'journal', label: 'Dziennik', icon: 'stats-chart-outline' },
  { id: 'library', label: 'Wiedza', icon: 'book-outline' },
  { id: 'profile', label: 'Profil', icon: 'person-outline' },
] as const;

type TabId = (typeof tabs)[number]['id'];

export default function App() {
  const t = useTheme();
  const [tab, setTab] = useState<TabId>('today');
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [weekly, setWeekly] = useState<Weekly[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [guided, setGuided] = useState<GuidedSession | null>(null);
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [talks, setTalks] = useState<Talk[]>([]);
  const [trainer, setTrainer] = useState<TrainerExercise | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    Promise.all([loadProfile(), loadEntries(), loadWeekly(), loadSamples(), loadTalks()]).then(
      ([p, e, w, s, tk]) => {
        setProfile(p);
        setEntries(e);
        setWeekly(w);
        setSamples(s);
        setTalks(tk);
      },
    );
  }, []);

  const go = (id: TabId) => {
    setTab(id);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const updateProfile = (next: ProfileData) => {
    setProfile(next);
    void saveProfile(next);
  };

  const updateEntries = (next: Entry[]) => {
    setEntries(next);
    void saveEntries(next);
  };

  const updateSamples = (next: Sample[]) => {
    setSamples(next);
    void saveSamples(next);
  };

  const wipe = async () => {
    await Promise.all(samples.map((s) => deleteRecording(s.ref).catch(() => {})));
    setSamples([]);
    setTalks([]);
    await clearAll();
    setEntries([]);
    setWeekly([]);
    setProfile(await loadProfile());
    go('today');
  };

  if (!profile) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.accent} />
      </View>
    );
  }

  const startPath = (path: Path) => updateProfile({ ...profile, path, startDate: today() });

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
        <StatusBar style="auto" />
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {tab === 'today' && (
            <Today
              profile={profile}
              entries={entries}
              onOpenExercise={setExercise}
              onOpenWarmup={() => setGuided(guidedById('warmup') ?? null)}
            />
          )}
          {tab === 'trainer' && (
            <Trainer
              model={profile.trainerModel}
              talks={talks}
              onModel={(trainerModel) => updateProfile({ ...profile, trainerModel })}
              onOpen={setTrainer}
            />
          )}
          {tab === 'calm' && <Calm voice={profile.voice} onOpen={setGuided} />}
          {tab === 'journal' && (
            <Journal
              entries={entries}
              weekly={weekly}
              samples={samples}
              measureStart={profile.measureStart}
              onDeleteSample={(id) => {
                const gone = samples.find((s) => s.id === id);
                if (gone) void deleteRecording(gone.ref).catch(() => {});
                updateSamples(samples.filter((s) => s.id !== id));
              }}
              onRecordSample={() => setExercise(exerciseById('D5') ?? null)}
              onDelete={(id) => updateEntries(entries.filter((e) => e.id !== id))}
              onStartWeekly={() => setWeeklyOpen(true)}
            />
          )}
          {tab === 'library' && <Library />}
          {tab === 'profile' && (
            <Profile
              profile={profile}
              onStartPath={startPath}
              onVoice={(voice) => updateProfile({ ...profile, voice })}
              onMeasureStart={(measureStart) => updateProfile({ ...profile, measureStart })}
              onClearAll={wipe}
            />
          )}
        </ScrollView>

        <View style={[styles.tabs, { backgroundColor: t.card, borderTopColor: t.border }]}>
          {tabs.map((x) => {
            const on = tab === x.id;
            return (
              <Pressable
                key={x.id}
                accessibilityRole="tab"
                accessibilityLabel={x.label}
                accessibilityState={{ selected: on }}
                onPress={() => go(x.id)}
                style={styles.tab}
              >
                <Icon name={x.icon} size={24} color={on ? t.accent : t.muted} />
                <Text
                  style={{
                    color: on ? t.accent : t.muted,
                    fontSize: 12,
                    fontWeight: on ? '700' : '500',
                  }}
                >
                  {x.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {!profile.onboarded && (
          <Onboarding
            onDone={(goal, path) =>
              updateProfile({ ...profile, goal, path, startDate: today(), onboarded: true })
            }
          />
        )}

        {exercise && (
          <SessionModal
            key={exercise.id}
            exercise={exercise}
            allowDeep={planDay(profile.startDate) >= 15}
            onClose={() => setExercise(null)}
            onSave={(e, recorded) => {
              updateEntries([...entries, e]);
              if (recorded) {
                updateSamples([
                  ...samples,
                  { id: e.id, date: e.date, exerciseId: e.exerciseId, ...recorded },
                ]);
              }
              setExercise(null);
            }}
          />
        )}

        {guided && (
          <GuidedModal
            key={guided.id}
            session={guided}
            voice={profile.voice}
            sound={profile.sound}
            onSound={(sound) => updateProfile({ ...profile, sound })}
            visual={profile.visual}
            onVisual={(visual) => updateProfile({ ...profile, visual })}
            onClose={() => setGuided(null)}
          />
        )}

        {trainer && (
          <TrainerModal
            key={trainer.id}
            exercise={trainer}
            model={profile.trainerModel}
            sound={profile.sound}
            onSound={(sound) => updateProfile({ ...profile, sound })}
            onClose={() => setTrainer(null)}
            onSave={(e, talk) => {
              updateEntries([...entries, e]);
              const next = [...talks, talk];
              setTalks(next);
              void saveTalks(next);
              setTrainer(null);
            }}
          />
        )}

        {weeklyOpen && (
          <WeeklyModal
            onClose={() => setWeeklyOpen(false)}
            onSave={(w) => {
              const next = [...weekly, w];
              setWeekly(next);
              void saveWeekly(next);
              setWeeklyOpen(false);
            }}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Centered column so the phone layout also reads well on a desktop browser.
  content: {
    padding: space.l,
    paddingBottom: space.xl,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  tabs: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 8, paddingBottom: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
});
