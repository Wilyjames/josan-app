# Schalter `koordination:uebergabe_am_garde_1130` — `uebergabeAm` nur so, wie die App es schreibt

30.11.2026, M3 Welle 4 G4 (Punkt 4 b, C43). Migration `20261130198300_g4_uebergabe_am_garde.sql` — die Garde steht in der
bestehenden Trigger-Funktion von `state:koordination` (`app_state_gf03_zuweisen`, `trg_18_gf03_koordination_zuweisen`),
kein neuer Trigger. Standard AUS.

## Befund
`uebergabeAm` (todoSpeichern, 196100) bestimmt den Beginn der Eskalationsfrist (`koordination:eskalation_ab_uebergabe_1130`,
AN) und unter 198200 die Episode. Kein Server-Wächter prüfte es : ein Datum in zehn Jahren (nie eskaliert), täglich « jetzt »
ohne Trägerwechsel (Frist läuft endlos neu), Formen, die Browser und Server verschieden lesen.

## Was der Schalter tut (`"an"`)
Für jede Aufgabe, deren `uebergabeAm` NEU oder GEÄNDERT und nicht null ist :
1. Form `AAAA-MM-TTTHH:MM:SS.mmmZ` (toISOString) und lesbar ;
2. höchstens `now() + 5 min` ;
3. bei einer schon vorhandenen Aufgabe : ist der Wert neuer als der alte (oder gab es keinen), muss sich der Träger ändern
   (`besitzerRolle`, sonst `besitzerId`).
Unverändert, entfernt, null oder älter : geht immer durch. Sonst 42501 `uebergabe_am_verweigert`, nichts wird geschrieben.
Der Server selbst (ohne Sitzung) wird nicht geprüft. Bank : die ECHTE `todoSpeichern` erzeugt die Werte — alle gehen durch.

## Vor dem Einschalten (offen)
Ein offline gespeicherter, später nachgespielter Trägerwechsel, dessen Aufgabe inzwischen schon beim selben Träger steht,
trägt ein neueres `uebergabeAm` ohne Trägerwechsel gegenüber der Zeile in der Datenbank : er würde abgelehnt. Prod
30.11 : 8 Aufgaben, 0 mit `uebergabeAm` ; Browser-Uhren (event_log, 30 Tage) : 0 mehr als 1 min vor.

## Einschalten
```sql
update public.app_config set value = value || '{"koordination:uebergabe_am_garde_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'koordination:uebergabe_am_garde_1130'` (nie DELETE). Vollständig : die Inverse (Prod-Körper 4344a038).

## Bank
`src/__tests__/v4-g4/uebergabe-am-garde-pglite.test.js`.
