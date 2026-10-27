# R34 · Inventur der Vorlagen (Lieferung 1, 27.10.2026)

Branch `fix/r34-vorlagen` (von `integration/r33` @ c3cbf8e9f). Geprüft lokal mit
Demo-Daten; PDFs per pdfjs-dist zurückgelesen. Befund: **ok** = geprüft, kein
Fehler gefunden · **Fehler** = gefunden und behoben (Test rot ohne Fix, grün mit
Fix) · **offen** = gemeldet, nicht behoben (Frage an Inhaber/Koordinator).

| # | Vorlage | Datei(en) | Rollen (Erzeugung) | Befund |
|---|---|---|---|---|
| 1 | Leistungsnachweis-PDF (Stundenzettel, Monat) | `lohn/nachweisPdf.js`, `nachweisVorlage.js`, `components/NachweisTab.jsx` | master, chefin, lohn (€); MA eigener Nachweis ohne € | **Fehler 1–3** behoben (Seitenumbruch, langer Name, Istzeit-Daten doppelt); **Fehler 4** behoben (8-h-Aufstockung fehlte als Zeile, Gesamt nicht nachrechenbar) |
| 1a | Nachweis — Felder Kopf/Damier/Tabelle/Lohnkosten | dto. | dto. | ok: Name/Monat/Jahr/Vertrag, Pausen in h, NZ/SZ/FZ über Mitternacht und Feiertag 03.10, Urlaub/Krank als Kategoriezeilen, Krank im Folgemonat ausgeschlossen, Umlaute und ’ ´ unverändert |
| 1b | Nachweis-Verlauf (mehrere Monate) | `nachweisVerlaufPdfErzeugen` | dto. | ok (Seitenfix greift je Monat) |
| 1c | Leere Vorlage (Wortlaut 229) | `nachweisLeereVorlagePdf` | lohn | ok (bestehende Tests) |
| 2 | Nachweis-Paket (Manifest + PDF) | `lib/dokument/nachweisPaket*.js`, `datencenter/nachweisPaketVorbereiten.js` | QM, GF, Datencenter | **Fehler 5** behoben (Zeitraum als rohes ISO im PDF) |
| 3 | Postfach-/Belege-ZIP | `dokumentation/zip.js`, `logic.js#archivName`, `repository.js` | Disposition, LN, Fuhrpark | **Fehler 6** behoben (Umlaute in Datei- und ZIP-Namen zu „-“) |
| 4 | Baustellen-Checkliste (Schirm, Abzeichnen, Original-PDF) | `lib/checkliste.js`, `lib/dokument/original/checkliste.js`, `phasec/PhaseCSchirme.jsx`, `projekte/components/Checkliste.jsx` | checkliste_abzeichnen (admin, GF, statistiker, PM, QM); Leser alle | **Fehler 7** behoben (Abzeichnung galt für alle A-Nummern der Akte); **Fehler 8** behoben (Folgeseiten der Personal-Anlage trugen „Seite 2“); offen O1–O4 |
| 5 | LN-Dossier / Fehler-Checkliste | `ln/dossier.js`, `LnDossier.jsx`, `LnwTab.jsx` | LN, Einsatzleitung | ok |
| 6 | Einsatz-Zusatz (Betra/SiPla, Kontakte) | `einsatzsteuerung/zusatz.js`, `KastenAuftrag.jsx`, `SchichtDetail.jsx` | Dispo | ok |
| 7 | Baustellen-Kontrolle / QM | `audit/*`, `projekte`, `datencenter` | QM, GF | in Arbeit (Lieferung 2) |
| 8 | Wochenplan-Nachricht (WhatsApp) | `lib/planNachricht.js` | Dispo → MA | **Fehler 9** behoben („1 Einsätze“) |
| 9 | Nachtrag-PDF / Projekt-PDF (an Kunden) | `projekte/export.js` | PM, GF | **Fehler 10** behoben (ISO-Datum, „12.50“, „2.5 h“) |
| 10 | Lohn-CSV (Monat, DATEV-Lohn, Verlauf), Büro-DATEV-CSV, Kosten-CSV | `lohn/components/LohnBereich.jsx#ladeCsv`, `BueroTab.jsx`, `App.jsx` | lohn, chefin | **offen O5** (kein UTF-8-BOM → Umlaute in Excel kaputt) |
| 11 | DATEV-Export (lib) | `lib/export/datev.js` | lohn | ok (BOM gesetzt) |
| 12 | Statistik-CSV | `statistik/logic.js` | statistiker, GF | ok (n°88: BOM, Komma, Escaping) |
| 13 | Verlauf-CSV | `verlauf/csv.js` | admin, GF | ok (Reihenfolge, Spalte Richtigstellung) |
| 14 | MaDokument, Fahrzeug-Übergabe/QR, Anschläge, AkteAnsicht-Druck, Lohn-Verlauf-PDF | `components/MaDokument.jsx`, `components/QrCode.jsx`, `projekte/components/AkteAnsicht.jsx`, `lohn/export.js` | div. | noch nicht geprüft (Lieferung 2) |

