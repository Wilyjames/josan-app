# Runbook · Schalter `nk:keine_doppel_massnahme` — dieselbe Maßnahme, dieselbe Frage nur einmal

14.11.2026 (P86, Zug 41, C-QM ; Quelle l4c-d1 @17d296bb40, D1 Gate Sweep ⑦). Client:
`src/lib/audit/nichtkonformitaeten.js` (`massnahmeHinzufuegen`, `erklaerungAnfordern`). Keine Migration.
Bank: `src/__tests__/m5-t41-p86/p86-keine-doppel.test.js` (AUS und EIN).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Doppelte Einträge werden nur über die Sendekennung (`clientRequestId`)
  erkannt. Wer ohne Kennung zweimal dieselbe Maßnahme oder dieselbe Frage abschickt, erzeugt zwei Einträge.
- EIN: dieselbe Maßnahme (gleiche Art, Text, Verantwortlicher, Frist ; eine zurückgezogene zählt nicht) und dieselbe
  noch offene Frage an dieselbe Person werden nur einmal eingetragen — auch ohne Kennung. Die Kennung entscheidet weiter
  zuerst. Bestehende Doppel bleiben, wie sie sind.

## Einschalten
```sql
update public.app_config set value = value || '{"nk:keine_doppel_massnahme": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'nk:keine_doppel_massnahme' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
