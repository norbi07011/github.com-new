import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Markdown } from '../components/Markdown';
import { Body, Card, Icon, Sheet, Title } from '../components/ui';
import { Chapter, chapters } from '../content/chapters';
import { radius, space, useTheme } from '../theme';

type Section = { title: string; body: string };

/** Split a chapter into its intro and its `##` sections. */
function split(body: string): { intro: string; sections: Section[] } {
  const [head, ...rest] = body.split(/^## /m);
  return {
    intro: head.replace(/^# .*$/m, '').trim(),
    sections: rest.map((part) => {
      const nl = part.indexOf('\n');
      return { title: part.slice(0, nl).trim(), body: part.slice(nl + 1).trim() };
    }),
  };
}

const shortTitle = (title: string) => title.replace(/^\d+\.\s*/, '');
const number = (title: string) => title.match(/^(\d+)\./)?.[1] ?? '';

export function Library() {
  const t = useTheme();
  const [open, setOpen] = useState<Chapter | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const parts = useMemo(() => (open ? split(open.body) : null), [open]);

  return (
    <View style={{ gap: space.l }}>
      <View style={{ gap: space.s }}>
        <Title>Wiedza</Title>
        <Body muted>Kompendium działa bez internetu.</Body>
      </View>

      {chapters.map((c) => (
        <Card
          key={c.id}
          label={c.title}
          onPress={() => {
            setExpanded(null);
            setOpen(c);
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: t.soft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: t.accent, fontWeight: '700', fontSize: 16 }}>
              {number(c.title)}
            </Text>
          </View>
          <Text style={{ color: t.text, fontSize: 18, fontWeight: '600', flex: 1 }}>
            {shortTitle(c.title)}
          </Text>
          <Icon name="chevron-forward" size={20} color={t.muted} />
        </Card>
      ))}

      <Sheet visible={!!open} onClose={() => setOpen(null)}>
        {open && parts ? (
          <View style={{ gap: space.m, flex: 1, justifyContent: 'flex-start' }}>
            <Title>{shortTitle(open.title)}</Title>
            {parts.intro ? <Markdown source={parts.intro} /> : null}
            {parts.sections.map((s, i) => {
              const on = expanded === i;
              return (
                <View
                  key={s.title}
                  style={{
                    backgroundColor: t.card,
                    borderColor: on ? t.accent : t.border,
                    borderWidth: 1,
                    borderRadius: radius.l,
                    overflow: 'hidden',
                  }}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: on }}
                    onPress={() => setExpanded(on ? null : i)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: space.m + 2,
                      gap: space.s,
                    }}
                  >
                    <Text style={{ color: t.text, fontSize: 17, fontWeight: '600', flex: 1 }}>
                      {s.title}
                    </Text>
                    <Icon name={on ? 'chevron-up' : 'chevron-down'} size={20} color={t.muted} />
                  </Pressable>
                  {on ? (
                    <View style={{ padding: space.m + 2, paddingTop: 0 }}>
                      <Markdown source={s.body} />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}
