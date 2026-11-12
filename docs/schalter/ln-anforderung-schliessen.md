# Runbook · Schalter `ln:anforderung_schliessen` (REV-LN 1111 · Entscheidung Nr. 15, anforderungen D2)

Client: `src/modules/ln/anforderungSchliessen.js`, aufgerufen aus `lnRepository.einreichen` nach dem erfolgreichen
Schreiben. Bank: `src/__tests__/rev-ln-1111/rev-ln-n15-anforderung-schliessen.test.js`. Keine Migration.

- AUS (Standard, kein Eintrag): nichts ändert sich — die Anforderung « Leistungsnachweis senden » bleibt offen.
- EIN: nach einem Upload beantwortet der Client die älteste offene Anforderung `ln_anfordern` des Mitarbeiters
  (`team_fuer_dich_lesen().offen`) mit `{ beleg: <fileId> }` — die einzige Antwort, die sie schließt (D2).
  Best-effort: ein Fehler lässt den Upload unberührt. Keine Daten werden umgeschrieben.

```sql
-- EIN (Geste von le propriétaire)
update public.app_config set value = value || '{"ln:anforderung_schliessen": "ein"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'ln:anforderung_schliessen' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.
