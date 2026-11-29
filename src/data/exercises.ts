export type Module = 'A' | 'B' | 'C';

export type Exercise = {
  id: string;
  module: Module;
  title: string;
  how: string;
  seconds: number;
};

export const moduleNames: Record<Module, string> = {
  A: 'Rozpoczynanie wypowiedzi',
  B: 'Rozwijanie rozmowy',
  C: 'Kontakt z ludźmi',
};

export const exercises: Exercise[] = [
  {
    id: 'A1',
    module: 'A',
    title: 'Pierwsze słowo',
    how: 'Weź dowolny przedmiot. Powiedz na głos pierwsze słowo, które przychodzi, i opowiadaj dalej o przedmiocie.',
    seconds: 180,
  },
  {
    id: 'A2',
    module: 'A',
    title: 'Niedokończona myśl',
    how: 'Zacznij zdanie, nie wiedząc, jak je skończysz: „Dziś zauważyłem, że…”, „Najbardziej lubię, kiedy…”. Dziesięć zdań.',
    seconds: 180,
  },
  {
    id: 'A3',
    module: 'A',
    title: 'Mówienie bez autocenzury',
    how: 'Opowiadaj o swoim dniu. Nie cofaj się i nie poprawiaj błędów; idziesz tylko naprzód.',
    seconds: 180,
  },
  {
    id: 'A4',
    module: 'A',
    title: 'Z pisma do mowy',
    how: 'Napisz myśl w 2–3 zdaniach. Przeczytaj ją na głos. Odłóż kartkę i powiedz to samo własnymi słowami.',
    seconds: 300,
  },
  {
    id: 'A5',
    module: 'A',
    title: 'Minuta na temat',
    how: 'Wylosuj temat (kawa, deszcz, pociąg) i mów przez minutę. Trzy tematy, po minucie każdy.',
    seconds: 180,
  },
  {
    id: 'B1',
    module: 'B',
    title: 'Łańcuch pytań',
    how: 'Do jednego tematu zadaj pięć kolejnych pytań, każde wynikające z poprzedniej odpowiedzi. Najpierw sam ze sobą, potem z rozmówcą.',
    seconds: 300,
  },
  {
    id: 'B2',
    module: 'B',
    title: 'Jeden temat głębiej',
    how: 'Mów o jednej rzeczy, przechodząc przez: fakt → szczegół → uczucie → znaczenie.',
    seconds: 180,
  },
  {
    id: 'B3',
    module: 'B',
    title: 'Wspomnienia i historie',
    how: 'Opowiedz zdarzenie w trzech krokach: sytuacja, co się stało, co z tego zostało.',
    seconds: 180,
  },
  {
    id: 'B4',
    module: 'B',
    title: 'Rozmowa o emocjach',
    how: 'Dokończ na głos: „Czułem…, kiedy…, bo było dla mnie ważne…”. Kilka różnych sytuacji.',
    seconds: 180,
  },
  {
    id: 'B5',
    module: 'B',
    title: 'Zmiana perspektywy',
    how: 'Opowiedz to samo zdarzenie oczami drugiej osoby, która w nim uczestniczyła.',
    seconds: 180,
  },
  {
    id: 'B6',
    module: 'B',
    title: 'Własne otwieranie się',
    how: 'Powiedz jedną rzecz o sobie o stopień bardziej osobistą niż zwykle. Tylko o stopień.',
    seconds: 120,
  },
  {
    id: 'B7',
    module: 'B',
    title: 'Skojarzenia',
    how: 'Słowo → pierwsze skojarzenie → jedno zdanie, dlaczego. Dziesięć słów.',
    seconds: 180,
  },
  {
    id: 'C1',
    module: 'C',
    title: 'Aktywne słuchanie',
    how: 'Przez 3 minuty tylko słuchasz. Nie doradzasz i nie opowiadasz o sobie.',
    seconds: 180,
  },
  {
    id: 'C2',
    module: 'C',
    title: 'Parafraza',
    how: '„Jeśli dobrze rozumiem, to…” — i czekasz na potwierdzenie lub poprawkę.',
    seconds: 300,
  },
  {
    id: 'C3',
    module: 'C',
    title: 'Nazywanie emocji',
    how: '„Brzmi, jakby to było frustrujące. Tak?” — zawsze jako pytanie, nie stwierdzenie.',
    seconds: 300,
  },
  {
    id: 'C4',
    module: 'C',
    title: 'Pytania pogłębiające',
    how: 'Pytania otwarte: „Co było w tym najtrudniejsze?”, „Jak to wyglądało z Twojej strony?”.',
    seconds: 300,
  },
  {
    id: 'C5',
    module: 'C',
    title: 'Własne reakcje',
    how: 'Po rozmowie zapisz: co poczułem w ciele, co pomyślałem, co zrobiłem.',
    seconds: 300,
  },
  {
    id: 'C6',
    module: 'C',
    title: 'Rozmowa bez oceniania',
    how: 'Przez całą rozmowę ani razu nie mówisz „powinieneś” ani „to źle/dobrze”.',
    seconds: 600,
  },
];

export const exerciseById = (id: string) => exercises.find((e) => e.id === id);

type Phase = { from: number; to: number; theme: string; ids: string[] };

export const PLAN_DAYS = 14;

const phases: Phase[] = [
  { from: 1, to: 2, theme: 'Rozpoczynanie wypowiedzi', ids: ['A1', 'A2'] },
  { from: 3, to: 4, theme: 'Rozpoczynanie wypowiedzi', ids: ['A1', 'A2', 'A5'] },
  { from: 5, to: 6, theme: 'Rozwijanie myśli', ids: ['A3', 'A4'] },
  { from: 7, to: 8, theme: 'Rozwijanie myśli', ids: ['B2', 'B3'] },
  { from: 9, to: 11, theme: 'Rozmowy z bliskimi', ids: ['B1', 'C1', 'C2'] },
  { from: 12, to: 14, theme: 'Spontaniczne wyrażanie siebie', ids: ['B4', 'B6', 'B7', 'C3'] },
];

/** Exercises planned for a 1-based plan day; null once the 14 days are over. */
export function planForDay(day: number): { theme: string; ids: string[] } | null {
  const p = phases.find((x) => day >= x.from && day <= x.to);
  return p ? { theme: p.theme, ids: p.ids } : null;
}

export const trainingRules = [
  'Cel to częstsze zaczynanie, a nie płynność. Liczysz próby, nie błędy.',
  'Jeśli pojawia się blok, nie przepychaj go siłą. Rozluźnij szczękę i ramiona, zrób wydech i zacznij łagodnie jeszcze raz.',
  'Nie oceniaj w trakcie. Ocena to jedno zdanie w dzienniku.',
];
