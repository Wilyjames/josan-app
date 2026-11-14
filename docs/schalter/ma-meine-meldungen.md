# Runbook · Schalter `ma:meine_meldungen` — der MA liest seine eigenen Meldungen wieder

14.11.2026 (FZ-08, Zug 41, C6b ; Quellen a95340ab13, acc7f63d90, 3b8e8380f0, 88f77daa3e). Client:
`src/modules/fuhrpark/meineMeldungen.js` (`meineMeldungen`), `src/modules/fahrgemeinschaft/meineMeldungen.js`
(`meineFgMeldungen`), Anzeige in `src/legacy/App.jsx` (`MaFahrzeugPanel`, `MaFahrgemeinschaftPanel`).
Keine Migration: das Leserecht des Servers besteht schon (Projektor `fg_probleme`, Fuhrpark-Übersicht).
Bänke: `src/__tests__/m5-t41-fz08/fz08-meine-meldungen-schalter-aus.test.js`,
`src/__tests__/u-app3-h-1111/ab11-ab2-0-meine-meldungen-app.test.js`,
`src/modules/fuhrpark/__tests__/ba05-meine-meldungen-pglite.test.js`,
`src/modules/fahrgemeinschaft/__tests__/ba05-fg-probleme-eigene-pglite.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. MEIN FAHRZEUG und MEINE FAHRGEMEINSCHAFT zeigen keine
  Liste „Meine Meldungen“, und die zusätzliche Lesung der FG-Probleme startet nicht.
- EIN: der Mitarbeiter sieht unter „Meine Meldungen“ seine eigenen Pannen und Fahrzeuganfragen (MEIN FAHRZEUG)
  und seine eigenen Fahrgemeinschafts-Probleme (MEINE FAHRGEMEINSCHAFT), jeweils mit Status. Nur Lesen, kein Knopf.
  Bekannte Grenze: FG-Probleme werden am NAMEN erkannt, zwei Namensgleiche sehen sich gegenseitig.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:meine_meldungen": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'ma:meine_meldungen' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
