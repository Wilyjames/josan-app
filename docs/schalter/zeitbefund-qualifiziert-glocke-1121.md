# Runbook · Schalter `zeitbefund:qualifiziert_glocke_1121` — die Glocke « Anwesenheit gemeldet — bitte qualifizieren » fällt, sobald der Fall entschieden ist

21.11.2026, M8.lohn (Nacht 20→21.11, Kreis Disposition ↔ Mitarbeiter). Ja von M3 (Bus 607w, Punkt 5). Nur Client, keine Migration. Standard AUS.

Befund (M8.personal, Bus 70q5) : Meldet der Sakra jemanden als abwesend, läutet bei der Einsatzleitung « Anwesenheit gemeldet — bitte qualifizieren » (wichtig, Glocke `zeitbefund:<Fall>`). Niemand nahm sie zurück : weder die Qualifizierung durch die Einsatzleitung noch die Korrektur des Sakra auf « anwesend ». Sie blieb bei JEDEM Einsatzleiter ungelesen stehen ; der zweite öffnete einen Fall, der schon entschieden war.

Code : `src/modules/zeitbefund/qualifiziertGlocke.js` (`QUALIFIZIERT_GLOCKE_SCHALTER`, `qualifiziertGlockeAn`, `qualifiziertGlockeId`, `qualifiziertGlockeAus`) ; in `src/modules/zeitbefund/repository.js` drei Aufrufe am Ende bestehender Zeilen (`qualifizieren` zweimal, `melden` einmal) und ein Import — 1567 Zeilen wie vorher.
Bänke : `src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js` (beide Stellungen, Zeuge der Karten, stumme Tür / werfende Tür) und `zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js` (Weg TABELLEN der Produktion, alle Migrationen, RLS, zwei Konten : Sakra und Einsatzleitung).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. Die Tür des Zurückziehens wird nicht einmal aufgerufen.
- EIN (`"an"`) :
  - Die Einsatzleitung qualifiziert ein Feld, das « abwesend » trug (auch : dasselbe Urteil noch einmal) → die Glocke `zeitbefund:<Fall>` wird zurückgezogen, für das ganze Büro.
  - Der Sakra korrigiert auf « anwesend » oder « offen » → die Glocke, die er ausgelöst hat, wird zurückgezogen.
  - Immer im HINTERGRUND : die Geste wartet nie auf die Glocken-Tür (offline, totes Netz) ; ein Fehler dort bleibt in der Konsole.
- Kein Zeitbefund wird anders geschrieben, keine Rechnung ändert sich, kein neues Recht, kein neuer Text. Bei der Einsatzleitung verschwindet eine Glockenzeile, das Abzeichen sinkt.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Das Mitarbeiterkonto des Sakra bekommt vom Server nur seine eigenen Zeilen von `state:anwesen` : ob das Feld des Kollegen vorher « abwesend » trug, sieht es nicht. Bei « anwesend » / « offen » wird deshalb im Zweifel zurückgezogen — ein Hintergrund-Aufruf je Meldung ; gibt es die Glocke nicht, ändert er nichts. Die Einsatzleitung liest das ganze Feld : ein leeres Feld ruft nichts auf.
- Glocken von Fällen, die VOR dem Einschalten entschieden wurden, bleiben, bis jemand denselben Fall noch einmal anfasst (kein Aufräumlauf in diesem Los).
- Gleiche Familie, nicht in diesem Los : `ist-abweichung:<Feld>` wird von niemandem zurückgezogen, wenn die Ist-Zeit geklärt ist.

## Einschalten
```sql
update public.app_config set value = value || '{"zeitbefund:qualifiziert_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einem Fall, der entschieden ist.
