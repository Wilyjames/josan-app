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
Unverändert, entfernt, null oder älter : geht immer durch. ~~Sonst 42501 `uebergabe_am_verweigert`, nichts wird geschrieben.~~
**G4-fix (Migration `20261130198700_g4fix_uebergabe_am_neutralisieren.sql`)** : sonst wird NEUTRALISIERT, nicht mehr
abgelehnt — das `uebergabeAm` DIESER Aufgabe bekommt in NEW seinen alten Wert zurück (aus der Zeile in der Datenbank ;
entfernt, wenn die Aufgabe keins hatte oder neu ist), der Rest des Schreibens geht durch. Für alle drei Regeln.
Der Server selbst (ohne Sitzung) wird nicht geprüft. Bank : die ECHTE `todoSpeichern` erzeugt die Werte — alle gehen durch.

## Vor dem Einschalten — erledigt (G4-fix, 198700)
Der Fall der Relecture : ein Dritter hängt A → B um 10:00 um ; ein Offline-Gerät macht dieselbe Umhängung um 10:30 und
spielt sie nach ; die Drei-Wege-Zusammenführung (`dreiWegeZusammenfuehren`) ergibt B / 10:30, die Datenbank trägt
B / 10:00 → Regel ③ lehnte ab, und das GANZE nachgespielte Schreiben (`state:koordination` ist EIN Dokument : andere
Aufgaben, Ziele, Berichte) ging verloren. Jetzt : `uebergabeAm` bleibt 10:00, der Rest wird geschrieben.

Entscheidung für ① (Form toISOString) und ② (> jetzt + 5 min) : ebenfalls NEUTRALISIEREN, nicht ablehnen.
- « Nie ein legitimes Schreiben verlieren » : eine Ablehnung verliert das ganze Dokument, die Neutralisierung nur das
  Datum. ② kann ein LEGITIMES Schreiben treffen (todoSpeichern auf einem Gerät, dessen Uhr mehr als 5 min vorgeht : die
  Umhängung, der Titel, die anderen Aufgaben wären weg) ; ① trifft nur Werte, die die App nicht schreibt, aber in einem
  ganzen Dokument (wiederhergestellte Aufgabe, Zusammenführung) nähme die Ablehnung das Legitime daneben mit.
- Das Gefälschte bleibt wirkungslos : die Datenbank behält den alten Wert, die Eskalation startet weder später noch
  früher als ohne das Schreiben. Kein Bildschirm liest den 42501 (`uebergabe_am_verweigert` kommt im Client nicht vor).
- Preis : bei einer Umhängung von einem Gerät mit vorgehender Uhr gilt das alte Datum (Eskalation eher früher, nie
  später). Prod : Browser-Uhren (event_log, 30 Tage) 0 mehr als 1 min vor.
- Nach einer Neutralisierung schreibt die Funktion NEW.value neu (jsonb → Text, wie 20261027035900) ; die folgenden
  Trigger sehen den neutralisierten Wert. Das schreibende Gerät hält bis zum nächsten Lesen seinen eigenen Wert (nur
  die Anzeige ; die Eskalation am Server liest die Datenbank).
- Bank : `src/__tests__/v4-g4-fix/uebergabe-am-neutralisieren-pglite.test.js` — die ECHTE `todoSpeichern` und die ECHTE
  `dreiWegeZusammenfuehren` bauen den Nachspiel-Fall : ohne 198700 abgelehnt (rot), mit 198700 geschrieben, `uebergabeAm`
  neutralisiert ; jeder gefälschte Wert : Schreiben geht durch, die Datenbank behält den alten Wert ; AUS : nichts geprüft.

## Einschalten
Erst wenn 198700 in Prod liegt (md5 `app_state_gf03_zuweisen` = `11c70efdfab251c72c5fa1b9743c3596`).
```sql
update public.app_config set value = value || '{"koordination:uebergabe_am_garde_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'koordination:uebergabe_am_garde_1130'` (nie DELETE). Vollständig : ERST die Inverse von 198700
(`supabase/rollback/20261130198700_g4fix_uebergabe_am_neutralisieren_inverse.sql` → Körper 198300, die Garde, die
ablehnt), DANN die von 198300 (Prod-Körper 4344a038). Nie die Inverse von 198300 allein : eine spätere Inverse von 198700
brächte sonst die ablehnende Garde zurück.

## Bank
`src/__tests__/v4-g4/uebergabe-am-garde-pglite.test.js`.
G4-fix (198700) : `src/__tests__/v4-g4-fix/uebergabe-am-neutralisieren-pglite.test.js` (ohne die Migration 5 rot, mit ihr 9/9). G4-fix2 : der Text bleibt beim Neutralisieren byte-gleich (Schlüsselreihenfolge, Format), nur das neutralisierte `uebergabeAm` ändert sich ; vorher ordnete die jsonb-Umschreibung das ganze Dokument neu.
