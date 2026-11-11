# Schalter `read_from["pflichten:umfang0_ohne_plakette"]` — Pflichten und Deckung ohne Pflicht

Revue pflichten (11.11.2026), D2 · rev-pflichten 4 + 13. Vorbereitung, kein Deploy. Umlegen ist ein Geste des Inhabers (Deploy-Agent mit seinem OK).

## Was der Schalter tut
- **AUS (Standard: abwesend oder jeder Wert außer `"an"`)**: wie heute — gelesene Quellen, keine Pflicht → grüne Plakette « gedeckt » neben « Umfang: 0 ».
- **AN (`"an"`)**: in diesem Fall keine Plakette; « Umfang: 0 » und der Satz « Aus den gelesenen Quellen folgt hier keine Pflicht. » bleiben. Ein « gedeckt » ohne Pflicht deckt nichts.
- Jeder andere Fall (mindestens eine Pflicht, keine Quelle): unverändert. Rechte, Server, Daten: unberührt; rein clientseitige Anzeige.

## Befehl / Rückweg
In `app_config.read_from` den Schlüssel `pflichten:umfang0_ohne_plakette` auf `"an"` setzen (wie `dokumente:archiv`, `schalterAn` in `src/data/backendFlag.js`); Browser übernehmen ihn nach ≤ 5 min. Rückweg: Schlüssel entfernen. Nichts wird geschrieben.

## Prüfung
`npx vitest run src/__tests__/mod-pflichten-1111/rev-pflichten-kopf.test.jsx` (Block D2).
