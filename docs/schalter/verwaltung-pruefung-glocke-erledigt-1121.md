# Runbook · Schalter `verwaltung:pruefung_glocke_erledigt_1121` — das zurückgenommene Urteil nimmt die Glocke « Dokument ungültig » mit

21.11.2026, M8.personal (Nacht 20→21.11, Kreis Verwaltung → Mitarbeiter). Nur Client, keine Migration. Standard AUS.

Befund : Personal › Verwaltung › Dokument prüfen. Erklärt die Verwaltung ein Dokument für « ungültig » oder « unklar », läutet beim Mitarbeiter « Dokument ungültig » / « Dokument unklar » mit dem Grund (wichtig, Glocke `dok-pruefung:<Dokument>`). Nimmt die Verwaltung das Urteil zurück und setzt « geprüft », zeigt sein Profil « geprüft » — die Glocke blieb aber stehen, mit dem Grund einer Ablehnung, die es nicht mehr gibt.

Code : `src/modules/verwaltung/pruefungGlocke.js` (`PRUEFUNG_GLOCKE_ERLEDIGT`, `pruefungGlockeErledigtAn`, `erledigtePruefung`, `pruefungGlockeErledigen`) ; in `src/modules/verwaltung/repository.js` ein Aufruf am Ende einer bestehenden Zeile von `dokumentPruefen` und ein Import (4121 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/dok-pruefung-glocke-erledigt.test.js` (beide Stellungen, Ablehnung auf Ablehnung, offline).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentPruefen` ruft `pruefungGlockeErledigen` nicht auf, keine Glocke wird angefasst.
- EIN (`"an"`) : bekommt ein Dokument, das « unklar » oder « ungültig » trug, das Urteil « geprüft », wird die Glocke `dok-pruefung:<Dokument>` zurückgezogen — im HINTERGRUND : die Prüfung wartet nie auf die Glocken-Tür (offline, totes Netz), ein Fehler dort bleibt in der Konsole. Eine Ablehnung, die eine andere ersetzt, zieht nichts zurück (die Glocke wird wie heute ersetzt).
- Kein neues Recht, kein neuer Text, kein Bildschirm ändert sich. Beim Mitarbeiter verschwindet eine Glockenzeile, das Abzeichen sinkt.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Wird das abgelehnte Dokument gelöscht oder durch ein neues ersetzt, bleibt die Glocke (eigenes Los, nicht gemessen).

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:pruefung_glocke_erledigt_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einem Urteil, das zurückgenommen ist.
