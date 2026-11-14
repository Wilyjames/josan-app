# Runbook · Schalter `fahrgemeinschaft:handfahrten_ma` — der MA sieht seine Hand-Fahrten und wird benachrichtigt

14.11.2026 (FZ-09, Zug 41, C6b ; Quelle fix/k3-fg-ma @7677639ae4, Audit 07-B-01). Client:
`src/modules/fahrgemeinschaft/repository.js` (`einsteigen`, `aussteigen`, `handwegGlocke`),
`src/modules/fahrgemeinschaft/meineFahrten.js` (`meineHandFahrten`), Anzeige in `src/legacy/App.jsx` (`MaFahrgemeinschaftPanel`).
Keine Migration: der Server liefert dem MA-Konto schon nur seine Fahrten (Projektor „fahrt“, 20261029180700).
Bänke: `src/modules/fahrgemeinschaft/__tests__/k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js` (EIN),
`src/modules/fahrgemeinschaft/__tests__/fz09-schalter-aus.test.js` (AUS), `src/__tests__/m5-t41-fz09/fz09-app-schalter-aus.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Setzt die Dispo jemanden im Bereich „Fahrten“ von Hand ein oder aus,
  klingelt keine Glocke. Die Karte „Meine Fahrgemeinschaft“ zeigt nur bestätigte Fahrgemeinschaften.
- EIN: wer ein- oder ausgesetzt wird, und der Fahrer, bekommen je eine Glocke („Fahrt: du fährst mit“ / „… nicht mehr mit“,
  „Fahrt: neuer Mitfahrer“ / „Mitfahrer ausgestiegen“). Die Karte des MA zeigt zusätzlich seine kommenden Hand-Fahrten
  (Ziel, Tag, Abfahrt, Treffpunkt, ob er fährt), ohne Namen anderer, ohne Adressen.

## Einschalten
```sql
update public.app_config set value = value || '{"fahrgemeinschaft:handfahrten_ma": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fahrgemeinschaft:handfahrten_ma' where key = 'read_from';
```
Keine Daten nachzuspielen: schon gesendete Glocken bleiben, neue kommen nicht mehr ; der Schalter löscht nichts.
