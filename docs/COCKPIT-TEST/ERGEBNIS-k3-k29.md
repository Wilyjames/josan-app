# K3-COCKPIT-29 · Kapitel 29 « Drei Abläufe aus der Praxis » · Prüfkatalog und Ergebnis

Auftrag #20 6524717732, Korrektur 6524759856. Quelle: `docs/cockpit-test` @ `d199b2bca`, Seite 29/32.
Basis: r363 `ad11ace5f` (r363.1b auf Staging noch nicht gemeldet). Staging: `josan-app-staging…workers.dev`, Testkonten `p-rolle-<rolle>@josan-test.invalid`.
Bank: `src/__tests__/cockpit-k29/ablaeufe.test.js` (ein `it` je Punkt). Schirm: `scripts/cockpit-test/k29/spielen.mjs` (390 px und 1280 px).
Testeinträge tragen den Präfix TEST-COCKPIT. Auf Staging wird nichts gelöscht und nichts überschrieben.

Spalten: **Bank** = vitest; **Schirm** = Staging, am Schirm gespielt; **Ergebnis** = GRÜN / ROT (Datei:Zeile) / FRAGE.

## Ablauf 1 · Ein neuer Baustelleneinsatz

| ID | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K29.1 | Einsatzleiter | Wochenplan (`plan`) | Auftrag, Zeiten, Treffpunkt, Team festlegen | Schicht trägt Datum, Uhrzeit, Baustelle, Treffpunkt, Funktion | grün | offen | offen |
| K29.2 | Einsatzleiter | Wochenplan / Personalakte | Voraussetzungen der Personen prüfen | Fehlender Nachweis ist nicht « gedeckt » | grün | offen | offen |
| K29.3 | Material | Material (`material`, `matverfolgung`) | Material vorbereiten | Material-Rolle und EL haben den Schirm | grün | offen | offen |
| K29.4 | Fuhrpark | Fahrzeuge / Zuordnung (`fzzuord`) | Fahrzeug vorbereiten | Fuhrpark und EL haben die Zuordnung | grün | offen | offen |
| K29.5 | Fahrgemeinschaft | Fahrgemeinschaft | Fahrt vorbereiten | Schirm erreichbar | grün | offen | offen |
| K29.6 | Unterkunft | Unterkunft | Unterkunft vorbereiten | Schirm erreichbar | grün | offen | offen |
| K29.7 | Mitarbeiter → EL | MA-App Plan → Bestätigungen (`unbest`) | Planstand bestätigen | bestätigt = grün, an den Planstand gebunden; EL sieht den Stand | grün | offen | offen |
| K29.8 | Mitarbeiter | MA-App Plan | nach relevanter Änderung erneut bestätigen | alte Bestätigung → « geändert » | grün | offen | offen |
| K29.9 | Mitarbeiter | MA-App Plan / Profil | Unterlagen lesen | MA sieht Einsatz und Unterlagen | grün | offen | offen |
| K29.10 | Mitarbeiter / Sakra | MA-App Heute / Durchführung | Anwesenheit erfassen | Befund hat eine Quelle; Plan ohne Bestätigungsschritt ist kein Ist | grün | offen | offen |
| K29.11 | Teamleiter / EL | Durchführung | tatsächliche Durchführung erfassen | Abweichung Soll/Ist sichtbar | grün | offen | offen |
| K29.12 | LN-Bearbeiter | Leistungsnachweise (`ln`) | LN vorbereiten | Vergangene Schicht ohne LN gemeldet | grün | offen | offen |
| K29.13 | LN-Bearbeiter | Leistungsnachweise | unterschreiben, weiterbearbeiten | Status bis « unterschrieben » | grün | offen | offen |
| K29.14 | Controlling | Rentabilität / Zuordnung / Kosten | Leistung, Kosten, Rechnung zusammenführen | Schirme erreichbar, je Auftrag | grün | offen | offen |

## Ablauf 2 · Ein kurzfristiger Ausfall

| ID | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K29.15 | Mitarbeiter | MA-App Plan | Schicht absagen | nur mit Grund | grün | offen | offen |
| K29.16 | Einsatzleiter | Bestätigungen (`unbest`) | Vorgang erhalten, Grund klären | abgelehnt = rot, Grund sichtbar | grün | offen | offen |
| K29.17 | Einsatzleiter | Wochenplan / Anträge / Abwesenheiten | Ersatz suchen, Plan anpassen | Schirme bei der EL | grün | offen | offen |
| K29.18 | Ersatz-MA → EL | MA-App / Bestätigungen | Bestätigung neu | Ersatz ist offen, nicht grün | grün | offen | offen |
| K29.19 | Einsatzleiter | Fahrgemeinschaft / Unterkunft / Fahrzeug | Ressourcen erneut betrachten | Schirme bei der EL | grün | offen | offen |
| K29.20 | Lohn | Lohn-Monat / Durchführung | abweichenden Zeitbefund einordnen | Korrektur nur mit Kategorie und Text | grün | offen | offen |
| K29.21 | Material | Materialverfolgung | gebuchte Bewegungen bleiben | Storno widerruft nur die Reservierung | grün | offen | offen |

## Ablauf 3 · Ein Auftrag erscheint defizitär

| ID | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K29.22 | Controlling | Zuordnung / Kosten | Datenqualität prüfen | Schirme erreichbar | grün | offen | offen |
| K29.23 | Controlling | Defizit | fehlende Erlöse/LN klären | Lücke ≠ Null (« nicht gemessen ») | grün | offen | offen |
| K29.24 | Controlling | Defizit / Rentabilität | Ursache untersuchen | Aufschlüsselung erreichbar | grün | offen | offen |
| K29.25 | Controlling / Führung | Projekte, Fahrgemeinschaft, Unterkunft | Optionen betrachten | Schirme erreichbar | grün | offen | offen |
| K29.26 | Führung (Chefin/GF) | GF-Cockpit | Maßnahme entscheiden | Entscheidung → Aufgabe mit Verantwortlichem | grün | offen | offen |
| K29.27 | Führung | Aufgaben (`todosall`) | Wirkung, offene Aufgaben verfolgen | eine Entscheidung, eine Aufgabe | grün | offen | offen |
| K29.28 | alle | – | Gemeinsamer Vorgang | Quelle, Verantwortlicher, Auftrag zugeordnet | grün | offen | offen |

## Hinweise an andere Kapitel
- **Farbe « offen »**: Kapitel 07 sagt « Orange für offen ». `src/modules/bestaetigung/logic.js:255` (`FARBE.offen = "rot"`) und `UnbestaetigtBoard.jsx:587` (Chip « offen » rot). Gehört zu K3-COCKPIT-07, dort gemeldet.

## Stand
