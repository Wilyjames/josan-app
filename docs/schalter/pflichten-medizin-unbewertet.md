# Schalter `read_from["pflichten:medizin_unbewertet"]` — Pflichten und Deckung, medizinische Pflichten ohne Leserecht

Revue pflichten (11.11.2026), D1 · rev-pflichten 5 + 10. Vorbereitung, kein Deploy. Umlegen nur durch den Deploy-Agenten, mit OK des Inhabers.

## Was der Schalter tut
- **AUS (Standard, abwesend oder jeder andere Wert als `"an"`)**: alles wie heute.
- **AN (`"an"`)**: Für ein Profil OHNE `dokumente.medizinisch.select` (`medizinVerdeckt()`) wird eine Dokument-Pflicht eines medizinischen oder kategorielosen Typs (`serverTyp`) in « Pflichten und Deckung » als « nicht bewertet » gelesen und behauptet keine Sperre. Heute steht dort « Nachweis fehlt » / « sperrende Pflicht offen », berechnet aus Unterlagen, die der Server diesem Profil gar nicht liefert (falscher Vorwurf, und ein Hinweis auf die Gesundheitsakte).
- Profile MIT medizinischem Recht (Verwaltung, Geschäftsführung, Administrator): keine Änderung.
- Kein Recht wird entzogen oder erweitert. Server, Migrationen, Daten: unberührt. Rein clientseitige Lesung.

## Befehl (nur Deploy-Agent)
In `app_config.read_from` den Schlüssel `pflichten:medizin_unbewertet` auf `"an"` setzen (gleicher Weg wie `dokumente:archiv`, siehe `schalterAn` in `src/data/backendFlag.js`). Die Browser übernehmen ihn nach höchstens 5 min.

## Rückweg (immer erlaubt)
Den Schlüssel entfernen (oder auf `"aus"` setzen). Kein Datenverlust: nichts wird geschrieben.

## Prüfung
`npx vitest run src/__tests__/mod-pflichten-1111/rev-pflichten-kopf.test.jsx` — AUS: « Nachweis fehlt » wie heute ; AN: « nicht bewertet », kein « sperrende Pflicht offen » ; Verwaltung: unverändert.
