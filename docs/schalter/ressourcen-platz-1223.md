# Schalter `ressourcen:platz_1223` (A4-RESSOURCEN, 23.12.2026)

## Worum es geht
Ordre du Chef vom 23.12., 19:40: Erklärungen und Einstellungen stehen am Telefon vor dem, was man braucht.
In der Fahrzeugliste war im ersten Bild kein einziges Fahrzeug zu sehen; „Auto ↔ Mitarbeiter“ war 21 325 px lang.

## AN (nur bis 40rem Breite, am Computer bleibt alles wie bisher)
- Fuhrpark: Fahrzeugliste, „Auto ↔ Mitarbeiter“, Übergabe-Protokolle: ein Fahrzeug ist eine Zeile mit Kennzeichen, Person und dem Schwersten
  (TÜV abgelaufen, Werkstatt). Antippen öffnet die Karte mit allen Knöpfen.
- Fahrzeugbedarf: beginnt mit „nur offene“; ein Tipp auf das Kästchen zeigt alle.
- Kraftstoff-Anfragen: eine Anfrage ist eine Zeile; entschieden wird wie bisher in der offenen Karte.
- Material-Postfach, „Alle TÜV-Termine“, „Führerscheine“, „Verbrauch einstellen“: je eine Zeile, zugeklappt.
- Erklärungen: zugeklappt unter „So funktioniert es“, am Ende ihres Blocks.
- Nichts fällt weg. Menü und Leiste unten bleiben. Eine Suche, die auf ein Fahrzeug führt, öffnet seine Zeile.

## Rückweg / Retour: AUS (Standard)
„aus“ oder nicht gesetzt: die Schirme wie bisher, ohne ein zusätzliches Element.

## Technik
- `app_config.read_from["ressourcen:platz_1223"] = "an"`. Keine Migration, nichts wird geschrieben.
- `src/modules/gemeinsam/Platz1223.jsx`, `platz1223.js`, `platz1223.css`. Die Breite wird beim Öffnen gelesen: Drehen verliert keine Eingabe.

## Bank
`src/modules/gemeinsam/__tests__/a4-platz-1223.test.jsx`.
