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
| K3 | 168 | 8 | 11 | 46 | 233 |
| K4 | 171 | 13 | 9 | 0 | 193 |
| **Summe** | 339 | 21 | 20 | 46 | **426** |

Die Zahlen stammen je Kapitel aus der jüngsten Stand-Zeile des Agenten oder, wo es keine gibt, aus der `ERGEBNIS-*.md`. **Achtung:** Die meisten Agenten zählen „GRÜN an der Bank“ schon als GRÜN, obwohl der Schirm noch läuft. K29 und K03/04 zählen erst nach dem Schirm. Die Spalte „Stand“ in § 2 sagt, welcher Fall vorliegt.

## 2. Kapitel

Konto je Kapitel laut #20 6524717732 mit der Korrektur 6524759856: Die Kapitel von K1 gehen an K3 (03/04, 29) und K4 (24–28, 30). K1 testet kein Kapitel, stellt aber Prüfer. **Phase B von K4** (am Schirm auf Staging) wartet laut #43 6524778242 noch auf eine ausdrückliche Bestätigung.

| Kapitel | Thema | Konto | Testzweig | Punkte | GRÜN | ROT | FRAGE | offen | Quelle der Zahlen | Stand |
|---|---|---|---|---:|---:|---:|---:|---:|---|---|
| 03/04 | Was Josan Cockpit ist · Wie die Informationen zusammenhängen | K3 | `test/cockpit-k3-k0304` @ 0545cd688 | 20 | 9 | 1 | 1 | 9 | Stand-Zeile #43 6525414831 (14:38Z) |  |
| 05 | Rollen, Zuständigkeiten und Rechte | K4 | `test/cockpit-k4-k05` @ 55400977c | 25 | 23 | 1 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k05` | Phase A (Bank); Phase B am Schirm wartet |
| 06 | Die Anwendung für Mitarbeiter | K4 | `test/cockpit-k4-k06` @ 10b5369ac | 18 | 17 | 0 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k06` | Phase A (Bank); Phase B am Schirm wartet |
| 07 | Einsatzplanung und Wochensteuerung | K3 | `test/cockpit-k3-k07` @ e73d072d6 | 18 | 15 | 1 | 1 | 1 | Stand-Zeile #43 6525236148 (14:30Z) | GRÜN an der Bank, Schirm läuft |
| 08 | Anwesenheit, Ist-Zeiten und Durchführung | K3 | `test/cockpit-k3-k08` @ b13953924 | 21 | 20 | 1 | 0 | 0 | Stand-Zeile #43 6525422487 (14:39Z) |  |
| 09 | Personalverwaltung und Qualifikationen | K3 | `test/cockpit-k3-k09` @ 2159cf923 | 24 | 12 | 1 | 3 | 8 | Stand-Zeile #43 6525426757 (14:39Z) |  |
| 10 | Leistungsnachweise und Unterschriften | K3 | `test/cockpit-k3-k10` @ 316cab456 | 20 | 17 | 1 | 2 | 0 | Stand-Zeile #43 6525364537 (14:36Z) | GRÜN an der Bank, Schirm läuft |
| 11 | Kommunikation, Aufgaben und Assistent | K3 | — | 20 | 19 | 1 | 0 | 0 | Stand-Zeile #43 6525239913 (14:30Z) | GRÜN an der Bank, Schirm läuft |
| 12 | Dokumente, Akten und Verlauf | K3 | `test/cockpit-k3-k12` @ 33316af3d | 17 | 16 | 0 | 1 | 0 | Stand-Zeile #43 6525179106 (14:27Z) | GRÜN an der Bank, Schirm läuft |
| 13 | Kraftstoff und Tankgeld | K4 | `test/cockpit-k4-k13` @ c72ebaa5b | 17 | 16 | 1 | 0 | 0 | ERGEBNIS auf `test/cockpit-k4-k13` | Phase A (Bank); Phase B am Schirm wartet |
| 14 | Fahrgemeinschaften und Wegeplanung | K4 | `test/cockpit-k4-k14` @ b23c1e1a8 | 16 | 14 | 2 | 0 | 0 | ERGEBNIS auf `test/cockpit-k4-k14` | Phase A (Bank); Phase B am Schirm wartet |
| 15 | Fuhrpark und Fahrzeugverwaltung | K4 | — | – | – | – | – | – | – | K4: danach (6524778242) |
| 16 | Material, Lager und Verbrauch | K4 | `test/cockpit-k4-k16` @ dd04f2183 | 21 | 19 | 1 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k16` | Phase A (Bank); Phase B am Schirm wartet |
| 17 | Unterkünfte, Belegung und Verträge | K4 | `test/cockpit-k4-k17` @ b9ee1e76e | 19 | 18 | 0 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k17` | Phase A (Bank); Phase B am Schirm wartet |
| 18 | Lohnvorbereitung und Monatsabschluss (mit AZK) | K3 | `test/cockpit-k3-k18` @ 8fc0c961f | 25 | 24 | 0 | 1 | 0 | Stand-Zeile #43 6525138698 (14:25Z) | GRÜN an der Bank, Schirm läuft |
| 19 | Rechnungen, Ausgaben und Erlöse | K4 | — | – | – | – | – | – | – | K4: danach (6524778242) |
| 20 | Controlling und Wirtschaftlichkeit | K4 | `test/cockpit-k4-k20` @ be233da13 | 17 | 14 | 2 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k20` | Phase A (Bank); Phase B am Schirm wartet |
| 21 | Projekte, Soll/Ist und Nachträge | K4 | `test/cockpit-k4-k21` @ b4f17dc30 | 18 | 13 | 4 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k21` | Phase A (Bank); Phase B am Schirm wartet |
| 22 | Qualitätsmanagement und Sicherheit | K3 | — | 23 | 23 | 0 | 0 | 0 | Stand-Zeile #43 6525204815 (14:29Z) | GRÜN an der Bank, Schirm läuft |
| 23 | Geschäftsführung und Teamkoordination | K3 | `test/cockpit-k3-k23` @ 4954a8f06 | 17 | 13 | 2 | 2 | 0 | Stand-Zeile #43 6525181600 (14:27Z) |  |
| 24 | Geräte, Installation und Bedienung | K4 | `test/cockpit-k4-k24` @ aef598176 | 21 | 19 | 0 | 2 | 0 | ERGEBNIS auf `test/cockpit-k4-k24` | Phase A (Bank); Phase B am Schirm wartet |
| 25 | Offline-Nutzung und technische Grundlage | K4 | `test/cockpit-k4-k25` @ 396b3879b | 21 | 18 | 2 | 1 | 0 | ERGEBNIS auf `test/cockpit-k4-k25` | Phase A (Bank); Phase B am Schirm wartet |
| 26 | Datenschutz und verlässliche Interpretation | K4 | — | – | – | – | – | – | – | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 27 | Interne Bewertung und Stellungnahmen | K4 | — | – | – | – | – | – | – | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 28 | Einführung, Übung und Administration | K4 | — | – | – | – | – | – | – | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |
| 29 | Drei Abläufe aus der Praxis (Ende zu Ende) | K3 | `test/cockpit-k3-k29` @ 7c7d99741 | 28 | 0 | 0 | 0 | 28 | Stand-Zeile #43 6525445237 (14:40Z) | Bank 28/28 grün, Schirm läuft (GRÜN erst nach dem Schirm) |
| 30 | Begriffe auf einen Blick | K4 | — | – | – | – | – | – | – | K4 seit Korrektur 6524759856, noch kein Agent gemeldet |

