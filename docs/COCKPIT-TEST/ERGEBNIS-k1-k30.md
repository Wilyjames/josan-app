# ERGEBNIS · K1-COCKPIT-24 · Kapitel 30 „Begriffe auf einen Blick“ (Schirm-Teil)

- **Basis:** r363 `ad11ace5f`. **Staging:** `josan-app-staging.josan-cockpit.workers.dev`, gespielt am 30.10.2026 ~21:00–21:25Z.
- **Katalog und Bank übernommen** aus `test/cockpit-k4-k30` @ `90d768e42` (`docs/COCKPIT-TEST/K4-K30-KATALOG.md`).
- **Bank:** `src/__tests__/cockpit-k30/k30-begriffe.test.js` (Kopie), **18/18 grün**, `--pool=forks --maxWorkers=1`.
- **Schirm:** Playwright, ein Browser. Konten: Anmeldeseite (390), `p-rolle-chefin` (1440, Lage, Wochenplan, LN, Projekte, Kraftstoff, Rentabilität, Lohn-Monat, Zahlen-Cockpit), `p-rolle-kraftstoff` (1440), `p-rolle-mitarbeiter` (390).
  - Nur gelesen. Fotos lokal unter `k1c24/shots/`, nicht eingecheckt.
- **QCM:** K30.2 → a) Glossar korrigieren. K30.8 → a) Wörter am Schirm behalten, Glossar anpassen. K30.13 → a) Glossar erweitern. K30.15 → a) Glossar ergänzen.
  - Alle vier lassen die App, wie sie ist. Offen ist nur der Glossartext (LOS-DOC2). Die App-Wörter sind am Schirm bestätigt, deshalb GRÜN.

## Ergebnis: 18 Punkte · GRÜN 18 · ROT 0 · FRAGE 0 · offen 0

| K30.n | Begriff | Bank | Schirm (Staging) | Foto | Ergebnis |
|---|---|---|---|---|---|
| K30.1 | Cockpit | grün | Menü der GF: „Cockpit“ (Steuerung) und „Zahlen-Cockpit“ (Geschäftsführung). | – | GRÜN |
| K30.2 | Disposition (QCM: Glossar korrigieren) | grün | Die Anmeldeseite bietet die Wahl „Mitarbeiter“ oder „Disposition“ für die ganze Büro-Seite. | `k30-login-390.png` | GRÜN (FRAGE ✓ durch QCM) |
| K30.3 | Baustelle / Schicht | grün | Auf jedem Schirm, z. B. „Schicht nicht bestätigt“ (Lage) und „170 Schicht(en) ohne LN“ (LN). | – | GRÜN |
| K30.4 | Kasten | grün | Projekte: „sammelt seine Baustellen über die Nummern des Kastens“. Lohn-Monat: „Probe-Kasten“. | `k30-gf-projekte-1440.png` | GRÜN |
| K30.5 | A-Nummer | grün | Wochenplan: „noch keine Rechnung zu den A-Nummern dieser Woche“. Postfach: Feld „A-NUMMER“, Suche „A-Nr“. | `k30-gf-plan-1440.png` | GRÜN |
| K30.6 | Sakra | grün | Wochenplan: „Prüfungsschein 150 SA Sakra“. LN: „Sakra-Kanal“. | `k30-gf-plan-1440.png` | GRÜN |
| K30.7 | LN / LNW | grün | Menü „Leistungsnachweise“. Kürzel „LN“ im Plan und in der Rentabilität („LN/Rechnung fehlt“). | – | GRÜN |
| K30.8 | Zeitbefund (QCM: Schirm-Wörter bleiben) | grün | Lohn-Monat: „🕐 Zeiterfassung“. Lage: „der Zeitbefund trägt einen gültigen Abrechnungseintrag“. MA › Stunden: „Netto-Arbeitsstunden“. | `k30-ma-stunden-390.png` | GRÜN (FRAGE ✓ durch QCM) |
| K30.9 | PSA | grün | Menü „PSA & Kleidung“ (Personal & Kosten). | – | GRÜN |
| K30.10 | Datencenter | grün | Menü „Datencenter“ (Planung). Lage: „Dokumente des Datencenters“. | – | GRÜN |
| K30.11 | Kompass | grün | „KOMPASS“-Zeilen auf Lage, Wochenplan, LN und Kraftstoff. Kein eigener Menüeintrag. | `k30-gf-plan-1440.png` | GRÜN |
| K30.12 | Soll / Ist | grün | Lage: „Mehr Ist-Stunden als geplant“. Projekte: „Budget & Soll“. | `k30-gf-projekte-1440.png` | GRÜN |
| K30.13 | Nachtrag (QCM: Glossar erweitern) | grün | Menü „Projekte & Nachträge“. Rentabilität: „⚖ Nachträge (genehmigt)“. | `k30-gf-projekte-1440.png` | GRÜN (FRAGE ✓ durch QCM) |
| K30.14 | Marge = Ergebnis ÷ Erlös | grün | Wirtschaft (VT2609-B04): Ergebnis −602,82 € bei Erlösen von 18 500 € ergibt „Marge −3,3 %“ (−3,26 %, nachgerechnet). Rentabilität: „Grün ab Marge: 12 %“. | `k26-stat-wirtschaft-1440.png` | GRÜN |
| K30.15 | Abweichung (QCM: Glossar ergänzen) | grün | Menü „Abweichungen & Maßnahmen“ (QM). Lage: „Die Abweichung ist im Lohn abgerechnet“. Kraftstoff-Prüfung: Spalte „Abweichung“. Mehrere Kontexte, wie im QCM entschieden. | `k30-kraftstoff-belege-1440.png` | GRÜN (FRAGE ✓ durch QCM) |
| K30.16 | Freigabe in mehreren Kontexten | grün | Kraftstoff: „bereits freigegeben: 200,00 €“ und „Freigabe zur Prüfung der Funktion“. Weitere Kontexte (Vorlagen, Lohn, Dokumente) deckt die Bank. | – | GRÜN |
| K30.17 | PWA | grün | Die Anmeldeseite sagt „App installieren“. „PWA“ steht weder dort noch im Menü. | `k30-login-390.png` | GRÜN |
| K30.18 | OCR = Unterstützung | grün | Kraftstoff › Belege & Konten: „OCR GELESEN“, „🔍 OCR übernehmen (79,83 €)“, „Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen.“ Ein Beleg ohne Ergebnis: „nichts erkannt · ⚠ unsicher: …“. | `k30-kraftstoff-belege-1440.png` | GRÜN |

## Hinweise
- **Doku-Auftrag (LOS-DOC2):** Glossar zu Disposition, Zeitbefund, Nachtrag und Abweichung nach QCM anpassen. Das ist kein App-Fehler.
- **Kein FEHLER-Fall**, kein Fix-Zweig.
