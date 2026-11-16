# Runbook · Schalter `notation:abzug_nach_grund` — Krankheit und Stornierung kosten die Note nichts

14.11.2026 (P85, Zug 41, C-QM ; Quelle feat/qcm-nb1 @429fff8032, QCM K27.4b vom 30.10.2026). Client:
`src/modules/durchfuehrung/logic.js` (`ausfallNoteDelta`, `AUSFALL_OHNE_NOTE`, rein), `src/modules/durchfuehrung/repository.js`
(Tor „nicht durchgeführt“). Keine Migration für diesen Schalter.
Bänke: `src/__tests__/qcm/k4-qcm-nb1.test.js` (EIN), `src/__tests__/m5-t41-p85/p85-schalter-aus.test.js` (AUS).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Jede Schicht „nicht durchgeführt“ kostet −5 auf die Zuverlässigkeitsnote,
  gleich welcher Grund.
- EIN: „Krank gemeldet“ und „Einsatz kurzfristig storniert“ kosten nichts ; wird der Grund nachträglich auf einen dieser
  beiden korrigiert, wird der schon gebuchte Punkt zurückgenommen. „Durch andere Person ersetzt“ bleibt bei −5
  (Entscheid offen), alle anderen Gründe ebenso.

## Einschalten
```sql
update public.app_config set value = value || '{"notation:abzug_nach_grund": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'notation:abzug_nach_grund' where key = 'read_from';
```
Unter EIN zurückgenommene Punkte kommen beim Ausschalten NICHT von selbst wieder ; neue Ausfälle kosten wieder −5.
