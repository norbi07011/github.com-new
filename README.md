# Human Intelligence

Aplikacja do treningu komunikacji i rozumienia siebie. Jeden kod działa na Androidzie, iOS i w przeglądarce (Expo / React Native).

Wersja 0.1 jest budowana dla jednej osoby — autora. Dopiero po sprawdzeniu, że program działa, trafi do innych.

## Co jest w wersji 0.1

| Ekran | Co robi |
| --- | --- |
| Dziś | Ćwiczenia na bieżący dzień planu 14 dni, minutnik, ocena napięcia przed i po |
| Dziennik | Lista wpisów i zestawienie, które ćwiczenia obniżają napięcie |
| Biblioteka | Kompendium (rozdziały 00–05) dostępne bez internetu |
| Profil | Restart planu, usunięcie danych, numery pomocowe |

Wszystkie dane zostają na urządzeniu. Aplikacja niczego nie wysyła i nie ma kont użytkowników.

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
| `npx expo export --platform web` | Statyczna wersja webowa w katalogu `dist` |

## Struktura

| Ścieżka | Zawartość |
| --- | --- |
| `App.tsx` | Zakładki i stan aplikacji |
| `src/screens` | Ekrany: Dziś, Dziennik, Biblioteka, Profil |
| `src/data/exercises.ts` | Ćwiczenia modułów A–C i plan 14 dni |
| `src/storage.ts` | Zapis lokalny (profil, wpisy) |
| `src/content/chapters.ts` | Treść kompendium generowana z `docs/kompendium` |
| `docs/` | Kompendium, plan 90 dni, biblioteka źródeł, plany YouTube i specyfikacja aplikacji |

## Dalsze kroki

1. Dwa tygodnie własnego używania i poprawki na podstawie dziennika.
2. Laboratorium emocji i dziennik ABC (moduły wersji 2 ze specyfikacji w `docs/projekt/aplikacja.md`).
3. Plik instalacyjny na Androida (EAS Build) i wersja testowa na iOS.
4. Trener AI i symulator rozmów — po decyzji, czy model ma działać lokalnie, czy przez API.
