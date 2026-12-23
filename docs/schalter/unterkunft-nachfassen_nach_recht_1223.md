# Schalter `unterkunft:nachfassen_nach_recht_1223` (A4-RESSOURCEN, 23.12.2026)

## Worum es geht
Unterkunft, Übersicht, „Belegung nachfassen“: Den Knopf „Noch aktuell“ sieht heute jedes Profil, das die Übersicht öffnet.
Teamleiter und Fahrgemeinschaft dürfen die Unterkunft nur lesen: Sie klicken und lesen danach „Nur die Unterkunft darf eine
Belegung nachfassen.“ Aus dem alten Zweig `fix/k3-waechter-server` (30.10.), nie in Produktion.

## AN
- Der Knopf steht nur bei Profilen, die die Unterkunft schreiben dürfen. Die Zeile selbst bleibt für alle sichtbar.
- Wen die Geschäftsführung in den Stammdaten zusätzlich berechtigt hat, den lässt auch die Prüfung hinter dem Knopf durch.
- Kein Recht wird geändert.

## Rückweg / Retour: AUS (Standard)
„aus“ oder nicht gesetzt: der Knopf wie bisher bei allen, die Prüfung danach. Nichts wird geschrieben.

## Entscheidung
Am 10.11. wurde festgehalten, nichts zu ändern, bis der Inhaber entscheidet (`src/modules/unterkunft/HORS-PERIMETRE-MOD-1111.md`).

## Technik
- `app_config.read_from["unterkunft:nachfassen_nach_recht_1223"] = "an"`; fehlt oder anderer Wert: AUS. Keine Migration.
- `src/modules/unterkunft/nachfassRecht1223.js`, gelesen in `components/UnterkunftUebersicht.jsx`.

## Bank
`src/modules/unterkunft/__tests__/nachfass-recht-1223.test.js`.
