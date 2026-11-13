# Runbook · Schalter `abschluss:durchfuehrung_sperre` — offene Konstate sperren die normale Monatsschließung (FAUTE-A2-partiels-21)

13.11.2026, M2.a2-partiels (Audit 1113, Mineures ; Entscheidung M1 07:48Z, vom Inhaber delegiert). Nur Client, keine Migration.

Befund : `src/modules/abschluss/logic.js` (`abschlussPruefung`) prüfte keine offenen Feststellungen der Durchführung.
Der Kopf von `src/modules/durchfuehrung/abschluss.js` verspricht : « Un point ROUGE empêche la clôture ».

Code : `src/modules/abschluss/konstatSperre.js` (`DURCHFUEHRUNG_SPERRE`, `durchfuehrungSperreAn`, `konstatPunkt`),
`logic.js` (`abschlussPruefung`, Option `offeneKonstate`, null = AUS), `lohn/components/LohnBereich.jsx` (übergibt
`konstatOffenImMonat` — dieselbe Zählung wie der Lohn — nur wenn EIN).
Bank : `src/__tests__/audit-a2-partiels-mineures-1113/abschluss-durchfuehrung-sperre.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute, Byte für Byte (kein Punkt kommt dazu).
- EIN (`"an"`) : neuer Prüfpunkt « Durchführung festgestellt » ; solange eine Schicht des Monats ohne Feststellung ist,
  ist der Monat nicht « bereit » — die normale Schließung ist gesperrt. « Trotzdem schließen » mit Grund bleibt möglich.

Das nimmt der Monatsschließung einen Weg : deshalb AUS geliefert ; der Poseur schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"abschluss:durchfuehrung_sperre": "an"}'::jsonb where key = 'read_from';
```
Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung
```sql
update public.app_config set value = value - 'abschluss:durchfuehrung_sperre' where key = 'read_from';
```

## Beweis
Lokal (nie Staging/Prod öffnen) : ein Monat mit einer Schicht ohne Feststellung — AUS : « bereit » wie bisher ; EIN :
Punkt « Durchführung festgestellt · 1 offen », nicht bereit ; nach der Feststellung wieder bereit.
