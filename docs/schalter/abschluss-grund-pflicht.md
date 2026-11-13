# Runbook · Schalter `abschluss:grund_pflicht` — « Trotzdem schließen » nur mit Grund (FAUTE-A2-partiels-25)

13.11.2026, M2.a2-partiels (Audit 1113, Mineures). Nur Client, keine Migration.

Befund : `src/modules/abschluss/repository.js` (`schliessen`) nahm `erzwungen: true` ohne `notiz` an. Die Regel 17-M3
(Grund Pflicht) hielt nur der Dialog (`dialogTexte.js`). Eine erneute Schließung überschrieb den alten Grund, und der
`verlauf` des Monats behielt keinen Grund.

Code : `src/modules/abschluss/grundPflicht.js` (`GRUND_PFLICHT`, `grundPflichtAn`, `erzwungenOhneGrund`),
`repository.js` (`schliessen`). Bank : `src/__tests__/audit-a2-partiels-mineures-1113/abschluss-grund-und-person.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute — die Tür nimmt `erzwungen` auch ohne Grund an.
- EIN (`"an"`) : `erzwungen: true` ohne Grund (leer oder nur Leerzeichen) → Ablehnung « Trotzdem schließen braucht einen Grund. ».
  Der Dialog liefert den Grund schon immer : am Bildschirm ändert sich nichts ; nur Aufrufer ohne Grund (Skripte, alte Türen) werden abgewiesen.
- In BEIDEN Stellungen (ohne Schalter, nichts geht verloren) : jeder Eintrag « geschlossen » im `verlauf` des Monats trägt jetzt seinen Grund (`notiz`).

Das nimmt einem Aufrufer einen Schreibweg : deshalb AUS geliefert ; der Poseur schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"abschluss:grund_pflicht": "an"}'::jsonb where key = 'read_from';
```
Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung
```sql
update public.app_config set value = value - 'abschluss:grund_pflicht' where key = 'read_from';
```

## Beweis
Lokal (nie Staging/Prod öffnen) : « Trotzdem schließen » mit Grund → geschlossen, Grund im Verlauf ; Tür direkt mit
`erzwungen: true` ohne `notiz` → AUS angenommen, EIN abgelehnt.
