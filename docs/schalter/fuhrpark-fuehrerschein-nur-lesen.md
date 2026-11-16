# Runbook · Schalter `fuhrpark:fuehrerschein_nur_lesen` — ohne Recht sagt die Führerschein-Datenbank „Nur lesen“

14.11.2026 (A9, Zug 42, C6 ; PLAN-2 l.24 ; Quelle fix/k3-reparatur-freigabe, 09-M4 @e65e39be14, neu geschrieben). Client:
`src/modules/fuhrpark/components/FuhrparkBereich.jsx` (`FuehrerscheinPanel`). Keine Migration (Serverseite: FZ-01, Zug 41).
Bank: `src/__tests__/m5-t42-a9/a9-fuehrerschein-nur-lesen.test.js`.

## Was der Schalter tut
- Schon im Gel 39 (REV-FUHRPARK 12, P069-02), unabhängig vom Schalter: ohne `sonder.fuehrerschein_pflegen` meldet ✎ den
  Refus sofort beim Tippen, und das Depot lehnt vor dem Schreiben ab — kein Fehler mehr beim Speichern.
- AUS (Standard, kein Eintrag): wie bisher in Prod. Kein zusätzlicher Hinweis.
- EIN: wer das Recht nicht hat, liest über der Liste „👁 Nur lesen: Führerscheine pflegt, wer das Recht „Führerscheine
  pflegen“ hat.“ Die Datenbank bleibt lesbar. Nur Anzeige.

## Einschalten
```sql
update public.app_config set value = value || '{"fuhrpark:fuehrerschein_nur_lesen": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fuhrpark:fuehrerschein_nur_lesen' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
