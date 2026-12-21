# Runbook · Schalter `fahrgemeinschaft:plaetze_deckel` — nicht mehr Plätze als Sitze

14.11.2026 (FZ-09, Zug 41, C6b ; Quelle fix/k3-fg-ma @7677639ae4, K14.9b). Client:
`src/modules/fahrgemeinschaft/logic.js` (`plaetzeDeckelFehler`, rein), `src/modules/fahrgemeinschaft/repository.js`
(`anlegen`, `plaetzeVonHand`). Keine Migration.
Bänke: `src/modules/fahrgemeinschaft/__tests__/k3-fg-ma-k14-9b-plaetze-deckel.test.js` (EIN),
`src/modules/fahrgemeinschaft/__tests__/fz09-schalter-aus.test.js` (AUS).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Eine Fahrt kann mehr Plätze tragen, als das Fahrzeug Sitze hat.
- EIN: eine Fahrt in einem Fahrzeug des Fuhrparks wird beim Anlegen und beim Ändern der Plätze abgelehnt, wenn die
  Plätze die Sitze übersteigen, mit dem Hinweis „Mehr Plätze (6) als das Fahrzeug Sitze hat (4) — bitte höchstens 4
  eintragen.“ Privatauto oder unbekanntes Fahrzeug: kein Deckel. Bestehende Fahrten werden nicht geändert.

## Einschalten
```sql
update public.app_config set value = value || '{"fahrgemeinschaft:plaetze_deckel": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fahrgemeinschaft:plaetze_deckel' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
