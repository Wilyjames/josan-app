# Schalter · `planung:kaskade_foto_h3` — der abgebrochene Kaskaden-Stand sagt, was er nicht lesen konnte

M4 VERLAUF, 14.11.2026. Entscheid M4 (14.11.2026): (A)+(B) unter EINEM Schlüssel.
Register TRAIN-42 Z.44 (P2 F8). Die Registerzeile nennt `sammleBackup` in
`baustelleCascade.js`; die Funktion steht in `src/lib/backup.js` (Z.751), die Kaskade
ruft `sammleBackupSicher` (`baustelleCascade.js:3077`). Korrektur der Zeile: M4.

## Warum

`h3FotoSicher` (`backup.js`) benutzt die H3-Notizen, um den Lösch-Vorgang VOR der
ersten Schreibung abzubrechen (R24-01, 11.11.2026) — und wirft sie danach weg.
Der Abbruch war also STUMM: keine Zeile im Verlauf, und niemand konnte sagen,
WELCHER Speicher nicht lesbar war. Auf dem erfolgreichen Weg ist `unsicher` von
Natur aus leer (sonst hätte es abgebrochen); die Auskunft gibt es nur auf dem
Weg des Abbruchs. Genau dort setzt F8 sie hin.

## Was der Schalter tut

| | AUS (Standard) | EIN (`read_from["planung:kaskade_foto_h3"] = "an"`) |
|---|---|---|
| Abbruch bei unlesbarem Stand | wie bisher, gleicher Fehler, gleicher Text | unverändert — gleicher Fehler, gleicher Text |
| Geschriebene Speicher | keine | keine |
| Verlauf | keine Zeile | EINE Zeile `kaskade_foto_unlesbar` (Akteur = die Person, Grund = der Satz des Richters, `details.unsicher` = die Schlüssel) |

## Was der Schalter NICHT tut

- Er öffnet das Tor nicht: der Abbruch von R24-01 bleibt, unverändert, und fährt
  intakt weiter (gleiche Fehlerklasse, gleiche Botschaft).
- Er schreibt keinen Speicher und legt keinen hohlen Stand ab.
- Er ändert `BACKUP_VERSION` nicht und keine Signatur.
- Teil (A) — der abgelegte Stand trägt seine Notizen — braucht zwei ERSETZTE
  Zeilen in `src/lib/backup.js` (Z.2266, Z.2267) und damit das Token von M4;
  `backup.js` liest den Schalter NICHT, der Schalter sitzt in diesem Korridor.

## Code und Bänke

Code: `src/lib/kaskadeFotoH3.js` (`KASKADE_FOTO_H3_SCHALTER`, `kaskadeFotoH3Aktiv`,
`unsichereSchluessel`, `fotoMitNotiz`), gelesen von `src/lib/baustelleCascade.js:3077`.
Label: `src/modules/verlauf/aktionen.js` (`kaskade_foto_unlesbar`).

Bank: `src/__tests__/m4-t42-verlauf/f8-die-photo-sagt-was-sie-nicht-lesen-konnte.test.js`
(4 Fälle: AUS ändert nichts · EIN schreibt die Zeile und keinen Speicher · gesunder
Stand geht durch · der Schlüssel ist der dieser Datei).

Umlegen darf nur A, erst Staging, dann Prod.
