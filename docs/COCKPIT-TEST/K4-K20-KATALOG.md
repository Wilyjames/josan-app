# K4 · Cockpit-Test Kapitel 20 — Controlling und Wirtschaftlichkeit

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` (Zweig `docs/cockpit-test`), Zeilen 949–981. Basis Prod `ad11ace5f`.
Bank: `src/__tests__/cockpit/k4-k20-controlling.test.js` (vitest; `it.fails` = ROT gefunden). Lauf Basis: EXIT=0, 15 grün, 2 erwartet rot.
Phase A: nur lokal. Schirm-Abläufe (Phase B) vorbereitet, **nicht ausgeführt**.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K20.1 | Statistiker prüft die Kosten aus den Fachbereichen | Statistiker | Statistik › Kosten-Zuordnung | Liste öffnen | Positionen als „Vorschlag“, Entscheidung durch den Statistiker | `src/modules/statistik/logic.js:455`, `:480`, `:421` | K20.1 | GRÜN | — |
| K20.2 | Je Kostenart direkte Zuordnung oder Verteilung nach Regel | Statistiker | Statistik › Kostenmodell | Regel je Kategorie | Material direkt, Leasing pauschal ; eigene Regel gilt ; Baustelle am Beleg gewinnt | `logic.js:233`, `:255`, `:269` | K20.2 | GRÜN | — |
| K20.3 | Eigene Kategorien und wiederkehrende Kosten | Statistiker | Statistik › Eigene Kosten | Kosten monatlich anlegen | Kategorien, Rhythmus, Wiederholungen datiert ; Pflichtprüfung | `logic.js:1780`, `:1785`, `:1795`, `:1878` | K20.3 | GRÜN | — |
| K20.4 | Fehler am Ursprungsbeleg mit dem Fachbereich klären | Statistiker → Fachbereich | Wirtschaft › Befund | Befund anlegen | Eigentümer (Fachbereich), Frist, Nachweis Pflicht ; Glocke an den Eigentümer | `src/modules/statistik/wirtschaft.js:1201` ; `befunde.js:156` | K20.4 | GRÜN | Die Massenablehnung (`repository.js` zuordnungenEntscheiden) meldet nur an den Statistiker selbst ; der Weg zum Fachbereich ist der Befund. |
| K20.5 | Ergebnis = Erlöse − Kosten ; Rechenbeispiel 12.000 → 1.800 €, 15 % | Statistiker, GF | Rentabilität | — | 1.800 € / 15 % ; Marge = Gewinn / Erlös | `logic.js:1455` ; `wirtschaft.js:320` | K20.5 | GRÜN | — |
| K20.6 | Auswertung nach Baustelle und Zeitraum | Statistiker | Rentabilität › Periode | Tag/Woche/Monat/Jahr | je Baustelle, Periodenfilter | `logic.js:59`, `:165`, `:1281` | K20.6 | GRÜN | — |
| K20.7 | Auswertung nach Kunde | Statistiker, GF | Rentabilität | nach Kunde sortieren/summieren | Ergebnis und Marge je Kunde | `logic.js:1546` (SORT_FELDER ohne `kunde`) ; `StatistikBereich.jsx:1366` (nur Spalte) | K20.7 (`it.fails`) | **ROT** | Kunde nur als Spalte ; keine Summe, kein Filter, keine Sortierung je Kunde. M, ca. 3 h (Funktion + Ansicht). |
| K20.8 | Details zeigen die Kostenart, die den Fehlbetrag verursacht | Statistiker | Rentabilität › Baustelle › Defizitanalyse | aufklappen | Hebel nach Betrag, Vergleich mit Median gleicher Kunde | `logic.js:1678` | K20.8 | GRÜN | — |
| K20.9 | (dto.) Marge eines Projekts | Projektmanager, GF | Projekte › Projekt › Forecast | Projekt ohne genehmigten Nachtrag | Marge = Erlös (Budget + genehmigte Nachträge) − Kosten | `src/modules/projekte/components/ProjekteBereich.jsx:753`, `:762` ; `nachtrag.js:208` | K20.9 (`it.fails`) | **ROT** | „Marge gesichert“ = Nachträge − Verbraucht → rot negativ (−800 € bei 1000 € Budget / 800 € verbraucht ; Audit 25 #1 / G22). Fix in `fix/luecken-statistik` (anderer Agent). M, 4 h. |
| K20.10 | Grüner Auftrag mit fehlenden Kosten nur vorläufig positiv | Statistiker, GF | Wirtschaft › Ampel | Datenqualität unter Schwelle | „vorläufig“ (provisorisch) mit Grund ; ohne Marge „unvollständig“ | `wirtschaft.js:161` | K20.10 | GRÜN | — |
| K20.11 | Fehlende LN-Abdeckung / unzugeordnete Erlöse machen Einnahmen unsicher | Statistiker | Wirtschaft › Erlösstufen | LN ohne Rechnung | „erbracht, nicht fakturiert“ = Schätzung, kein Erlös ; kein „Defizit bestätigt“ bei sperrender Lücke | `wirtschaft.js:683`, `:757`, `:783` | K20.11 | GRÜN | — |
| K20.12 | Ein nicht gemessener Wert ist keine Null | alle | Wirtschaft | Betrag fehlt | „Betrag unbekannt“, Summe mit Vorbehalt ; 0 heißt „0 € real“ | `wirtschaft.js:588`, `:597`, `:620` | K20.12 | GRÜN | — |
| K20.13 | Ursachenanalysen, Vorschläge und Simulationen | Statistiker, GF | Wirtschafts-Cockpit | Szenario rechnen | Hauptursache, Szenario vorher/nachher | `wirtschaft.js:291`, `:1154` | K20.13 | GRÜN | — |
| K20.14 | Maßnahme braucht Verantwortlichkeit | Statistiker | Wirtschafts-Cockpit › Vorschlagen | ohne Verantwortlichen | abgewiesen | `wirtschaft.js:359` | K20.14 | GRÜN | — |
| K20.15 | Maßnahme braucht Frist und erwartete Wirkung | Statistiker | Wirtschafts-Cockpit › Vorschlagen | ohne Frist / ohne Potenzial | abgewiesen (laut Beschreibung) | `wirtschaft.js:359` ; `entscheidungen.js:101` | K20.15 | **FRAGE** | Siehe F20-1. Bank grün = heutiger Stand (optional). |
| K20.16 | Spätere Entwicklung zeigt, ob die Entscheidung geholfen hat | Statistiker, GF | Wirtschafts-Cockpit › Entscheidung | Wirkung erfassen | erst nach Umsetzung ; gemessen (≥ 60 % = bestätigt), nicht per Status | `wirtschaft.js:368` ; `entscheidungen.js:123`, `:276` | K20.16 | GRÜN | — |
| K20.17 | Eine Simulation ändert keine realen Daten | Statistiker, GF | Wirtschafts-Cockpit › Szenario | rechnen | `schreibt: false`, Speicher unverändert | `wirtschaft.js:1154` | K20.17 | GRÜN | — |

## FRAGEN
- **F20-1 (K20.15):** „Eine Maßnahme braucht Verantwortlichkeit, Frist und erwartete Wirkung.“ — Die Entscheidung (`entscheidungFehler`, `wirtschaft.js:359`) verlangt nur Problem, Maßnahme, Verantwortlichen und Baustelle ; Frist (`frist: daten.frist || ""`) und erwartete Wirkung (`potenzialKosten/-Erloes`, Standard 0) sind optional. Der Befund verlangt dagegen Eigentümer, Frist und Nachweis. Sollen Frist und erwartete Wirkung auch an der Entscheidung Pflicht werden?

## Schirm-Ablauf (Phase B, vorbereitet — nicht ausgeführt)
- **Desktop (Statistiker):** Statistik › Kosten-Zuordnung › Vorschläge prüfen › „annehmen“ / „ablehnen → pauschal“ (Grund Pflicht) › Kostenmodell › Leasing auf „nach Umsatz“ › Rentabilität › Periode Monat › Baustelle aufklappen › Defizitanalyse (K20.1–K20.8). Prüfen: keine Kunden-Summe (K20.7).
- **Desktop (GF):** Wirtschafts-Cockpit › Ampel einer Baustelle mit fehlenden Kosten (vorläufig) › Szenario „Hotel statt Fahrten“ rechnen › Speicher unverändert (K20.10, K20.13, K20.17) › Entscheidung vorschlagen ohne Frist → wird angenommen (K20.15) › Wirkung vor Umsetzung → abgewiesen (K20.16).
- **390 px (Projektmanager):** ☰ › Projekte › Projekt ohne genehmigten Nachtrag › Chip „Marge gesichert“ rot negativ (K20.9).
