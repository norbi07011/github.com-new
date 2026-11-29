# Human Intelligence

Aplikacja do treningu komunikacji i rozumienia siebie. Jeden kod działa na Androidzie, iOS i w przeglądarce (Expo / React Native).

Obecna wersja jest budowana dla jednej osoby — autora. Dopiero po sprawdzeniu, że program działa, trafi do innych.

## Co jest w wersji 0.4

| Zakładka | Co robi |
| --- | --- |
| Dziś | Karty ćwiczeń na bieżący dzień planu (14 lub 30 dni), rozgrzewka, wskazówka dnia |
| Spokój | Sesje prowadzone głosem telefonu z cichym podkładem: rozgrzewka, spokojny oddech, trzy minuty uważności, rozmowa ze sobą (pytania i pauzy na odpowiedź) |
| Dziennik | Zmiana napięcia po ćwiczeniach, ranking ćwiczeń, nagrania głosu z odsłuchem, cotygodniowa samoocena w sześciu wymiarach |
| Wiedza | Kompendium (rozdziały 00–05) w rozwijanych sekcjach, dostępne bez internetu |
| Profil | Zmiana planu, głos w sesjach, pomiar startu (domyślnie wyłączony), usunięcie danych, numery pomocowe |

Każde ćwiczenie otwiera się w osobnym oknie i prowadzi krok po kroku: opis, napięcie przed, ćwiczenie z minutnikiem i losowym tematem, napięcie po, jedno zdanie do dziennika.

Wszystkie dane, także nagrania głosu, zostają na urządzeniu. Aplikacja niczego nie wysyła i nie ma kont użytkowników.

Aplikacja nie diagnozuje i nie zastępuje logopedy, psychologa ani lekarza.

## Uruchomienie

Wymagany Node.js 22 lub nowszy.

```bash
npm install
npm start
```

- **Telefon:** zainstaluj aplikację Expo Go i zeskanuj kod QR z terminala. Telefon i komputer muszą być w tej samej sieci Wi-Fi.
- **Przeglądarka:** `npm run web`.

## Praca nad projektem

| Polecenie | Działanie |
| --- | --- |
| `npm run typecheck` | Sprawdzenie typów |
| `npm run content` | Przebudowanie treści biblioteki po zmianie plików w `docs/kompendium` |
| `npm run ambient` | Wygenerowanie trzech podkładów dźwiękowych do sesji |
| `npx expo export --platform web` | Statyczna wersja webowa w katalogu `dist` |

## Struktura

| Ścieżka | Zawartość |
| --- | --- |
| `App.tsx` | Zakładki i stan aplikacji |
| `src/screens` | Zakładki oraz okna: trening, sesja prowadzona, samoocena, pierwsze uruchomienie |
| `src/data` | Ćwiczenia modułów A–D, plany 14 i 30 dni, zestawy tematów, scenariusze sesji prowadzonych |
| `src/storage.ts` | Zapis lokalny (profil, wpisy) |
| `src/content/chapters.ts` | Treść kompendium generowana z `docs/kompendium` |
| `docs/` | Kompendium, plan 90 dni, biblioteka źródeł, plany YouTube i specyfikacja aplikacji |
| `docs/projekt/plan-rozbudowy.md` | Plan rozbudowy: moduł freestyle, pomiar postępów, kolejne wersje |

## Dalsze kroki

Kolejne wersje opisuje [plan rozbudowy](docs/projekt/plan-rozbudowy.md). Najbliższa, 0.4, dodaje bit do freestyle'u, tryb spacerowy i własne nagrania w sesjach prowadzonych.