Nicht im Test: 01/02 (Einleitung), 31/32 (Quellen und Prüfhinweise).

## 3. Punkte

K3 meldet jeden Punkt einzeln. K4 nennt in den ERGEBNIS-Dateien nur die Zählung sowie die ROT- und FRAGE-Punkte; deshalb fehlen dort die GRÜN-Zeilen. Zuerst stehen alle ROT und FRAGE, danach die übrigen Punkte.

| Punkt | Kapitel | Konto | Agent | Rolle | Bildschirm | Ergebnis | Befund | Fix-Zweig | Lücke | Stand | Quelle |
|---|---|---|---|---|---|---|---|---|---|---|---|
| K0304.4 | 03/04 | K3 | K3-COCKPIT-0304 | Mitarbeiter | MA-App | ROT |  | `fix/ma-app-spinner` @ 03be61857 | 01-B1 | Fix im Train r363.1b | `test/cockpit-k3-k0304` |
| K0304.11 | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Statistik / Befund | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k0304` |
| K05.22 | 05 | K4 |  |  |  | ROT | Rechte-Befund, braucht Migration (M); Vergabe beim Leitstand |  |  | Fix-Zweig fehlt | #43 Stand-Zeile |
| K06.13b | 06 | K4 | K4-COCKPIT-K06 |  |  | FRAGE | `w4/rls-lesen-smoke-pglite` (bestehend, K06.17): EXIT 0 (8/8) |  |  | Frage an den Koordinator | `test/cockpit-k4-k06` |
| K07.1 | 07 | K3 |  |  |  | ROT | Kasten-Felder gehen bei schnellem Tippen still verloren (`App.jsx:2369`), Hotfix-Kandidat | `fix/cockpit-k07-schnelle-eingabe` |  | Fix in Arbeit | #43 Stand-Zeile |
| K08.18b | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan (vergangene Schicht ohne Ist) | ROT | `src/legacy/App.jsx:21095` „🕒 Ist: wie geplant“ ohne Eintrag in state:ist (Schirm 390, KW 42/43) | `fix/cockpit-k08-ma-ist-offen` @ b99faba8c | – | Fix RENDU | `test/cockpit-k3-k08` |
| K09.8 | 09 | K3 | K3-COCKPIT-09 | Verwaltung / Einsatzleitung | Radar, Wochenplan-Zelle | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k09` |
| K09.8b | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumenttypen-Register | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k09` |
| K09.13 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar „Wer ist nicht planbar“ | ROT |  | `fix/cockpit-k09-anfordern-name` |  | Fix in Arbeit | `test/cockpit-k3-k09` |
| K09.15b | 09 | K3 | K3-COCKPIT-09 | Lohn, QM, Einsatzleitung, Teamleitung | — (Server) | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k09` |
| K09.19 | 09 | K3 | K3-COCKPIT-09 | Mitarbeiter | MA-App › Profil › Notfallkontakt | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k09` |
| K10.3s | 10 | K3 | K3-COCKPIT-10 | LNB · Leistungsnachweise › Kompass | LNB · Leistungsnachweise › Kompass | ROT |  | `fix/cockpit-k10-kompass-name` @ e0a2da668 |  | Fix RENDU | `test/cockpit-k3-k10` |
| K10.4b | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach | LNB · Postfach | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k10` |
| K10.16b | 10 | K3 | K3-COCKPIT-10 | LNB · Neue Version | LNB · Neue Version | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k10` |
| K11.8 | 11 | K3 |  |  |  | ROT | MA-Glocke `tankbeleg_fehlt` → Büro-Knopf „Mitarbeiter erinnern“/`view:fuel` | `fix/cockpit-k11-belegziel` |  | Fix in Arbeit | #43 Stand-Zeile |
| K12.8b | 12 | K3 | K3-COCKPIT-12 | Admin | Verwaltung › Papierkorb | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k12` |
| K13.14b | 13 | K4 | K4-COCKPIT-K13 |  |  | ROT | die Freischaltung der Aufrechnung ist an der Repository-Tür nicht geschützt (`modules/kraftstoff/repository.js:2252`), Aufwand S. | `fix/cockpit-k4-k13-aufrechnung-tor` |  | Fix in Arbeit | `test/cockpit-k4-k13` |
| K14.9b | 14 | K4 | K4-COCKPIT-K14 |  |  | ROT | Eine manuelle Fahrt nimmt mehr Plätze an, als das Fahrzeug Sitze hat (`modules/fahrgemeinschaft/repository.js:142`). Aufwand S. | `fix/k3-fg-ma` | 07-B-01 | Fix in Arbeit | `test/cockpit-k4-k14` |
| K14.9c | 14 | K4 | K4-COCKPIT-K14 |  |  | ROT | Die Plätze lassen sich unter die Zahl der Mitfahrer senken (`repository.js:193`). ROT auf Prod, Fix in `fix/k3-fg-ma` @ 3ab809ed8. | `fix/w1l-riegel-b` @ 2531781c2 | 15-H2, 07-B-02, 09-H1, 10-H1 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k14` |
| K16.3b | 16 | K4 | K4-COCKPIT-K16 |  |  | FRAGE | „Ergänzungen vor Ort“: Wer ergänzt? Der Mitarbeiter hat keinen Weg (Formular in `NachweisPanel.jsx:329` bewusst entfernt); nur die Dispositi |  |  | Frage an den Koordinator | `test/cockpit-k4-k16` |
| K16.15b | 16 | K4 | K4-COCKPIT-K16 |  |  | ROT | Radar-Wert = Summe der Stückpreise statt Menge × Preis (`src/legacy/App.jsx:15505`). ROT auf Prod, Fix in `fix/k3-material-mittel` @ `8fa75a | `fix/k3-material-mittel` @ 0ee91893e | 11-M1, 11-M2, 11-M3, 11-M5 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k16` |
| K17.8 | 17 | K4 | K4-COCKPIT-K17 |  |  | FRAGE | Abrechnungszyklus: Der Vertrag führt `zyklus` (monatlich, wöchentlich, pauschal, pro Person, pro Nacht). Das Formular heißt aber „Miete €/Mo |  |  | Frage an den Koordinator | `test/cockpit-k4-k17` |
| K18.25 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k18` |
| K20.7 | 20 | K4 | K4-COCKPIT-K20 |  |  | ROT | `src/modules/statistik/logic.js:1546`, keine Auswertung je Kunde (M, ca. 3 h). |  |  | Fix-Zweig fehlt | `test/cockpit-k4-k20` |
| K20.9 | 20 | K4 | K4-COCKPIT-K20 |  |  | ROT | `src/modules/projekte/components/ProjekteBereich.jsx:753`, „Marge gesichert“ rot negativ (G22) ; Fix in `fix/luecken-statistik`. | `fix/luecken-statistik` @ 7b82368df | 23-3, 27-2, 27-4, 27-7 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k20` |
| K20 F20-1 | 20 | K4 | K4-COCKPIT-K20 |  |  | FRAGE | Frist und erwartete Wirkung an der Entscheidung nicht Pflicht. |  |  | Frage an den Koordinator | `test/cockpit-k4-k20` |
| K21.9 | 21 | K4 | K4-COCKPIT-K21 |  |  | ROT | `src/modules/projekte/logic.js:159`, künftige Schichten zählen als Ist ; Fix in `fix/luecken-statistik` (M, 6 h). | `fix/luecken-statistik` @ 7b82368df | 23-3, 27-2, 27-4, 27-7 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k21` |
| K21.13 | 21 | K4 | K4-COCKPIT-K21 |  |  | ROT | `repository.js:598` / `export.js:48`, kein Nachweis am Nachtrag (M, ca. 4 h). |  |  | Fix-Zweig fehlt | `test/cockpit-k4-k21` |
| K21.16 | 21 | K4 | K4-COCKPIT-K21 |  |  | ROT | Migration `20261016090000…:452`, GF-Grenze nur im Client (G25, Entscheid Inhaber ; M, ca. 4 h). |  | G25 (Entscheid Inhaber) | Fix-Zweig fehlt | `test/cockpit-k4-k21` |
| K21.18 | 21 | K4 | K4-COCKPIT-K21 |  |  | ROT | kein Ändern/Storno ; Fix in `fix/luecken-aufgaben` @ `a45bd0b3c`. | `fix/luecken-aufgaben` @ a45bd0b3c | 25-3, 25-9, 25-10, 25-11 … | Fix ROT | `test/cockpit-k4-k21` |
| K21 F21-1 | 21 | K4 | K4-COCKPIT-K21 |  |  | FRAGE | Rechnung und Zahlung nach „genehmigt“. |  |  | Frage an den Koordinator | `test/cockpit-k4-k21` |
| K23.7 | 23 | K3 | K3-COCKPIT-23 | GF/TL | Morgen-Digest / Radar | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k23` |
| K23.9 | 23 | K3 | K3-COCKPIT-23 | TL, GF | Aufgabe zuweisen | FRAGE |  |  |  | FRAGE | `test/cockpit-k3-k23` |
| K23.16 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Dashboards je Abteilung | ROT |  | `fix/cockpit-k23-kachel-luecke` |  | Fix in Arbeit | `test/cockpit-k3-k23` |
| K23.17 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Kachel Einsatzleitung | ROT |  | `fix/cockpit-k23-kachel-luecke` |  | Fix in Arbeit | `test/cockpit-k3-k23` |
| K24.8 | 24 | K4 | K4-COCKPIT-K24 |  |  | FRAGE | Die Oberfläche spricht seit dem 26.10. nur Deutsch (`src/i18n.js:1`). Die Beschreibung nennt dagegen sechs Sprachen. |  |  | Frage an den Koordinator | `test/cockpit-k4-k24` |
| K24.9 | 24 | K4 | K4-COCKPIT-K24 |  |  | FRAGE | Die Oberfläche spricht seit dem 26.10. nur Deutsch (`src/i18n.js:1`). Die Beschreibung nennt dagegen sechs Sprachen. |  |  | Frage an den Koordinator | `test/cockpit-k4-k24` |
| K25.6 | 25 | K4 | K4-COCKPIT-K25 |  |  | FRAGE | Die iOS-Bausteine bestehen nur aus Konfiguration und Paketen. |  |  | Frage an den Koordinator | `test/cockpit-k4-k25` |
| K25.16 | 25 | K4 |  |  |  | ROT | `planung.js:524`, ROT auf Prod | `fix/k1-offline-plan` @ a0817296e | 35-1, 35-7, 35-2, 35-3 … | Fix ROT | #43 Stand-Zeile |
| K25.20 | 25 | K4 |  |  |  | ROT | `storage.js:469/483`, ROT auf Prod | `fix/luecken-fehlertexte` @ 5c04500b7 | 37-1, 37-6, 37-2 | Fix RENDU | #43 Stand-Zeile |
| K0304.1 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter | Wochenplan | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.2 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter, MA, LNB, Statistiker | Plan, MA-App, LN-Management, Statistik | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.3 | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Statistik / Baustellen | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.5 | 03/04 | K3 | K3-COCKPIT-0304 | Fuhrpark, Kraftstoff, Lohn | Startseite der Rolle | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.6 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter, GF | Startseite / Cockpit | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.7 | 03/04 | K3 | K3-COCKPIT-0304 | alle Profile | Navigation | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.8 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter → MA | Plan → MA-App | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.9 | 03/04 | K3 | K3-COCKPIT-0304 | Kraftstoff / LNB | Tankbeleg-Zuordnung → Baustellenbox | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.10 | 03/04 | K3 | K3-COCKPIT-0304 | LNB | LN-Management | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.12 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter | Kasten-Detail | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.13 | 03/04 | K3 | K3-COCKPIT-0304 | Projektmanager | Projekte | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.14 | 03/04 | K3 | K3-COCKPIT-0304 | Verwaltung | Personal | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.15 | 03/04 | K3 | K3-COCKPIT-0304 | Verwaltung, Fuhrpark, Kraftstoff | Akte des Objekts | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.16 | 03/04 | K3 | K3-COCKPIT-0304 | GF / Master | Verlauf | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k0304` |
| K0304.17 | 03/04 | K3 | K3-COCKPIT-0304 | LNB | Rechnungs-Abgleich | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.18 | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Kosten-Zuordnung | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.19 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter | Plan, Storno | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K0304.20 | 03/04 | K3 | K3-COCKPIT-0304 | Material | Material-Bilanz der Schicht | offen |  |  |  | offen | `test/cockpit-k3-k0304` |
| K08.1 | 08 | K3 | K3-COCKPIT-08 | alle | Zeitbefund (Logik) | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.2 | 08 | K3 | K3-COCKPIT-08 | alle | Zeitbefund (Logik) | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.3 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.4 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Durchführung › Zeiterfassung | GRÜN | Bank + Schirm 1440: Dialog „… ist eine Entscheidung — die Quelle heißt ‚nach Plan‘“, Abbrechen ohne Schreiben |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.5 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank + Schirm: 13 Zeilen „NOCH OFFEN“ |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.6 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan (vergangene Schicht) | GRÜN | Bank + Schirm 390: Knopf „Zeiten erfassen“ |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.7 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter (Sakra) | Zeiterfassung, Sicht sakra | GRÜN | Bank (Testkonto ohne Sakra-Einsatz heute) |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.8 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter (Sakra) | Zeiterfassung, Sicht sakra | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.9 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.10 | 08 | K3 | K3-COCKPIT-08 | Sakra → Einsatzleitung | Glocke | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.11 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank + Schirm: grau, Titel „Nur die Lohnbuchhaltung, das LN-Management, die Geschäftsführung und der Administrator geben |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.12 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan | GRÜN | Bank + Schirm: Pastille „NICHT BESTÄTIGT“ |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.13 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Anträge › Check-in | GRÜN | Bank + Schirm: Bereich „CHECK-IN — ICH BIN VOR ORT“ (Testkonto heute ohne Schicht) |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.14 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank + Schirm: Felder Ist von/bis offen |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.15 | 08 | K3 | K3-COCKPIT-08 | Lohn / Einsatzleitung | Zeiterfassung | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.16 | 08 | K3 | K3-COCKPIT-08 | Lohn / Mitarbeiter | Zeiterfassung, Mein Plan | GRÜN | Bank + Schirm 390: „DIFFERENZ ±0:00“ |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.17 | 08 | K3 | K3-COCKPIT-08 | Lohn | Lohn | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.18 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.19 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | GRÜN | Bank |  |  | GRÜN | `test/cockpit-k3-k08` |
| K08.20 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan › Notfall | GRÜN | Bank + Schirm: Notfall-Block getrennt |  |  | GRÜN | `test/cockpit-k3-k08` |
| K09.1 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Personal & Kosten › Dokumente & Befähigungen, Übersicht / Unterlagen einer Person | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.2 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumente & Befähigungen › „Läuft demnächst ab“ | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.3 | 09 | K3 | K3-COCKPIT-09 | Mitarbeiter | MA-App › Meine Dokumente | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K09.4 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Unterlagen einer Person | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K09.5 | 09 | K3 | K3-COCKPIT-09 | Verwaltung / Einsatzleitung | Radar, Wochenplan | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K09.6 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Unterlagen | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K09.7 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar „Wer ist nicht planbar“ | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.9 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.10 | 09 | K3 | K3-COCKPIT-09 | Verwaltung / GF | Register-Hinweis, Einstellung „Dokumentregel“ | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.11 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k09` |
| K09.12 | 09 | K3 | K3-COCKPIT-09 | Einsatzleitung | Wochenplan | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K09.14 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumenttypen-Register | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.15 | 09 | K3 | K3-COCKPIT-09 | Verwaltung / andere | Medizin. Unterlagen | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k09` |
| K09.16 | 09 | K3 | K3-COCKPIT-09 | Einsatzleitung u. a. | Menü | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k09` |
| K09.17 | 09 | K3 | K3-COCKPIT-09 | alle | — (Server) | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.18 | 09 | K3 | K3-COCKPIT-09 | alle | — (Server) | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k09` |
| K09.20 | 09 | K3 | K3-COCKPIT-09 | Einsatzleitung | Wochenplan | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K09.21 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | PSA & Kleidung | offen |  |  |  | offen | `test/cockpit-k3-k09` |
| K10.1 | 10 | K3 | K3-COCKPIT-10 | LNB · LN-Management › Postfach | LNB · LN-Management › Postfach | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k10` |
| K10.2 | 10 | K3 | K3-COCKPIT-10 | LNB · LN-Vorbereitung | LNB · LN-Vorbereitung | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.3 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach › Zuordnen | LNB · Postfach › Zuordnen | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.4 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach | LNB · Postfach | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.5 | 10 | K3 | K3-COCKPIT-10 | LNB · LN-Vorbereitung | LNB · LN-Vorbereitung | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.6 | 10 | K3 | K3-COCKPIT-10 | Sakra · Mappe › Unterschrift | Sakra · Mappe › Unterschrift | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.7 | 10 | K3 | K3-COCKPIT-10 | Sakra · Mappe | Sakra · Mappe | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.8 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach | LNB · Postfach | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.9 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach | LNB · Postfach | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.10 | 10 | K3 | K3-COCKPIT-10 | LNB · LN-Vorbereitung › Freigeben | LNB · LN-Vorbereitung › Freigeben | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k10` |
| K10.11 | 10 | K3 | K3-COCKPIT-10 | LNB · Versenden | LNB · Versenden | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.12 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach › Abdeckung | LNB · Postfach › Abdeckung | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.13 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach › Abdeckung | LNB · Postfach › Abdeckung | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.14 | 10 | K3 | K3-COCKPIT-10 | LNB · Postfach › Korrektur anfordern | LNB · Postfach › Korrektur anfordern | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.15 | 10 | K3 | K3-COCKPIT-10 | LNB · Neue Version | LNB · Neue Version | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.16 | 10 | K3 | K3-COCKPIT-10 | LNB · Neue Version | LNB · Neue Version | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K10.17 | 10 | K3 | K3-COCKPIT-10 | alle · alle Schirme | alle · alle Schirme | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k10` |
| K12.1 | 12 | K3 | K3-COCKPIT-12 | Mitarbeiter → Kraftstoff, LNB, Admin | Datencenter | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.2 | 12 | K3 | K3-COCKPIT-12 | Admin | Datencenter | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.3 | 12 | K3 | K3-COCKPIT-12 | Admin | Menü → Datencenter | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.4 | 12 | K3 | K3-COCKPIT-12 | Einsatzleiter | Baustellen-Postfach | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.5 | 12 | K3 | K3-COCKPIT-12 | Fuhrpark | Fahrzeugpostfach | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.6 | 12 | K3 | K3-COCKPIT-12 | Admin, Fachprofil | Datencenter | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.7 | 12 | K3 | K3-COCKPIT-12 | Admin | Datencenter + Postfach | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.8 | 12 | K3 | K3-COCKPIT-12 | Admin, GF, Verwaltung, MA | Datencenter-Papierkorb, Verwaltung › Papierkorb | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.9 | 12 | K3 | K3-COCKPIT-12 | – | – | GRÜN |  |  |  | GRÜN an der Bank, Schirm offen | `test/cockpit-k3-k12` |
| K12.10 | 12 | K3 | K3-COCKPIT-12 | Mitarbeiter | MA › Aushänge / Mappe | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.11 | 12 | K3 | K3-COCKPIT-12 | Mitarbeiter, Dispo | Schwarzes Brett | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.12 | 12 | K3 | K3-COCKPIT-12 | Dispo → MA | Schwarzes Brett | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.13 | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf (global) | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.14 | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.15 | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf › Richtigstellung | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K12.16 | 12 | K3 | K3-COCKPIT-12 | alle | alle Schirme | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k12` |
| K18.1 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.2 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Konditionen | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.3 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.4 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Nachweis | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.5 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.6 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.7 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.8 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.9 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.10 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Klärung | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.11 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Büro | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.12 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Abzüge | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.13 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat › Detail | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.14 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Prüfassistent | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.15 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Abschluss | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.16 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat (geschlossen) | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.17 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Export DATEV | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.18 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Abschluss | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.19 | 18 | K3 | K3-COCKPIT-18 | einsatzleiter | Lohn | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.20 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Export | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.21 | 18 | K3 | K3-COCKPIT-18 | chefin/lohn | Statistik › DATEV | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.22 | 18 | K3 | K3-COCKPIT-18 | alle | Lohn | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.23 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Nachweis › AZK | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K18.24 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › AZK-Korrektur | offen |  |  |  | offen | `test/cockpit-k3-k18` |
| K23.1 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit (`gfcockpit`) › Gesamtlage, Dashboards je Abteilung | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.2 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Kacheln | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.3 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Kachel / Digest | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.4 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest › Vorgang | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.5 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.6 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest › „Heute zuerst“ | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.8 | 23 | K3 | K3-COCKPIT-23 | TL, GF | Koordination › Aufgabe zuweisen; GF › Aufgabe zuweisen | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.10 | 23 | K3 | K3-COCKPIT-23 | Abteilung → TL | Aufgabe › Organisation / Nachricht | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.11 | 23 | K3 | K3-COCKPIT-23 | TL | Überwachung, Radar | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.12 | 23 | K3 | K3-COCKPIT-23 | TL | Ziele | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.13 | 23 | K3 | K3-COCKPIT-23 | Fachbereich → GF/TL | Bericht senden / Berichte lesen | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.14 | 23 | K3 | K3-COCKPIT-23 | TL | Einsatztabelle, Material, Fuhrpark | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K23.15 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest, Gesamtlage | GRÜN |  |  |  | GRÜN | `test/cockpit-k3-k23` |
| K29.1 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Wochenplan (`plan`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.2 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Wochenplan / Personalakte | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.3 | 29 | K3 | K3-COCKPIT-29 | Material | Material (`material`, `matverfolgung`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.4 | 29 | K3 | K3-COCKPIT-29 | Fuhrpark | Fahrzeuge / Zuordnung (`fzzuord`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.5 | 29 | K3 | K3-COCKPIT-29 | Fahrgemeinschaft | Fahrgemeinschaft | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.6 | 29 | K3 | K3-COCKPIT-29 | Unterkunft | Unterkunft | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.7 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter → EL | MA-App Plan → Bestätigungen (`unbest`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.8 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Plan | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.9 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Plan / Profil | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.10 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter / Sakra | MA-App Heute / Durchführung | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.11 | 29 | K3 | K3-COCKPIT-29 | Teamleiter / EL | Durchführung | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.12 | 29 | K3 | K3-COCKPIT-29 | LN-Bearbeiter | Leistungsnachweise (`ln`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.13 | 29 | K3 | K3-COCKPIT-29 | LN-Bearbeiter | Leistungsnachweise | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.14 | 29 | K3 | K3-COCKPIT-29 | Controlling | Rentabilität / Zuordnung / Kosten | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.15 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Plan | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.16 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Bestätigungen (`unbest`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.17 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Wochenplan / Anträge / Abwesenheiten | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.18 | 29 | K3 | K3-COCKPIT-29 | Ersatz-MA → EL | MA-App / Bestätigungen | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.19 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Fahrgemeinschaft / Unterkunft / Fahrzeug | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.20 | 29 | K3 | K3-COCKPIT-29 | Lohn | Lohn-Monat / Durchführung | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.21 | 29 | K3 | K3-COCKPIT-29 | Material | Materialverfolgung | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.22 | 29 | K3 | K3-COCKPIT-29 | Controlling | Zuordnung / Kosten | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.23 | 29 | K3 | K3-COCKPIT-29 | Controlling | Defizit | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.24 | 29 | K3 | K3-COCKPIT-29 | Controlling | Defizit / Rentabilität | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.25 | 29 | K3 | K3-COCKPIT-29 | Controlling / Führung | Projekte, Fahrgemeinschaft, Unterkunft | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.26 | 29 | K3 | K3-COCKPIT-29 | Führung (Chefin/GF) | GF-Cockpit | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.27 | 29 | K3 | K3-COCKPIT-29 | Führung | Aufgaben (`todosall`) | offen |  |  |  | offen | `test/cockpit-k3-k29` |
| K29.28 | 29 | K3 | K3-COCKPIT-29 | alle | – | offen |  |  |  | offen | `test/cockpit-k3-k29` |

## 4. Pflege-Protokoll

| Zeit (UTC) | Änderung | von |
|---|---|---|
| 2026-10-30 14:1x | Erste Fassung: Kapitel 03/04–30, Konto je Kapitel, Format für ERGEBNIS-*.md. Noch keine Testzweige `test/cockpit-*` auf dem Remote (ls-remote 14:1xZ) | K3-AUDIT-GESAMT |
| 2026-10-30 14:4x | Stündlicher Weckruf: 18 ERGEBNIS-Dateien (K3 9, K4 9) und Stand-Zeilen auf #43 bis 14:40Z eingelesen. 308 Punkte in 21 Kapiteln. Fix-Zweige der ROT verknüpft, Cockpit-ROT auf Lücken-Zweigen auch in LUECKEN-STAND.md | K3-AUDIT-GESAMT |

