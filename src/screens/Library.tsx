import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Markdown } from '../components/Markdown';
import { Button, H1, P } from '../components/ui';
import { Chapter, chapters } from '../content/chapters';
import { useTheme } from '../theme';

export function Library({ onOpen }: { onOpen: () => void }) {
  const t = useTheme();
  const [open, setOpen] = useState<Chapter | null>(null);

  if (open) {
    return (
      <View style={{ gap: 16 }}>
        <Button kind="secondary" label="‹ Spis rozdziałów" onPress={() => setOpen(null)} />
        <Markdown source={open.body} />
        <Button kind="secondary" label="‹ Spis rozdziałów" onPress={() => setOpen(null)} />
      </View>
    );
  }

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <H1>Biblioteka</H1>
        <P muted>Kompendium działa bez internetu.</P>
      </View>
      {chapters.map((c) => (
        <Pressable
          key={c.id}
          accessibilityRole="button"
          onPress={() => {
            setOpen(c);
            onOpen();
          }}
          style={({ pressed }) => ({
            backgroundColor: t.card,
            borderColor: t.border,
            borderWidth: 1,
            borderRadius: 14,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <Text style={{ color: t.text, fontSize: 16, fontWeight: '600', flex: 1 }}>{c.title}</Text>
          <Text style={{ color: t.muted, fontSize: 20 }}>›</Text>
        </Pressable>
      ))}
    </View>
  );
}
