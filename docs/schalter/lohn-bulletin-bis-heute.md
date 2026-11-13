# Runbook · Schalter `lohn:bulletin_bis_heute` (13.11.2026 · M1.a3-app, faute A3-app-T6-01)

Client: `printLohnabrechnung` (`src/legacy/App.jsx`, l.16138-16143), « 📄 Lohnabrechnung als PDF » im Lohn-Monat ›
Mitarbeiter-Verlauf. Gelesen über `stammSchalterAn` (Wert `"an"`). Bänke:
`src/__tests__/audit3-1113/a3-app/A3-app-T6-01-bulletin.rouge.test.js`,
`src/__tests__/audit3-1113/a3-app-fix/A3-app-T6-01-bulletin-bis-heute.test.js`. Keine Migration, keine Daten.

Befund: das PDF wählte seine Einsätze nur nach `wirk.zaehlt`. Die Tabelle « LOHN-GRUNDLAGE » derselben Ansicht geht durch
`zaehltMit` mit der Tagesgrenze (`bisTag`/`bisJetzt`, AUD-D16-G5-010). Eine Schicht später im Monat stand mit ihrer
Aufstockung im Brutto des PDFs, aber nicht in der Tabelle.

- AUS (Standard, kein Eintrag): nichts ändert sich; das PDF ist das von ee18deeb2c.
- EIN: das PDF zählt nur, was die Tagesgrenze des Lohn-Monats zählt: keine Schicht nach heute, keine Schicht von heute,
  die noch nicht zu Ende ist. Für einen vergangenen Monat ändert sich nichts.

Wer verliert was (bei EIN): Lohnbuchhaltung, GF, Administrator — im PDF eines LAUFENDEN Monats verschwinden die Zeilen
der Schichten, die noch nicht stattgefunden haben (sie standen im Brutto, wurden aber nicht bezahlt). Kein Lesen, keine
Ansicht, kein anderes Profil.

Bleibt offen (nicht Teil dieses Schalters): VMA, AZK-Geld und die Kategorien des Moduls fehlen dem PDF weiter; das
verlangt den Aufruf (l.16866, Wagen W13 von M3) mit den Daten von `useLohnMonatQuellen`.

```sql
-- EIN (Geste des Eigentümers)
update public.app_config set value = value || '{"lohn:bulletin_bis_heute": "an"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'lohn:bulletin_bis_heute' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.
