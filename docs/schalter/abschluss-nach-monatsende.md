# Runbook · Schalter `abschluss:nach_monatsende` — die Tür schließt einen Monat erst nach seinem letzten Tag (FAUTE-A2-partiels-20)

13.11.2026, M2.a2-partiels (Audit 1113, Mineures ; Entscheidung M1 07:48Z, vom Inhaber delegiert : AUD-D16-G5-002 gilt vor Q15).
Nur Client, keine Migration.

Befund : der Bildschirm (`MonatsAbschluss.jsx`, `monatLaeuftNoch`) verbietet die Schließung des laufenden Monats
(Wortlaut 156, AUD-D16-G5-002 : « LA CLÔTURE SUIT LE MOIS CALENDAIRE »). Die Tür `abschlussRepository.schliessen`
folgte noch der älteren Regel Q15 (« on autorise le mois COURANT ») : ein Skript oder eine alte Tür konnte den
laufenden Monat schließen — gemessen auf Staging : Oktober am 08.10 geschlossen, danach 9.897,60 € → 35.203,92 €.

Code : `src/modules/abschluss/monatEnde.js` (`NACH_MONATSENDE`, `nachMonatsendeAn`, `laufenderMonatFehler`),
`repository.js` (`schliessen`). Bank : `src/__tests__/audit-a2-partiels-mineures-1113/abschluss-nach-monatsende.test.js`.
Die Bänke, die Q15 festhalten (agenten-axe-r05-a5 ②, rev-1111-zweiter-gang T2), bleiben unter AUS unverändert grün.

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute (Q15) — jeder künftige Monat abgelehnt, der laufende erlaubt.
- EIN (`"an"`) : auch der LAUFENDE Monat wird abgelehnt (« Ein Monat wird erst nach seinem letzten Tag geschlossen »),
  auch erzwungen. Ab dem 1. des Folgemonats (Berliner Tag) ist er schließbar.

Das nimmt der Tür einen Weg : deshalb AUS geliefert ; der Poseur schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"abschluss:nach_monatsende": "an"}'::jsonb where key = 'read_from';
```
Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung
```sql
update public.app_config set value = value - 'abschluss:nach_monatsende' where key = 'read_from';
```

## Beweis
Lokal (nie Staging/Prod öffnen) : Tür direkt mit dem laufenden Monat — AUS geschlossen (wie heute), EIN abgelehnt ;
der Vormonat bleibt in beiden Stellungen schließbar.
