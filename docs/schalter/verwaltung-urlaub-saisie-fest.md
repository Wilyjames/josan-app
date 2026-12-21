# Urlaub: der Anspruch ist die Eingabe (`verwaltung:urlaub_saisie_fest`)

Stand: Fix Urlaub 11.11.2026, Zweig `m2/fix-conges-1111` (Zug 34). Client `src/modules/verwaltung/urlaubSaisieFest.js` (Schalter, Fiche → Konto), `src/modules/verwaltung/urlaubHalbtag.js` (rein), `src/modules/lohn/bueroUrlaubHalbtag.js` (Büro-Kalender). Bänke: `src/modules/verwaltung/__tests__/banc-conges-1111-anspruch-und-rest.test.js` (28 Fälle, je Modus ein Block), `src/modules/verwaltung/__tests__/fix-conges-1111-saisie-fest.test.js`. Keine Migration, kein SQL außer dem Schalter.

Regel des Inhabers: **der Anspruch ist die eingegebene Zahl; der Rest sinkt mit den genehmigten Tagen und mit den Korrekturen.** Standard ist AUS. AUS heißt: Verhalten wie heute, byte-gleich (Bank, Block [AUS]: die drei Fehler unten als « comportement prod (faute connue) »).

## Der Schalter

Ein Wert in `app_config.read_from`. Fehlt er oder steht etwas anderes als `"ein"`, ist er AUS. Der Client liest die Karte alle 5 Minuten neu (`readFromKarte`).

| Fehler (Bank, AUS rot) | EIN | Wo |
|---|---|---|
| ① Verwaltung gibt 24 für einen Vollzeit ein → gespeichert als `""` („Standard“); wechselt der Vertrag zu Teilzeit, zeigt jeder Schirm 12 | Eine Eingabe gleich dem Vertrags-Standard bleibt eine ZAHL. Das Formular füllt den Standard nicht mehr vor (er steht grau im Feld): „Speichern“ ohne Eingabe erfindet keine Zahl. Leer bleibt `""` (Standard aus Vertrag, n°64 unverändert). | `urlaubAnspruch.js#anspruchZumSpeichern`, `VerwaltungBereich.jsx` (`start`) |
| ② „Urlaub ½“ im Büro-Kalender erreicht das Urlaubskonto nie (Rest 24 statt 23,5) | „Monat übernehmen“ bucht den halben Tag über `urlaubVerbuchen` (`halb`, Register-Eintrag `buero-halb:<maId>:<Tag>`, 0,5). Die Zeile der gearbeiteten Hälfte in den Papierkorb → `urlaubStornieren`, 0,5 zurück. Die Büro-Hälfte verdrängt den halben Urlaubstag nicht; ein Krank mit AU gibt 0,5 zurück, nicht 1. | `BueroKalender.jsx#uebernehmen`, `buero.js#loeschen`, `repository.js#urlaubVerbuchen/urlaubStornieren`, `logic.js#verdraengteUrlaubstage/urlaubGenommenEffektiv` |
| ③ Zwei Felder für einen Anspruch (`urlaubKonto.anspruch` gegen `ma.urlaubTage`): bei Teilzeit gewinnt die Verwaltung immer, die spätere Korrektur „Urlaub/J.“ des Lohnmanagers ändert nichts | „Urlaub/J.“ in der Büro-Fiche (`bueroFicheAendern`) schreibt AUCH ins Konto, durch die Tür des Formulars (`urlaubSpeichern`, genommen/Übertrag unverändert). Das Konto trägt so immer die letzte Eingabe, gleich von wem und gleich welcher Vertrag. Jede Änderung des Anspruchs ist datiert (`urlaubKonto.anspruchAm`). | `bueroPersonal.js#bueroFicheAendern`, `urlaubSaisieFest.js#urlaubAnspruchAusFiche`, `repository.js#urlaubSpeichern` |

Warum ein Datum NEU: `zugeordnetAm` des Kontos bewegt sich bei jeder Buchung (Verbuchen, Storno), ist also kein Datum der Anspruchs-Eingabe; der Verlauf trägt Daten, wird aber von keinem Schirm gelesen. Die Regel „die letzte gewinnt“ hängt nicht am Datum: beide Türen schreiben dasselbe Feld, die serielle Tür ordnet sie. `anspruchAm` ist die Spur.

