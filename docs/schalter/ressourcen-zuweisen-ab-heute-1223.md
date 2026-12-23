# Schalter `ressourcen:zuweisen_ab_heute_1223` (A4-RESSOURCEN, 23.12.2026)

## Worum es geht
„Zuordnen“ (Fuhrpark, Auto ↔ Mitarbeiter) und „zuweisen“ (Unterkunft, Bedarf) nehmen die Tage der Planwoche. Wer am
Mittwoch zuordnet, trägt die Person ab Montag ein. In der Akte steht dann ein Fahrzeug oder ein Bett für Tage, an denen
sie es nicht hatte. Ein Bußgeld vom Montag schlägt so den falschen Fahrer vor.

## AN
- Hat der Zeitraum schon begonnen, beginnt der Eintrag heute.
- Die freien Betten im Vorschlag zählen ab heute.
- Ein ganz vergangener Zeitraum (Nachtrag) und ein künftiger bleiben, wie sie sind.

## Rückweg / Retour: AUS (Standard)
„aus“ oder nicht gesetzt: wie bisher: der ganze Zeitraum der Planwoche.

## Technik
- `app_config.read_from["ressourcen:zuweisen_ab_heute_1223"] = "an"`; fehlt oder anderer Wert: AUS. Keine Migration.
- `src/lib/abHeute1223.js`, gelesen in `FahrzeugBedarf.jsx` und `UnterkunftBedarf.jsx`. Alte Einträge werden nicht geändert.

## Bank
`src/lib/__tests__/ab-heute-1223.test.js`.
