# R34 · Inventur der Vorlagen (Lieferungen 1 und 2, 27.10.2026)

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
| 7 | Baustellen-Kontrolle (Original JOS-QM-FB-IBK-001, Vorbereiten-Schirm) | `lib/kontrolle.js`, `lib/dokument/original/kontrolle.js`, `projekte/components/KontrolleVorbereiten.jsx` | alle Leser; Freigabe qm_freigabe | **Fehler 11, 12** behoben; ok: Monatswechsel, Nachtschicht, TZ Berlin, Zonen Kontrolleur/SA; offen O7–O9 |
| 7a | QM-Lage, Nichtkonformitäten (Fristen) | `audit/qmLage.js`, `QmUebersicht.jsx`, `lib/audit/nichtkonformitaeten.js` | qm, chefin, master | ok (Frist am Fristtag nicht überschritten, berlinTag) |
| 8 | Wochenplan-Nachricht (WhatsApp) | `lib/planNachricht.js` | Dispo → MA | **Fehler 9** behoben („1 Einsätze“) |
| 9 | Nachtrag-PDF / Projekt-PDF (an Kunden) | `projekte/export.js` | PM, GF | **Fehler 10** behoben (ISO-Datum, „12.50“, „2.5 h“) |
| 10 | Lohn-CSV (Monat, DATEV-Lohn, Verlauf), Büro-DATEV-CSV, Kosten-CSV | `lohn/components/LohnBereich.jsx#ladeCsv`, `BueroTab.jsx`, `App.jsx` | lohn, chefin | **offen O5** (kein UTF-8-BOM → Umlaute in Excel kaputt) |
| 11 | DATEV-Export (lib) | `lib/export/datev.js` | lohn | ok (BOM gesetzt) |
| 12 | Statistik-CSV | `statistik/logic.js` | statistiker, GF | ok (n°88: BOM, Komma, Escaping) |
| 13 | Verlauf-CSV | `verlauf/csv.js` | admin, GF | ok (Reihenfolge, Spalte Richtigstellung) |
| 14 | MaDokument / Teilen-Text | `components/MaDokument.jsx`, `lib/dokument/teilen.js` | MA, Sakra | ok |
| 15 | QR-Etiketten Material | `components/QrCode.jsx` | material | ok (Escaping, UTF-8) |
| 16 | Anschläge / Aushang | `modules/anschlaege/*` | alle | ok (Gültigkeit TZ, DE/ISO-Datum) |
| 17 | AkteAnsicht-Druck | `projekte/components/AkteAnsicht.jsx` → Nachweis-Paket | PM, QM | ok (siehe 2) |
| 18 | Dokumentations-Bücher je Abteilung (17 Bücher, Tag/Monat) | `modules/dokumentation/buecher/*` | je Abteilung | ok: kein rohes ISO, kein „1.234.50 €“, kein undefined/NaN |
| 19 | LN-Original (FWD, InfraGO), Seitenzahl | `lib/dokument/original/lnw.js` | LN | ok (Original druckt keine Seitenzahl; O6 erledigt) |
| 20 | Lohn-Verlauf-PDF, Lohn-Monat PDF/Excel/CSV, Verlauf-CSV | `lohn/export.js`, `LohnBereich.jsx`, `lohn/logic.js` | lohn, chefin | **Fehler (gemeldet, an B übergeben)**: 8-h-Aufstockung im Brutto ohne eigene Spalte |
| 21 | Alle jsPDF-Dokumente (Premium, Vorlagen, Stundenzettel) | `lib/export/pdf.js`, `lib/dokument/pdf.js`, `lohn/nachweisPdf.js` | alle | **Fehler 13** behoben (ı ş ł ż → Müll) |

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
| 11 | Kontrolle-Original-PDF | alle | Mit „ı“, „ł“ oder „→“ in Besonderheiten/Bemerkung entsteht gar kein PDF (`WinAnsi cannot encode`) | erste Zeile auf Rohtext gemessen | `sicherText` vor dem Messen | `lib/dokument/__tests__/r34-kontrolle-original-fremde-zeichen.test.js` |
| 12 | Kontrolle vorbereiten (Schirm) | alle | Aus Postfach/Akte geöffnet (ohne Tag) verschwindet der gespeicherte Bogen, nur „Herunterladen“ bleibt | ohne Tag kein Gabarit | Rückfall auf `gabaritFuerDokument` | `projekte/__tests__/r34-kontrolle-ohne-tag-zeigt-den-bogen.test.js` |
| 13 | Premium-/Vorlagen-PDF, Stundenzettel | alle | „Kılıç Şahin“ → „K1l1ç ^ahin“, „Łukasz Żółć“ → „Aukasz {óB“ | Helvetica/WinAnsi kennt die Zeichen nicht, jsPDF druckt Müll | `winAnsiSchuetzen` je jsPDF-Instanz (Regel wie `sicherText`) | `lib/export/__tests__/r34-pdf-fremde-namen.test.js` |
| 14 | Lohn-CSVs (Monat, Verlauf, Grundlage, Kosten) | lohn, chefin | Excel zeigt „MÃ¼ller“ | kein UTF-8-BOM | BOM nur im Download, DATEV ausgenommen (Entscheid a) | `lib/export/__tests__/r34-lohn-csv-bom.test.js` |
| 15 | Checkliste abzeichnen (Recht) | einsatzleiter, materialwirtschaft | Note 29 nennt sie, Recht fehlte | — | Migration 20261029170000 (vom Koordinator eingespielt); Bänke ⑨d und sim5 ⑪ nachgezogen | `w4-rechte-alle-rollen-pglite` ⑨d, `r34-checkliste-abzeichnen-vor-ort-pglite` |
| 16 | Checkliste-Original-PDF | alle Drucker | Abgezeichnete Punkte erscheinen nicht auf dem Ausdruck (OK-Spalte leer) | Prüfungen nicht an den Füller übergeben | OK-Kästchen: Name, Rolle, Zeit („27.10.26 14:05“), Rücknahme „zurückgen.“ | `lib/__tests__/r34-checkliste-abzeichnung-im-pdf.test.js` |
| 17 | Baustellen-Checkliste | alle | Spalte IST bleibt leer | Verbrauch aus dem Material-Modul nicht übergeben | `verbrauchIndexFuer` (bestätigte Bewegungen je Schicht) in Schirm und Entwurf | `lib/__tests__/r34-checkliste-ist-aus-verbrauch.test.js` |
| 18 | Bücher, Kacheln, Meldungen | alle | „1 Schichten“, „1 Tage“, „1 Nächte“ | feste Mehrzahl | Helfer `anzahlText` (lib/format.js) überall, wo 1 vorkommen kann | `lib/__tests__/r34-einzahl-mehrzahl.test.js` |
| 19 | Checkliste (IST, Echtzeit) | alle mit Schreibrecht | Beim Öffnen, solange Material lädt oder nicht gelesen ist, hätte das Nachführen eine Version ohne IST und danach eine mit IST angelegt | Entwurf ohne Verbrauch gegen Version mit IST | `istQuelle`: Nachführen wartet, bis der Verbrauch gelesen ist; neue Version nur bei echter Änderung | `lib/__tests__/r34-checkliste-ist-aus-verbrauch.test.js` |
| 20 | Kontrolle-/Checkliste-Original | alle | Texte schon gekürzt, wo die Feuille Platz hat; Schnitt ohne Marke; voller Text nirgends sichtbar | letzte Schreiblinie einzeilig, 3. Linie der Bemerkung 3 ungenutzt, Baustellenname einzeilig | Umbruch nach oben / dritte Linie; Marke „…*n“; Liste „Im Formular gekürzt“ in der PDF-Ansicht (Entscheid Koordinator, kein Anhang) | `lib/__tests__/r34-gekuerzt-umbruch-und-marke.test.js` |
| 21 | Baustellenkontrolle (neu, Inhaber-Entscheid 27.10 « on doit pouvoir choisir ») | Schreiben: Domäne „dateien“; QM liest | Bewertungen, Mängel, Fotos nur auf Papier möglich | — | Je Bogen „Auf Papier“ (Standard) / „In der App ausfüllen“: Bewertungen 3/6, Tabelle 4, Bemerkungen inkl. 7b, Mängel mit Frist/Verantwortlichem/Fotos; Original-PDF trägt die Werte; Mängel mit Frist → NK-Register; Nachführen übernimmt die Erfassung | `lib/__tests__/r34-kontrolle-digital-erfassen.test.jsx` |

## Offene Punkte (Fragen an Inhaber/Koordinator)

- **O1** erledigt (Fehler 17). Hinweis: Nachführen des IST legt eine neue Version an.
- **O2** erledigt (Fehler 15, Inhaber-Entscheid 27.10).
- **O3** erledigt (Fehler 16).
- **O4** erledigt (Fehler 20).
- **O5** erledigt (Fehler 14, Entscheid a).
- **O6** erledigt: das LN-Original druckt keine Seitenzahl.
- **O7** erledigt (Fehler 20, Entscheid Koordinator 27.10: Marke *n + Schirm, kein Anhang).
- **O8** erledigt (Fehler 21: `bemerkung_7b`, zweiter Antwortbereich des Abschnitts 7).
- **O9** Rechte QM: QM schreibt laut roles.js/Migrationen noch `qm_freigabe` (und laut Kommentar nichtkonformitaet*, akte, audit_mappe, nachfassen) — Inhaber-Vorgabe nennt nur dokumentation, koordination, checkliste_abzeichnen. Nicht geändert.
- **O10** Lohn-Exporte ohne Spalte für die 8-h-Aufstockung → an B übergeben (Koordinator 27.10).
- **O11** erledigt (Fehler 9 und 18). Übrige feste Mehrzahlen stehen hinter Schwellen ≥ 2 (z. B. „> 30 Tage alt“, „Tage in Folge“) und bleiben.