## Was nicht angefasst wird

- Bestehende `""` im Konto bleiben `""` — keine Migration, nichts wird erfunden.
- Bei AUS: der Standard 24/12, wenn nichts eingegeben ist (Entscheidung n°64). Bei EIN gilt seit 12.11 „nicht erfasst“ (Abschnitt unten).
- Bei AUS: der Hinweis „Urlaubsanspruch anteilig gekürzt“ im Lohn-Monat (Entscheidung B5). Bei EIN: siehe unten.

## Grenzen (bekannt)

- Die Spalte „Urlaub/J.“ der Stammdaten-Tabelle (`src/legacy/App.jsx`, Zeile 19336) schreibt nur `ma.urlaubTage`, nicht ins Konto: dort gewinnt bei EIN weiter ein Zahl-Konto. Patch für das Team von App.jsx steht im Bericht `rendu-fix-conges.md`.
- Eine Zeile der halben Hälfte, die aus dem Papierkorb zurückkommt (`wiederherstellen`), bucht den halben Urlaubstag nicht neu: der Lohnmanager klickt ihn erneut.
- Ein ganzer Urlaubsantrag auf einem Tag, der schon als halber Tag gebucht ist, zählt diesen Tag nicht noch einmal (`neueUrlaubstage`, „ein Tag zählt einmal“).

## Einschalten / Ausschalten (nur A)

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"verwaltung:urlaub_saisie_fest":"ein"}'::jsonb where key = 'read_from';
-- AUS (Rückweg) : der Schlüssel fällt weg ; geschriebene Zahlen und halbe Tage bleiben im Konto und werden weiter gelesen
update public.app_config set value = value - 'verwaltung:urlaub_saisie_fest' where key = 'read_from';
```

Rückweg-Hinweis: nach AUS bleiben die bei EIN geschriebenen Werte stehen (Zahl statt `""`, halbe Tage im Register mit `halb: true`). Die Lesung der halben Tage folgt den Daten, nicht dem Schalter — der Rest bleibt richtig; nur neue Buchungen laufen wieder wie heute.

## Bank

```
npx vitest run src/modules/verwaltung/__tests__/banc-conges-1111-anspruch-und-rest.test.js   # 58/58 : Block [AUS] (29) + Block [EIN] (29)
npx vitest run src/modules/verwaltung/__tests__/fix-conges-1111-saisie-fest.test.js          # 9/9
```

Jeder Block setzt den echten Schalter (`_readFromFuerBank`) und prüft, dass er so gelesen wird. Die drei Fehler der Prod stehen im Block [AUS] als « AUS : comportement prod (faute connue) » (12 · 24 · 22), im Block [EIN] als Regel (24 · 23,5 · 24).

## 12.11.2026 — „nicht erfasst“ (Entscheidung des Inhabers)

Bei EIN: ist nichts eingegeben (weder `urlaubKonto.anspruch` noch „Urlaub/J.“ der Fiche), zeigt jeder Schirm den Anspruch **„nicht erfasst“** und den Rest **„—“**. Kein 24/12 mehr aus dem Vertrag, und nichts wird gerechnet (kein Rest, keine Tage von einem Standard abgezogen). Bei AUS: Prod, unverändert.

- Ein Wort, eine Konstante: `URLAUB_NICHT_ERFASST` (`urlaubSaisieFest.js`), immer über `tt(…)`.
- Ein Standard für alle Schirme: `urlaubAnspruchStandardFest(ma)` — AUS = `urlaubsAnspruchStandard(ma)`; EIN = nur „Urlaub/J.“, sonst `null`.
- Schirme: Verwaltung (Tabelle, Dossier, Formular-Hinweis und Platzhalter, Kopf-Hinweis), Büro-Personal (Spalte und Feld „Urlaub/J.“), App MA (`maDesign2/stunden/Stunden.jsx`), Antragskarte (`useUrlaubVorschau.js` → „Rest unbekannt“), B5 im Lohn-Monat (`AbwesenheitHinweise.jsx`: „… N Werktage → Urlaubsanspruch nicht erfasst“, keine Kürzung aus dem Vertrag).
- `src/legacy/App.jsx` (Stammdaten-Spalte, MaStunden) liegt bei A.u-app1.

```
npx vitest run src/modules/verwaltung/__tests__/banc-conges-1111-nicht-erfasst.test.js
```
