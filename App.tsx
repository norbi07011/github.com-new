import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Journal } from './src/screens/Journal';
import { Library } from './src/screens/Library';
import { Profile } from './src/screens/Profile';
import { Today } from './src/screens/Today';
import {
  Entry,
  Profile as ProfileData,
  clearAll,
  loadEntries,
  loadProfile,
  saveEntries,
  saveProfile,
  today,
} from './src/storage';
import { useTheme } from './src/theme';

const tabs = [
  { id: 'today', label: 'Dziś' },
  { id: 'journal', label: 'Dziennik' },
  { id: 'library', label: 'Biblioteka' },
  { id: 'profile', label: 'Profil' },
] as const;

type TabId = (typeof tabs)[number]['id'];

export default function App() {
  const t = useTheme();
  const [tab, setTab] = useState<TabId>('today');
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    Promise.all([loadProfile(), loadEntries()]).then(([p, e]) => {
      setProfile(p);
      setEntries(e);
    });
  }, []);

  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: false });

  const updateEntries = (next: Entry[]) => {
    setEntries(next);
    void saveEntries(next);
  };

  const restartPlan = () => {
    const next = { startDate: today() };
    setProfile(next);
    void saveProfile(next);
  };

  const wipe = async () => {
    await clearAll();
    setEntries([]);
    setProfile(await loadProfile());
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
        <StatusBar style="auto" />
        {!profile ? (
          <View style={styles.center}>
            <ActivityIndicator color={t.accent} />
          </View>
        ) : (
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
                onSave={(e) => {
                  updateEntries([...entries, e]);
                  setTab('journal');
                  toTop();
                }}
              />
            )}
            {tab === 'journal' && (
              <Journal
                entries={entries}
                onDelete={(id) => updateEntries(entries.filter((e) => e.id !== id))}
              />
            )}
            {tab === 'library' && <Library onOpen={toTop} />}
            {tab === 'profile' && (
              <Profile
                profile={profile}
                entryCount={entries.length}
                onRestartPlan={restartPlan}
                onClearAll={wipe}
              />
            )}
          </ScrollView>
        )}

        <View style={[styles.tabs, { backgroundColor: t.card, borderTopColor: t.border }]}>
          {tabs.map((x) => {
            const on = tab === x.id;
            return (
              <Pressable
                key={x.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setTab(x.id);
                  toTop();
                }}
                style={styles.tab}
              >
                <View style={[styles.tabMark, { backgroundColor: on ? t.accent : 'transparent' }]} />
                <Text style={{ color: on ? t.accent : t.muted, fontWeight: on ? '700' : '500' }}>
                  {x.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Centered column so the phone layout also reads well on a desktop browser.
  content: { padding: 16, paddingBottom: 32, width: '100%', maxWidth: 640, alignSelf: 'center' },
  tabs: { flexDirection: 'row', borderTopWidth: 1 },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 12, gap: 8 },
  tabMark: { height: 3, width: 28, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
});
