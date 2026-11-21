# Runbook · Schalter `lohn:abrechnung_loeschen_glocke_1121` — eine gelöschte Lohnabrechnung nimmt ihre Glocke mit

21.11.2026, M8.lohn (Nacht 20→21.11). Ja von M3 (Bus 607w, Punkt 5 : Bulletin B). Nur Client, keine Migration. Standard AUS.

Befund (M8.personal, Bus al63) : Lohn › Lohnabrechnungen. Das Hochladen läutet beim Mitarbeiter « Deine Lohnabrechnung ist da » (Glocke `lohn:<Mitarbeiter>:<Monat>:<Datei>`, der Text nennt den Dateinamen). Der 🗑 löschte Zeile und Datei — die Glocke blieb. Eine Abrechnung, die versehentlich beim FALSCHEN Mitarbeiter lag und gelöscht wurde, ließ bei ihm eine Glocke mit dem Dateinamen stehen, die auf ein Profil ohne diese Abrechnung führt.

Code : `src/modules/lohn/abrechnungGlocke.js` (`ABRECHNUNG_LOESCHEN_GLOCKE_SCHALTER`, `abrechnungLoeschenGlockeAn`, `lohnAbrechnungGlockeId`, `lohnAbrechnungGlockeAus`) ; in `src/legacy/App.jsx` zwei ERSETZTE Zeilen (Import am Ende von Zeile 281, der 🗑 in Zeile 13879) — 22520 Zeilen wie vorher.
Bänke : `src/__tests__/m8-nuit-1121/lohnabrechnung-loeschen-glocke.test.js` und `lohnabrechnung-glocken-tabellen-pglite.test.js` (Weg TABELLEN, alle Migrationen, RLS : das Büro zieht zurück, der Mitarbeiter sieht sie nicht mehr).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. Die Tür des Zurückziehens wird nicht aufgerufen.
- EIN (`"an"`) : nach dem Löschen wird die Glocke dieser Abrechnung zurückgezogen (die Kennung ergibt sich aus der gelöschten Zeile ; andere Abrechnungen desselben Monats bleiben). Im HINTERGRUND : das Löschen wartet nie auf die Glocken-Tür ; ein Fehler dort bleibt in der Konsole.
- Keine Lohndaten werden anders geschrieben, kein neues Recht, kein neuer Text.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Glocken von Abrechnungen, die VOR dem Einschalten gelöscht wurden, bleiben (kein Aufräumlauf).

## Einschalten
```sql
update public.app_config set value = value || '{"lohn:abrechnung_loeschen_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren.
