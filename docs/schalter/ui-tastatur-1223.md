# Schalter `ui:tastatur_1223` (Z0-SOCLE, 23.12.2026)

## Worum es geht
Rund 90 Fenster und 140 Felder der App waren mit Tastatur und Screenreader schlecht zu bedienen: Tab lief hinter dem
Fenster weiter, Esc schloss viele Fenster nicht, ein Feld neben seiner Beschriftung hiess nur « Eingabe ».

## Was AN ändert (nur Attribute, Fokus und Tasten; keine Daten, kein Recht, keine Lesung)
- Ein Fenster bekommt beim Öffnen den Fokus, Tab bleibt darin, beim Schliessen geht der Fokus zurück zum Knopf.
- Esc drückt den eigenen Knopf « Schließen », « × » oder « Abbrechen » des obersten Fensters. Eine Rückfrage zu
  ungespeicherten Eingaben kommt also weiter. Nicht aus einem Textfeld, nicht während einer Unterschrift.
- Ein Feld ohne Namen heisst wie seine Spalte und Zeile oder wie die Beschriftung direkt davor.
- Ein Knopf, der nur aus einem Zeichen besteht (×, 🔗), heisst wie sein Hinweistext oder « Entfernen: <Zeile> ».

## Schalter
- `app_config.read_from["ui:tastatur_1223"] = "an"` → AN. Fehlt oder anderer Wert → AUS (Standard): nichts ändert sich.
- Ein Leser: `src/main.jsx`, Code: `src/lib/tastatur1223.js`, Bank: `src/lib/__tests__/tastatur-1223.test.js`.

## Rückweg
`update public.app_config set value = value - 'ui:tastatur_1223' where key='read_from'` (kein Deploy).
