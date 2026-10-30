# COCKPIT-TEST · STAND

Schirm-Test nach der Josan-Cockpit-Beschreibung (`docs/COCKPIT-TEST/beschreibung.txt`, Stand 29.10.), Auftrag #20 6524717732. Geführt von K3-AUDIT-GESAMT, aufgebaut wie `docs/AUDIT-BUSINESS-2026-10-30/LUECKEN-STAND.md`.

**So wird die Datei gepflegt:**
- **Nur K3 schreibt diese Datei.** Quellen sind die `docs/COCKPIT-TEST/ERGEBNIS-<konto>.md` auf den Testzweigen `test/cockpit-<konto>-kxx` sowie die Stand-Zeilen der Cockpit-Agenten auf #43.
- Eine Zeile je Punkt `Kxx.n`: Konto, Agent, Rolle, Bildschirm, Ergebnis (GRÜN, ROT, FRAGE, offen), Befund, Fix-Zweig, Lücke und Stand.
- Stand eines ROT: `ROT` → `Fix in Arbeit` → `Fix 2×GRÜN` → `im Train` → `auf Staging` → `nachgespielt GRÜN`. Ein Punkt ist erst fertig, wenn er auf Staging erneut am Schirm grün gespielt ist.
- Deckt eine Lücke aus `LUECKEN-STAND.md` ein ROT ab, steht ihre ID in der Spalte „Lücke“, und umgekehrt.
- **Format für `ERGEBNIS-*.md`, damit die Zeilen automatisch übernommen werden:** eine Markdown-Tabelle mit Kopfzeile `| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke |` und je Punkt eine Zeile, die mit `K07.1` usw. beginnt. Ergebnis ist eines von GRÜN, ROT, FRAGE oder offen.

## 1. Zählung

| Konto | GRÜN | ROT | FRAGE | offen | Punkte |
|---|---:|---:|---:|---:|---:|
| K1 | 0 | 0 | 0 | 0 | 0 |
| K3 | 0 | 0 | 0 | 0 | 0 |
| K4 | 0 | 0 | 0 | 0 | 0 |
| **Summe** | 0 | 0 | 0 | 0 | **0** |

## 2. Kapitel

Konto je Kapitel laut #20 6524717732 mit der Korrektur 6524759856: Die Kapitel von K1 gehen an K3 (03/04, 29) und K4 (24–28, 30). K1 testet kein Kapitel, stellt aber Prüfer. **Phase B von K4** (am Schirm auf Staging) wartet laut #43 6524778242 noch auf eine ausdrückliche Bestätigung.

| Kapitel | Thema | Konto | Testzweig | Punkte | GRÜN | ROT | FRAGE | offen | Stand |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| 03/04 | Was Josan Cockpit ist · Wie die Informationen zusammenhängen | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-03-04 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 05 | Rollen, Zuständigkeiten und Rechte | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: nächster freier Agent (6524778242) |
| 06 | Die Anwendung für Mitarbeiter | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: nächster freier Agent (6524778242) |
| 07 | Einsatzplanung und Wochensteuerung | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-07 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 08 | Anwesenheit, Ist-Zeiten und Durchführung | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-08 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 09 | Personalverwaltung und Qualifikationen | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-09 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 10 | Leistungsnachweise und Unterschriften | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-10 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 11 | Kommunikation, Aufgaben und Assistent | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-11 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 12 | Dokumente, Akten und Verlauf | K3 | — | 0 | 0 | 0 | 0 | 0 | noch kein Agent gemeldet |
| 13 | Kraftstoff und Tankgeld | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: danach (6524778242) |
| 14 | Fahrgemeinschaften und Wegeplanung | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: danach (6524778242) |
| 15 | Fuhrpark und Fahrzeugverwaltung | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: danach (6524778242) |
| 16 | Material, Lager und Verbrauch | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: übernächster Agent (6524778242) |
| 17 | Unterkünfte, Belegung und Verträge | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: übernächster Agent (6524778242) |
| 18 | Lohnvorbereitung und Monatsabschluss (mit AZK) | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-18 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 19 | Rechnungen, Ausgaben und Erlöse | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: danach (6524778242) |
| 20 | Controlling und Wirtschaftlichkeit | K4 | — | 0 | 0 | 0 | 0 | 0 | K4: nach K21 (6524778242) |
| 21 | Projekte, Soll/Ist und Nachträge | K4 | — | 0 | 0 | 0 | 0 | 0 | 1 K4-Agent gestartet (#43 6524778242), Katalog in Arbeit |
| 22 | Qualitätsmanagement und Sicherheit | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-22 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 23 | Geschäftsführung und Teamkoordination | K3 | — | 0 | 0 | 0 | 0 | 0 | Agent K3-COCKPIT-23 gestartet (ANGENOMMEN #36 14:10–14:12Z), Katalog in Arbeit |
| 24 | Geräte, Installation und Bedienung | K4 | — | 0 | 0 | 0 | 0 | 0 | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 25 | Offline-Nutzung und technische Grundlage | K4 | — | 0 | 0 | 0 | 0 | 0 | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 26 | Datenschutz und verlässliche Interpretation | K4 | — | 0 | 0 | 0 | 0 | 0 | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 27 | Interne Bewertung und Stellungnahmen | K4 | — | 0 | 0 | 0 | 0 | 0 | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 28 | Einführung, Übung und Administration | K4 | — | 0 | 0 | 0 | 0 | 0 | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 29 | Drei Abläufe aus der Praxis (Ende zu Ende) | K3 | — | 0 | 0 | 0 | 0 | 0 | noch kein Agent gemeldet |
| 30 | Begriffe auf einen Blick | K4 | — | 0 | 0 | 0 | 0 | 0 | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |

Nicht im Test: 01/02 (Einleitung), 31/32 (Quellen und Prüfhinweise).

## 3. Punkte

| Punkt | Kapitel | Konto | Agent | Rolle | Bildschirm | Ergebnis | Befund | Fix-Zweig | Lücke | Stand | Quelle |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — | | | | | | | | | | noch keine Punkte gemeldet | |

## 4. Pflege-Protokoll

| Zeit (UTC) | Änderung | von |
|---|---|---|
| 2026-10-30 14:1x | Erste Fassung: Kapitel 03/04–30, Konto je Kapitel, Format für ERGEBNIS-*.md. Noch keine Testzweige `test/cockpit-*` auf dem Remote (ls-remote 14:1xZ) | K3-AUDIT-GESAMT |