## Gefundene und behobene Fehler

| Nr. | Vorlage | Rolle | Symptom | Ursache | Fix | Test |
|---|---|---|---|---|---|---|
| 1 | Nachweis-PDF | lohn, chefin, MA | Bei >1 Seite stand „Gesamt“ (Monatssumme) schon unten auf Seite 1, Lohnkosten-Panel auf Seite 2 | autoTable-Fuß auf jeder Seite; Panel nach der Tabelle gezeichnet | `showFoot: lastPage`; Panel auf Startseite zurück | `lohn/__tests__/r34-nachweis-seitenumbruch.test.js` |
| 2 | Nachweis-PDF | dto. | Seite 2 ohne Mitarbeiter/Monat | kein Fortsetzungskopf | Kopfzeile „… (Fortsetzung)“ je Folgeseite | dto. |
| 3 | Nachweis-PDF + Schirm | dto. | Langer Name überschreibt „Jahr:“; „Istzeit fehlt“ nennt Daten doppelt bei 2 Schichten/Tag | feste Schriftgröße; keine Entdoppelung | Schrift schrumpft stufenweise; Daten einmalig | dto. |
| 4 | Nachweis-PDF + Schirm | lohn, chefin | „Lohnkosten-Gesamt“ ≠ Summe der gedruckten Zeilen (z. B. 490,50 + 0 → 508,50) | 8-h-Aufstockung (seit 22.10) im Gesamt, aber ohne Zeile | Zeile „Mindestverguetung 8 h (Aufstockung) · n Tage“ | `lohn/__tests__/r34-nachweis-mindest-auf-dem-papier.test.js` |
| 5 | Nachweis-Paket-PDF | QM, GF | Zeitraum „2026-10-01 bis 2026-10-31“ | Rohwerte | `paketDatum` je Grenze | `lib/dokument/__tests__/r34-paket-zeitraum-deutsch.test.js` |
| 6 | Postfach-/Belege-ZIP | Dispo, LN, Fuhrpark | „Übergabe Müller.jpg“ → „001_-bergabe M-ller.jpg“; ZIP „M-hlheim-S-d“ | Regex `\w` nur ASCII | Unicode-Klassen `\p{L}\p{N}` | `dokumentation/__tests__/r34-archiv-umlaute.test.js` |
| 7 | Baustellen-Checkliste | checkliste_abzeichnen | Abzeichnung auf A-Nr. X erscheint auch auf Checkliste A-Nr. Y (Name, Zeit, Rolle) | Prüfungen nur nach Zeilen-ID gespeichert | Schlüssel `<anr>::<zeile>`, Altbestand nur bei genau einer A-Nr. | `projekte/__tests__/ckl-r34-die-coche-gehoert-ihrer-a-nummer.test.js` |
| 8 | Checkliste-Original-PDF | alle Drucker | Ab 17 Personen: Folgeseiten tragen „Seite 2“ | kopierte Originalseite behält ihre Zahl | Zahl abgedeckt und neu geschrieben | `lib/dokument/__tests__/ckl-r34-die-wiederholte-seite-traegt-ihre-nummer.test.js` |
| 9 | Wochenplan-Nachricht | Dispo → MA | „1 Einsätze“ | feste Mehrzahl | Singular | `lib/__tests__/r34-plan-nachricht-ein-einsatz.test.js` |
| 10 | Nachtrag-/Projekt-PDF | PM, GF → Kunde | ISO-Datum, „12.50“, „2.5 h“ | `toFixed`, Rohwerte | `exZahl`, deutsches Datum | `projekte/__tests__/r34-projekt-pdf-deutsch.test.js` |

## Offene Punkte (Fragen an Inhaber/Koordinator)

- **O1** Checkliste: Spalte IST wird nie befüllt (Verbrauch aus dem Material-Modul wird nicht übergeben). Fremdes Modul.
- **O2** Rechte: `checkliste_abzeichnen` fehlt für einsatzleiter und material, Note 29 nennt sie als Prüfer vor Ort. Nicht geändert.
- **O3** Checkliste-PDF zeigt abgezeichnete Punkte nicht (OK-Kästchen absichtlich leer). Soll der Ausdruck Name/Zeit zeigen?
- **O4** Was nicht aufs Original passt (`ausserhalb`), wird nirgends angezeigt.
- **O5** Lohn-CSVs ohne UTF-8-BOM → „MÃ¼ller“ in Excel. Fix berührt die Empreinte (Décision 28: Text = Prüfsumme). Soll die Prüfsumme den BOM einschließen?
- **O6** `original/lnw.js` wiederholt Seiten wie die Checkliste; Seitenzahl noch nicht geprüft.
