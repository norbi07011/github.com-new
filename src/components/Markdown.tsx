import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

// A small renderer for the subset of Markdown the compendium uses:
// headings, paragraphs, lists, tables, rules and fenced code.

type Block =
  | { kind: 'h'; level: number; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'li'; marker: string; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'code'; text: string }
  | { kind: 'hr' };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

function parse(md: string): Block[] {
  const lines = md.split('\n');
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ kind: 'p', text: para.join(' ') });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flush();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) buf.push(lines[i++]);
      out.push({ kind: 'code', text: buf.join('\n') });
      continue;
    }
    if (!trimmed || trimmed.startsWith('<!--')) {
      flush();
      continue;
    }
    if (/^-{3,}$/.test(trimmed)) {
      flush();
      out.push({ kind: 'hr' });
      continue;
    }
    const h = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flush();
      out.push({ kind: 'h', level: h[1].length, text: h[2] });
      continue;
    }
    if (trimmed.startsWith('|')) {
      flush();
      const head = cells(trimmed);
      const rows: string[][] = [];
      i++;
      if (i < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[i].trim())) i++;
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      i--;
      out.push({ kind: 'table', head, rows });
      continue;
    }
    const li = trimmed.match(/^([-*]|\d+\.)\s+(.*)$/);
    if (li) {
      flush();
      const text = li[2].replace(/^\[( |x)\]\s*/, '');
      out.push({ kind: 'li', marker: /\d/.test(li[1]) ? li[1] : '•', text });
      continue;
    }
    para.push(trimmed);
  }
  flush();
  return out;
}

/** Bold and inline code; links are reduced to their label. */
function inline(text: string): ReactNode[] {
  const clean = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return clean.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**')) {
      return (
        <Text key={i} style={{ fontWeight: '700' }}>
          {part.slice(2, -2)}
        </Text>
      );
    }
    if (part.startsWith('`')) return part.slice(1, -1);
    return part;
  });
}

export function Markdown({ source }: { source: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 12 }}>
      {parse(source).map((b, i) => {
        switch (b.kind) {
          case 'h':
            return (
              <Text
                key={i}
                accessibilityRole="header"
                style={{
                  color: t.text,
                  fontWeight: '700',
                  fontSize: b.level === 1 ? 26 : b.level === 2 ? 20 : 17,
                  marginTop: b.level === 1 ? 0 : 8,
                }}
              >
                {inline(b.text)}
              </Text>
            );
          case 'p':
            return (
              <Text key={i} style={[styles.p, { color: t.text }]}>
                {inline(b.text)}
              </Text>
            );
          case 'li':
            return (
              <View key={i} style={styles.li}>
                <Text style={[styles.p, { color: t.muted, minWidth: 22 }]}>{b.marker}</Text>
                <Text style={[styles.p, { color: t.text, flex: 1 }]}>{inline(b.text)}</Text>
              </View>
            );
          case 'hr':
            return <View key={i} style={{ height: 1, backgroundColor: t.border }} />;
          case 'code':
            return (
              <View key={i} style={[styles.code, { backgroundColor: t.soft }]}>
                <Text style={{ color: t.text, fontFamily: 'monospace', fontSize: 13 }}>
                  {b.text}
                </Text>
              </View>
            );
          case 'table':
            // Phones are too narrow for real tables: each row becomes a card
            // with the column name above every value.
            return (
              <View key={i} style={{ gap: 8 }}>
                {b.rows.map((row, r) => (
                  <View
                    key={r}
                    style={[styles.row, { borderColor: t.border, backgroundColor: t.card }]}
                  >
                    {row.map((cell, c) =>
                      cell ? (
                        <View key={c} style={{ gap: 2 }}>
                          {b.head[c] ? (
                            <Text style={[styles.th, { color: t.muted }]}>{b.head[c]}</Text>
                          ) : null}
                          <Text style={[styles.p, { color: t.text }]}>{inline(cell)}</Text>
                        </View>
                      ) : null,
                    )}
                  </View>
                ))}
              </View>
            );
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  p: { fontSize: 16, lineHeight: 24 },
  li: { flexDirection: 'row', gap: 4 },
  code: { borderRadius: 10, padding: 12 },
  row: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 },
  th: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
});
