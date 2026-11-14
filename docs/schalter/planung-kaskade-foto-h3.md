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
| Abgelegter Stand (`backup:admin_reset:latest`) | Feld für Feld der Stand von vor F8 — kein `h3` | zusätzlich `h3: { gejudged: true, unsicher: [], fotografiert: <Anzahl> }`, von der KASKADE gesetzt |
| Jede andere Photo (Download-.json, Zurücksetzen, Sicherung, Wiederherstellungs-Netz) | unverändert | unverändert — sie gehen nicht durch diesen Korridor |

## Was der Schalter NICHT tut

- Er öffnet das Tor nicht: der Abbruch von R24-01 bleibt, unverändert, und fährt
  intakt weiter (gleiche Fehlerklasse, gleiche Botschaft).
- Er schreibt keinen Speicher und legt keinen hohlen Stand ab.
- Er ändert `BACKUP_VERSION` nicht und keine Signatur.
- Teil (A) — der abgelegte Stand sagt, dass er GEPRÜFT wurde — braucht EINE
  ERSETZTE Zeile in `src/lib/backup.js` (Z.2266: der Fehler von R24-01 trägt
  zusätzlich `h3Unsicher`, gleiche Klasse, gleicher Text) und damit das Token
  von M4. **Z.2267 bleibt `return filet;`** — Fassung v2 nach der
  Dritt-Durchsicht (DIAG, 14.11.2026, Entscheid 18:16Z): in der ersten Fassung
  setzte `h3FotoSicher` das Feld für ALLE Verbraucher, auch unter AUS (fünf von
  sechs nehmen es nicht weg), und der Schalter hielt sein Versprechen nicht
  mehr. Jetzt baut die Kaskade das Feld selbst, unter ihrem Schlüssel.
  `backup.js` liest den Schalter NICHT, der Schalter sitzt in diesem Korridor.
- `h3.fotografiert` zählt die Schlüssel DER PHOTO. Der Zähler des Richters
  (`notiz.versucht`) lebt in `backup.js` und ist von hier nicht lesbar: das
  Token deckt nur Z.2266, und keine Signatur dieser Datei darf sich bewegen.

## Code und Bänke

Code: `src/lib/kaskadeFotoH3.js` (`KASKADE_FOTO_H3_SCHALTER`, `kaskadeFotoH3Aktiv`,
`unsichereSchluessel`, `fotoMitNotiz`, `standMitNotizWennAn`), gelesen von
`src/lib/baustelleCascade.js:3077` (Photo) und `:3078` (Ablage).
Label: `src/modules/verlauf/aktionen.js` (`kaskade_foto_unlesbar`).

Bank: `src/__tests__/m4-t42-verlauf/f8-die-photo-sagt-was-sie-nicht-lesen-konnte.test.js`
(8 Fälle: AUS ändert nichts · EIN schreibt die Zeile und keinen Speicher · gesunder
Stand geht durch · der Schlüssel ist der dieser Datei · AUS legt den Stand von vor
F8 ab · EIN legt ihn mit `h3` ab · die Zeile NENNT den Schlüssel · ⑧ der Abbruch ist
unter AUS und EIN DERSELBE: gleiche Klasse, gleicher Text, nichts außer `h3Unsicher`).
Zwei Mutanten gemessen, beide rot: Z.2266 ohne `h3Unsicher` (tötet ①, ⑦, ⑧) und
Z.2266 mit neuem Text (tötet ①, ⑧).

Umlegen darf nur A, erst Staging, dann Prod.
