# K3-COCKPIT-29 · Kapitel 29 « Drei Abläufe aus der Praxis » · Prüfkatalog und Ergebnis

Auftrag #20 6524717732, Korrektur 6524759856. Quelle: `docs/cockpit-test` @ `d199b2bca`, Seite 29/32.
Basis: r363 `ad11ace5f` (r363.1b auf Staging noch nicht gemeldet). Staging: `josan-app-staging…workers.dev`, Testkonten `p-rolle-<rolle>@josan-test.invalid`.
Bank: `src/__tests__/cockpit-k29/ablaeufe.test.js` (ein `it` je Punkt). Schirm: `scripts/cockpit-test/k29/spielen.mjs` (390 px und 1280 px).
Testeinträge tragen den Präfix TEST-COCKPIT. Auf Staging wird nichts gelöscht und nichts überschrieben.

Ergebnis: GRÜN (Bank grün und am Schirm grün in 390 und 1280 px), ROT, FRAGE oder offen. Ein ROT ist erst erledigt, wenn er auf Staging erneut grün gespielt wurde.

## Ablauf 1 · Ein neuer Baustelleneinsatz

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|
| K29.1 | Einsatzleiter | Wochenplan (`plan`) | Auftrag, Zeiten, Treffpunkt, Team festlegen | Schicht trägt Datum, Uhrzeit, Baustelle, Treffpunkt, Funktion | offen | Bank grün; Schirm läuft |  |  |
| K29.2 | Einsatzleiter | Wochenplan / Personalakte | Voraussetzungen der Personen prüfen | Fehlender Nachweis ist nicht « gedeckt » | offen | Bank grün; Schirm läuft |  |  |
| K29.3 | Material | Material (`material`, `matverfolgung`) | Material vorbereiten | Material-Rolle und EL haben den Schirm | offen | Bank grün; Schirm läuft |  |  |
| K29.4 | Fuhrpark | Fahrzeuge / Zuordnung (`fzzuord`) | Fahrzeug vorbereiten | Fuhrpark und EL haben die Zuordnung | offen | Bank grün; Schirm läuft |  |  |
| K29.5 | Fahrgemeinschaft | Fahrgemeinschaft | Fahrt vorbereiten | Schirm erreichbar | offen | Bank grün; Schirm läuft |  |  |
| K29.6 | Unterkunft | Unterkunft | Unterkunft vorbereiten | Schirm erreichbar | offen | Bank grün; Schirm läuft |  |  |
| K29.7 | Mitarbeiter → EL | MA-App Plan → Bestätigungen (`unbest`) | Planstand bestätigen | bestätigt = grün, an den Planstand gebunden; EL sieht den Stand | offen | Bank grün; Schirm läuft |  |  |
| K29.8 | Mitarbeiter | MA-App Plan | nach relevanter Änderung erneut bestätigen | alte Bestätigung → « geändert » | offen | Bank grün; Schirm läuft |  |  |
| K29.9 | Mitarbeiter | MA-App Plan / Profil | Unterlagen lesen | MA sieht Einsatz und Unterlagen | offen | Bank grün; Schirm läuft |  |  |
| K29.10 | Mitarbeiter / Sakra | MA-App Heute / Durchführung | Anwesenheit erfassen | Befund hat eine Quelle; Plan ohne Bestätigungsschritt ist kein Ist | offen | Bank grün; Schirm läuft |  |  |
| K29.11 | Teamleiter / EL | Durchführung | tatsächliche Durchführung erfassen | Abweichung Soll/Ist sichtbar | offen | Bank grün; Schirm läuft |  |  |
| K29.12 | LN-Bearbeiter | Leistungsnachweise (`ln`) | LN vorbereiten | Vergangene Schicht ohne LN gemeldet | offen | Bank grün; Schirm läuft |  |  |
| K29.13 | LN-Bearbeiter | Leistungsnachweise | unterschreiben, weiterbearbeiten | Status bis « unterschrieben » | offen | Bank grün; Schirm läuft |  |  |
| K29.14 | Controlling | Rentabilität / Zuordnung / Kosten | Leistung, Kosten, Rechnung zusammenführen | Schirme erreichbar, je Auftrag | offen | Bank grün; Schirm läuft |  |  |

