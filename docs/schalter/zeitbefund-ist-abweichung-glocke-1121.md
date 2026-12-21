# Runbook · Schalter `zeitbefund:ist_abweichung_glocke_1121` — die Glocke « Abweichung Ist/Soll » fällt, sobald die Ist-Zeit bestätigt ist

21.11.2026, M8.material (Nacht 20→21.11, Kreis Disposition ↔ Mitarbeiter, n°140). Ja von M3 zum Codieren (Bus yh6f, DECISIONS-36 B). Nur Client, keine Migration, kein Recht geändert. Standard AUS.

Befund (Bus whb7 / k08v) : Wird eine Ist-Zeit « offen » geschrieben (Sakra, Einsatzleitung ohne Freigabe ; oder der Mitarbeiter außerhalb der Toleranz, MaPlan), läutet bei der Einsatzleitung « Abweichung Ist/Soll » (wichtig, Glocke `ist-abweichung:<Feld>`). Niemand nahm sie zurück : weder die Bestätigung der Ist-Zeit (« ok ») noch ihr Löschen. Sie blieb bei JEDEM Einsatzleiter ungelesen stehen.

Code : `src/modules/zeitbefund/istAbweichungGlocke.js` (`IST_ABWEICHUNG_GLOCKE_SCHALTER`, `istAbweichungGlockeAn`, `istAbweichungGlockeId`, `istAbweichungGlockeAus`) ; in `src/modules/zeitbefund/repository.js` zwei Aufrufe am Ende bestehender Zeilen (`istSetzen` : nach dem Schreiben, und beim unveränderten zweiten Klick) und ein Import — 1567 Zeilen wie vorher.
Bank : `src/__tests__/m8-nuit-1121/zeitbefund-ist-abweichung-glocke.test.js` (beide Stellungen, Zeuge der Karten, stumme Tür / werfende Tür ; rot auch mit der Produktionskarte 0951Z).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. Die Tür des Zurückziehens wird nicht einmal aufgerufen.
- EIN (`"an"`) :
  - Das Büro schreibt die Ist-Zeit eines Feldes so, dass es nicht mehr « offen » ist (bestätigt, oder gelöscht ; auch : dieselbe bestätigte Zeit noch einmal) → die Glocke `ist-abweichung:<Feld>` wird zurückgezogen, für das ganze Büro.
  - Bleibt das Feld « offen » (neue offene Zeit), wird nichts aufgerufen. Schreibt der Mitarbeiter selbst, wird nichts aufgerufen.
  - Immer im HINTERGRUND : die Geste wartet nie auf die Glocken-Tür (offline, totes Netz) ; ein Fehler dort bleibt in der Konsole.
- Keine Ist-Zeit und kein Zeitbefund wird anders geschrieben, keine Rechnung ändert sich, kein neues Recht, kein neuer Text. Bei der Einsatzleitung verschwindet eine Glockenzeile, das Abzeichen sinkt.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Die gesammelte Glocke « rückwirkend » (eigene Kennung, eigener Schalter) wird nicht angefasst.
- Glocken von Ist-Zeiten, die VOR dem Einschalten bestätigt wurden, bleiben, bis jemand dasselbe Feld noch einmal bestätigt (kein Aufräumlauf in diesem Los).

## Einschalten
```sql
update public.app_config set value = value || '{"zeitbefund:ist_abweichung_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einer Ist-Zeit, die geklärt ist.
