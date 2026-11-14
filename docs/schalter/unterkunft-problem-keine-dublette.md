# Schalter `read_from["unterkunft:problem_keine_dublette"]` — dieselbe Panne läutet nicht zweimal

M1.ba-18, 14.11.2026. UK-10 (l4c-d1). Keine Migration.
Bank : `src/modules/unterkunft/__tests__/uk10-ohne-monat-und-ohne-dublette.test.js` (②).
Ort der Regel : `ukProblemGlockeSchonDa()` in `src/modules/unterkunft/repository.js`.

## Was der Schalter tut

Unter `unterkunft:problem_fall` (T03) wird die Meldung zu einem FALL : der gleiche offene Fall
wird unverändert zurückgegeben, und die Glocke trägt dann eine stabile `id`
(`ukProblemGlockenId`), die `melde` ersetzt statt anzuhängen. Ist JENER Schalter aus — der
heutige Zustand —, bleibt KEINE Wache : zwei Klicks, oder zwei Personen, die dieselbe Panne
beschreiben, legten zweimal drei gleiche Glocken.

Diese Tür kann sich nicht über eine `id` wachen : der einzige stabile Schlüssel wäre der FREIE
TEXT, und das Haus hat keinen geteilten Fingerabdruck, um einen daraus zu bilden (eine dritte
private Kopie zu bauen ist genau das, was die Doktrin S-072 verbietet). Sie wacht sich also,
indem sie IHREN KASTEN LIEST, wie `dokumentation#senden`.

| Wert | Verhalten von `unterkunftProblemMelden` |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : jede Meldung läutet, auch die wortgleiche. |
| `"an"` | solange die gleiche Glocke (Typ, Titel, Text) noch im Kasten liegt, kommt keine zweite dazu. |

Ist das Problem bearbeitet und seine Glocke zurückgezogen, ist eine erneute Meldung eine NEUE
Tat — und sie läutet. Schlägt das Lesen des Kastens fehl, wird geläutet : der Schalter bringt
niemanden zum Schweigen. Die Verlauf-Spur (`problem_gemeldet`) wird nicht angetastet.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'unterkunft:problem_fall', value ->> 'unterkunft:problem_keine_dublette' from public.app_config where key = 'read_from';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"unterkunft:problem_keine_dublette": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : dieselbe Panne zweimal melden — Unterkunft, Verwaltung und
Einsatzleiter dürfen sie je EINMAL im Kasten haben.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'unterkunft:problem_keine_dublette' where key = 'read_from';
```
