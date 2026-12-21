# Runbook · Schalter `qm:nk_bewertung_offen` — Arbeitsliste des QM für neue Abweichungen

14.11.2026 (P84, Zug 41, C-QM ; Quelle feat/qcm-los-q1 @e7660513e3, QCM E4 vom 30.10.2026, Audit 24-5). Client:
`src/lib/entscheidungen.js` (Regel `nk_bewertung_offen` in `SCHALTER_REGELN`), `src/lib/audit/nichtkonformitaeten.js`
(`nkOffeneSchritte` → `bewertungOffen`, `nkQuellen`). Keine Migration.
Bänke: `src/__tests__/qcm-los-q1/qcm-los-q1.test.js` (EIN), `src/__tests__/m5-t41-p84/p84-schalter-aus.test.js` (AUS).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Die Entscheidungsliste kennt die Regel nicht ; die Quelle
  `nkBewertungOffen` wird nicht geliefert. Die Liste ist dieselbe, bis aufs Bit.
- EIN: jede erfasste, noch nicht bewertete Abweichung steht beim QM als „Neue Abweichung — bewerten“ (Ziel:
  Abweichungsregister). Sie verschwindet, sobald die Abweichung bewertet ist.

## Einschalten
```sql
update public.app_config set value = value || '{"qm:nk_bewertung_offen": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'qm:nk_bewertung_offen' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
