# Schalter `ressourcen:zuweisen_ab_heute_1223` (A4-RESSOURCEN, 23.12.2026)

## Worum es geht
„Zuordnen“ (Fuhrpark, Auto ↔ Mitarbeiter) und „zuweisen“ (Unterkunft, Bedarf) nehmen die Tage der Planwoche. Wer am
Mittwoch zuordnet, trägt die Person ab Montag ein. In der Akte steht dann ein Fahrzeug oder ein Bett für Tage, an denen
sie es nicht hatte. Ein Bußgeld vom Montag schlägt so den falschen Fahrer vor.

## AN
- Hat der Zeitraum schon begonnen, beginnt der Eintrag heute.
- Unterkunft: Das Feld „Einzug am“ steht auf heute und lässt sich innerhalb der Planwoche ändern, auch zurück (Nachtrag).
  Wer ab dem gewählten Tag keine Schicht mehr hat, wird nicht zugewiesen; der Name steht dabei.
- Die freien Betten im Vorschlag zählen ab dem gewählten Tag, die Fahrzeuge ab heute.
- Auch das Urteil zählt ab heute: Wer heute ein Bett oder ein Fahrzeug bekommt, ist „versorgt“ oder „gedeckt“. Sonst
  bliebe die Zeile wegen Montag offen, und der Knopf böte sich noch einmal an.
- Ein ganz vergangener Zeitraum (Nachtrag) und ein künftiger bleiben, wie sie sind.

## Rückweg / Retour: AUS (Standard)
„aus“ oder nicht gesetzt: wie bisher: der ganze Zeitraum der Planwoche.

## Technik
- `app_config.read_from["ressourcen:zuweisen_ab_heute_1223"] = "an"`; fehlt oder anderer Wert: AUS. Keine Migration.
- `src/lib/abHeute1223.js`, gelesen in `FahrzeugBedarf.jsx`, `planBedarf.js`, `UnterkunftBedarf.jsx` und `ukBedarf.js`. Alte Einträge werden nicht geändert.

## Bank
`src/lib/__tests__/ab-heute-1223.test.js`, `src/lib/__tests__/ab-heute-urteil-1223.test.js`.