| K29.29 | Mitarbeiter | MA-App Kaltstart | anmelden, App öffnen | MA-App mit Reitern; ein Lesefehler ist kein « keine Akte » | ROT | Staging 14:36Z/14:50Z: « Kein Mitarbeiter-Datensatz » nach 57014 auf `app_state_eigen_lesen app:stammdaten`; `src/lib/storage.js:469`, `src/lib/lohnsaetze.js:221`, `src/legacy/App.jsx:1527`, `src/lib/profil-laden.js:188`; Bank `ma-start-lesefehler.test.js` rot; Fix bei K4 (K06/K25), #43 6525677224 | (wartet auf Zuteilung) |  |

## Ablauf 2 · Ein kurzfristiger Ausfall

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|
| K29.15 | Mitarbeiter | MA-App Plan | Schicht absagen | nur mit Grund | offen | Bank grün; Schirm läuft |  |  |
| K29.16 | Einsatzleiter | Bestätigungen (`unbest`) | Vorgang erhalten, Grund klären | abgelehnt = rot, Grund sichtbar | offen | Bank grün; Schirm läuft |  |  |
| K29.17 | Einsatzleiter | Wochenplan / Anträge / Abwesenheiten | Ersatz suchen, Plan anpassen | Schirme bei der EL | offen | Bank grün; Schirm läuft |  |  |
| K29.18 | Ersatz-MA → EL | MA-App / Bestätigungen | Bestätigung neu | Ersatz ist offen, nicht grün | offen | Bank grün; Schirm läuft |  |  |
| K29.19 | Einsatzleiter | Fahrgemeinschaft / Unterkunft / Fahrzeug | Ressourcen erneut betrachten | Schirme bei der EL | offen | Bank grün; Schirm läuft |  |  |
| K29.20 | Lohn | Lohn-Monat / Durchführung | abweichenden Zeitbefund einordnen | Korrektur nur mit Kategorie und Text | offen | Bank grün; Schirm läuft |  |  |
| K29.21 | Material | Materialverfolgung | gebuchte Bewegungen bleiben | Storno widerruft nur die Reservierung | offen | Bank grün; Schirm läuft |  |  |

## Ablauf 3 · Ein Auftrag erscheint defizitär

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|
| K29.22 | Controlling | Zuordnung / Kosten | Datenqualität prüfen | Schirme erreichbar | offen | Bank grün; Schirm läuft |  |  |
| K29.23 | Controlling | Defizit | fehlende Erlöse/LN klären | Lücke ≠ Null (« nicht gemessen ») | offen | Bank grün; Schirm läuft |  |  |
| K29.24 | Controlling | Defizit / Rentabilität | Ursache untersuchen | Aufschlüsselung erreichbar | offen | Bank grün; Schirm läuft |  |  |
| K29.25 | Controlling / Führung | Projekte, Fahrgemeinschaft, Unterkunft | Optionen betrachten | Schirme erreichbar | offen | Bank grün; Schirm läuft |  |  |
| K29.26 | Führung (Chefin/GF) | GF-Cockpit | Maßnahme entscheiden | Entscheidung → Aufgabe mit Verantwortlichem | offen | Bank grün; Schirm läuft |  |  |
| K29.27 | Führung | Aufgaben (`todosall`) | Wirkung, offene Aufgaben verfolgen | eine Entscheidung, eine Aufgabe | offen | Bank grün; Schirm läuft |  |  |
| K29.28 | alle | – | Gemeinsamer Vorgang | Quelle, Verantwortlicher, Auftrag zugeordnet | offen | Bank grün; Schirm läuft |  |  |

## Hinweise an andere Kapitel
- **Farbe « offen »**: Kapitel 07 sagt « Orange für offen ». `src/modules/bestaetigung/logic.js:255` (`FARBE.offen = "rot"`) und `UnbestaetigtBoard.jsx:587` (Chip « offen » rot). Gehört zu K3-COCKPIT-07, dort gemeldet.

## Stand
