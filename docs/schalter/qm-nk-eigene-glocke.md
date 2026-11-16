# Runbook · Schalter `qm:nk_eigene_glocke` — eigene Glocke des QM für jede neue Abweichung

14.11.2026 (P84, Zug 41, C-QM ; Quelle feat/qcm-los-q1 @e7660513e3, QCM E4.b vom 30.10.2026). Client:
`src/lib/audit/nichtkonformitaeten.js` (`melde`, `nkQmNeuMeldung`). Keine Migration.
Bänke: `src/__tests__/qcm-los-q1/qcm-los-q1.test.js` (EIN), `src/__tests__/m5-t41-p84/p84-schalter-aus.test.js` (AUS).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Eine neue Abweichung läutet bei der gemeinsamen Liste
  (`NK_MELDEN_AN`), das QM darin eingeschlossen.
- EIN: das QM bekommt seine EIGENE Glocke (Typ `nichtkonformitaet_qm_neu`, eigene Kennung), genau einmal, und nicht
  mehr die gemeinsame. Wer selbst QM ist und erfasst, bekommt keine Glocke an sich selbst.

## Einschalten
```sql
update public.app_config set value = value || '{"qm:nk_eigene_glocke": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'qm:nk_eigene_glocke' where key = 'read_from';
```
Keine Daten nachzuspielen: schon gesendete Glocken bleiben ; der Schalter löscht nichts.
