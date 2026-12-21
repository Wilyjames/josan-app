# Runbook · Schalter `notation:relecture_attendue` — die Notation-Ansicht wartet auf das Neuladen

14.11.2026 (P85, Zug 41, C-QM ; Quelle sim5/korrektur-o5, FAMILLE ABW-FUHRPARK-01 O5). Client:
`src/modules/notation/hooks.js` (`aktion`). Keine Migration.
Bank: `src/__tests__/m5-t41-p85/p85-schalter-aus.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Nach einer Notation-Aktion wird neu geladen, ohne darauf zu warten:
  das Formular kann sich schließen, bevor die Liste die Änderung zeigt.
- EIN: die Aktion wartet auf das Neuladen ; erst dann schließt das Formular (`setForm(false)`). Ein Fehler beim Neuladen
  lässt die schon gespeicherte Aktion nicht scheitern (nur eine Warnung).

## Einschalten
```sql
update public.app_config set value = value || '{"notation:relecture_attendue": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'notation:relecture_attendue' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
