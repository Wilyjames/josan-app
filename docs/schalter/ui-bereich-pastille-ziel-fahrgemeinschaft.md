# Runbook · Schalter `ui:bereich_pastille_ziel` — Aufrufer Fahrgemeinschaft (G4, Zug 42)

14.11.2026 (G4 / P100, Zug 42, C6b). Die Tür und der Schalter gehören RAPPELS (`src/modules/gemeinsam/ModulBereiche.jsx`) ;
dieses Blatt beschreibt nur den Aufrufer `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` (l.288).
Keine Migration. Bank: `src/__tests__/m5-t42-g4/g4-fg-pastille-ziel.test.js` (AUS und AN).

## Was der Schalter hier tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Die Tür bekommt dieselben Angaben wie heute ; ein Klick auf den
  Bereich öffnet seinen ersten Reiter.
- AN: der Aufrufer gibt der Tür zusätzlich `zahlReiter` mit, Form (b) (Entscheid M4, 14.11.):
  `{ [bereichId]: [ { seg, n }, … ] }`, geordnet. Die Pastille zeigt die Summe der n, der Klick öffnet den ersten Reiter mit n > 0.
  FG: „Vorschläge & Optimierung“ → `[{ seg: "vorschlaege", n: Vorschläge des Tages }]`, „Probleme“ → `[{ seg: "probleme",
  n: offene Probleme }]`. Die Zahlen sind dieselben wie heute. Was die Tür damit tut, regelt RAPPELS.

## Einschalten
```sql
update public.app_config set value = value || '{"ui:bereich_pastille_ziel": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'ui:bereich_pastille_ziel' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
