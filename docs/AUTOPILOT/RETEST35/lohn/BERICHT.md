# RETEST 3.5 · Teil B · Kreislauf 5 « Lohn » — Ziel-SHA 6553202c3

Staging https://josan-app-staging.josan-cockpit.workers.dev · 28.10.2026 · Rollen lohn, chefin · Desktop 1280 / Telefon 390, hell.

## Version
- Staging-Einstieg `assets/index-DJD5nVPU.js` = lokaler `vite build` auf 6553202c3 (gleiche Empreinte). 
- « 491b1039 » ist von außen nicht sichtbar (kein Treffer in HTML, Bundle, sw.js, Kopfzeilen, Schirmtext) — vermutlich die Worker-Version; nicht prüfbar ohne Cloudflare.

## ① Stundenlöhne + Zeiterfassung drucken (`scripts/retest35/lohn/druck.mjs`, `druck-ergebnis.json`)
| Rolle | Schirm | vor dem Druck | nach beforeprint | PDF |
|---|---|---|---|---|
| lohn, chefin | Stundenlöhne | Abschnitt €/h nicht gesetzt, 2 Platzhalter | 125 Zeilen, 0 Platzhalter | 20 S., alle 125 Namen, Abschnitt €/h + Konditionen, kein « Wird geladen » |
| lohn, chefin | Lohn-Monat › Zeiterfassung | 3 Kästen gesetzt, 167 Platzhalter | 170 Kästen, 306 Zeilen, 0 Platzhalter | 127 S., alle Tagesköpfe und Zellen, kein Gerüst |
Keine Schreibung beim Drucken. PDFs nicht abgelegt (Personendaten). Hinweis Messung: ein Name mit ’ steht im PDF als ʼ (U+02BC) — Glyphe, kein Fehlen.

## ② DATEV-PNr. setzen
- lohn · ungültig « 0 » → Hinweis « DATEV-Personalnummer: nur Ziffern, 1–5 Stellen, 1–99999. » — OK (`03-lohn-pnr-ungueltig-desktop.png`).
- chefin · gültig 99935 → `stammdaten_fiche_schreiben → 200`, nach Neuladen 99935 — OK (`06-chefin-pnr-setzen-desktop.png`, `pnr-speichern-chefin*.json`).
- chefin · doppelt → « DATEV-Personalnummer 99935 ist schon vergeben an <Name>. », nicht gespeichert — OK (`06-chefin-pnr-doppelt-desktop.png`).
- lohn · doppelt (A=99935 von chefin) → derselbe Hinweis mit Namen, Desktop + Telefon — OK (`04-lohn-pnr-doppelt-desktop.png`, `-telefon.png`, `pnr-doppelt-lohn.json`).
- **BEFUND lohn · gültig 99935** → Feld zeigt 99935, Toast « 1 Änderung wartet », kein Fehlerhinweis; **nach Neuladen leer** (`06-lohn-pnr-setzen-desktop.png`, `pnr-speichern-lohn.json`; im Netz ein 403). Beim Leeren eines von chefin gesetzten Werts: `app_state_eigen_schreiben → 403`, `stammdaten_fichen_lesen → 403`, Toast « „Mitarbeiter <Name>“: Keine Berechtigung — diese Änderung an app:stammdaten gehört nicht zum eigenen Schreibbereich », Seitenleiste « 1 verworfene Eingabe », Wert bleibt (`06-lohn-pnr-rest1-leeren-desktop.png`). Das Feld ist für lohn offen (nicht gesperrt), der Server nimmt die Schreibung nicht an.
- Beobachtung Telefon 390: die klebende Namensspalte (`td.b`) liegt über PNr-Feld und Hinweis; der Hinweis steht im DOM, ist im Bild nicht sichtbar (`04-lohn-pnr-doppelt-telefon.png`).

## ③ Export mit fehlender PNr.
- lohn, chefin · Lohn-Monat › Alle Mitarbeiter › DATEV-Export → Box « DATEV-Export — keine Datei », 16 Zeilen « … — DATEV-Personalnummer fehlt », « Zur Akte: <Name> » öffnet Stundenlöhne mit gesetzter Suche; 0 Downloads — OK (`05-*-export-lohn-monat-desktop.png`).
- lohn, chefin · Lohn (automatisch) › DATEV-Export → 0 freigegebene Zeilen, Prüfliste leer (niemand in der Datei); Box « Zeilen ohne Lohn-Freigabe bleiben draußen … 15 / 15 » mit « Datei jetzt erstellen » (nicht geklickt); 0 Downloads — nicht anwendbar, kein Befund (`05-lohn-export-lohn-bereich-box-desktop.png`).

## Testdaten
Testwert 99935 (RETEST35) nur auf zwei Zeilen, am Ende von chefin geleert: 0 belegte PNr. (`pnr-aufraeumen-chefin.json`). Spur bleibt im Journal (`datev_personalnr_geaendert`).
`pnr-ergebnis.json` / `04-chefin-pnr-doppelt-desktop.png` stammen aus dem ersten Lauf (`pnr.mjs`), in dem A wegen des lohn-Befunds leer blieb — dort ist « doppelt » bei chefin eine Setzung auf B gewesen; maßgeblich sind die `pnr-speichern-*`-Belege.
