# `smart:vorschau_1226` — die Vorschau sieht nach vorn (Heute, Diese Woche, Dieser Monat)

K7, 26.12.2026. Nur in der App, keine Migration. STANDARD AUS. **Empfehlung: an.**

**Profil**: alle Büroprofile, auf der Lage unter « Was kommt » und in « Fehlt in den nächsten Tagen »; dazu Wily bei « Was kommt diese Woche? ». Rechte unverändert.

## Vorher
« Was kommt » kannte nur, was schon eine offene Meldung ist. Scheine, die enden, Wochen ohne Plan, Urlaub, der beginnt, und Feiertage fehlten. « Ohne Datum » war eine Zahl ohne Knopf, « Später » stand nirgends, keine Zeile sagte, bis wann. Wily nannte eine andere Zahl als die Lage.

## Mit dem Schalter
- Je Profil nach seinen Schirmen: Scheine (dieselbe Rechnung wie die Karte « Scheine, die bald enden »), die erste Woche ohne Plan, Plätze ohne Person, Urlaub und Anträge ohne Antwort, Feiertage mit geplanten Schichten. Nie ein medizinisches Papier, nie eine Krankmeldung.
- Jede Zeile sagt bis wann und öffnet etwas. Ab drei gleichen Sachen: eine Zeile, die sich aufklappt.
- « Später » und « Ohne Datum » öffnen sich. Was nicht gelesen ist, steht mit Namen da.
- « Fehlt in den nächsten Tagen » trägt nur, was noch bevorsteht.
- « Mehr dazu » an jeder Zeile: warum, seit wann, bis wann, wer dran ist, « Abgeschlossen, wenn », die Lösung, « Später », « Dossier öffnen ».
- Die ältere Vorschau unter « Mehr » bleibt stehen.
- Wily antwortet aus denselben Fächern: dieselbe Zahl, dieselbe Reihenfolge.

## Einschalten
```sql
update public.app_config set value = value || '{"smart:vorschau_1226": "an"}'::jsonb where key = 'read_from';
```
Zurück: den Eintrag entfernen.

Code: `src/modules/smart/vorschau1226.js`. Bank: `src/modules/smart/__tests__/vorschau-1226.test.jsx`, `scripts/smart-7-1226/vorschau.mjs`.
