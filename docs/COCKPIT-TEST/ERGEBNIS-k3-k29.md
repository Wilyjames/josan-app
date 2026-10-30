# K3-COCKPIT-29 · Kapitel 29 « Drei Abläufe aus der Praxis » · Prüfkatalog und Ergebnis

Auftrag #20 6524717732, Korrektur 6524759856. Quelle: `docs/cockpit-test` @ `d199b2bca`, Seite 29/32.
Basis: r363 `ad11ace5f` (r363.1b auf Staging noch nicht gemeldet). Staging: `josan-app-staging…workers.dev`, Testkonten `p-rolle-<rolle>@josan-test.invalid`.
Bank: `src/__tests__/cockpit-k29/ablaeufe.test.js` (ein `it` je Punkt). Schirm: `scripts/cockpit-test/k29/spielen.mjs` (390 px und 1280 px).
Testeinträge tragen den Präfix TEST-COCKPIT. Auf Staging wird nichts gelöscht und nichts überschrieben.

Ergebnis: GRÜN (Bank grün und am Schirm grün in 390 und 1280 px), ROT, FRAGE oder offen. Ein ROT ist erst erledigt, wenn er auf Staging erneut grün gespielt wurde.

## Ablauf 1 · Ein neuer Baustelleneinsatz

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke | Bank | Schirm |
|---|---|---|---|---|---|---|---|---|---|---|
| K29.1 | Einsatzleiter | Wochenplan (`plan`) | Auftrag, Zeiten, Treffpunkt, Team festlegen | Schicht trägt Datum, Uhrzeit, Baustelle, Treffpunkt, Funktion | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.2 | Einsatzleiter | Wochenplan / Personalakte | Voraussetzungen der Personen prüfen | Fehlender Nachweis ist nicht « gedeckt » | GRÜN | Bank grün; **am Schirm schreibend gespielt** (EL, KW 49, Kasten TEST-COCKPIT K29, HELFER): die App lehnt eine Person ohne Pflichtunterlagen ab (« kann nicht eingeplant werden — … (fehlt) ») und speichert sie nicht |  |  | grün | grün (schreibend gespielt) |
| K29.3 | Material | Material (`material`, `matverfolgung`) | Material vorbereiten | Material-Rolle und EL haben den Schirm | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.4 | Fuhrpark | Fahrzeuge / Zuordnung (`fzzuord`) | Fahrzeug vorbereiten | Fuhrpark und EL haben die Zuordnung | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.5 | Fahrgemeinschaft | Fahrgemeinschaft | Fahrt vorbereiten | Schirm erreichbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.6 | Unterkunft | Unterkunft | Unterkunft vorbereiten | Schirm erreichbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.7 | Mitarbeiter → EL | MA-App Plan → Bestätigungen (`unbest`) | Planstand bestätigen | bestätigt = grün, an den Planstand gebunden; EL sieht den Stand | offen | Bank grün; Schirm lesend grün (390/1280). Schreibende Kette (MA bestätigt / Treffpunkt geändert / Absage / Ersatz) wartet auf ein einplanbares MA-Testkonto: FRAGE an den Deploy #43 6526492196 |  |  | grün | lesend grün; schreibend offen (Testkonto) |
| K29.8 | Mitarbeiter | MA-App Plan | nach relevanter Änderung erneut bestätigen | alte Bestätigung → « geändert » | offen | Bank grün; Schirm lesend grün (390/1280). Schreibende Kette (MA bestätigt / Treffpunkt geändert / Absage / Ersatz) wartet auf ein einplanbares MA-Testkonto: FRAGE an den Deploy #43 6526492196 |  |  | grün | lesend grün; schreibend offen (Testkonto) |
| K29.9 | Mitarbeiter | MA-App Plan / Profil | Unterlagen lesen | MA sieht Einsatz und Unterlagen | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.10 | Mitarbeiter / Sakra | MA-App Heute / Durchführung | Anwesenheit erfassen | Befund hat eine Quelle; Plan ohne Bestätigungsschritt ist kein Ist | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.11 | Teamleiter / EL | Durchführung | tatsächliche Durchführung erfassen | Abweichung Soll/Ist sichtbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.12 | LN-Bearbeiter | Leistungsnachweise (`ln`) | LN vorbereiten | Vergangene Schicht ohne LN gemeldet | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.13 | LN-Bearbeiter | Leistungsnachweise | unterschreiben, weiterbearbeiten | Status bis « unterschrieben » | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.14 | Controlling | Rentabilität / Zuordnung / Kosten | Leistung, Kosten, Rechnung zusammenführen | Schirme erreichbar, je Auftrag | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |

| K29.29 | Mitarbeiter | MA-App Kaltstart | anmelden, App öffnen | MA-App mit Reitern; ein Lesefehler ist kein « keine Akte » | ROT | Staging 14:36Z/14:50Z: « Kein Mitarbeiter-Datensatz » nach 57014 auf `app_state_eigen_lesen app:stammdaten`; `src/lib/storage.js:469`, `src/lib/lohnsaetze.js:221`, `src/legacy/App.jsx:1527`, `src/lib/profil-laden.js:188`; Bank `ma-start-lesefehler.test.js` rot; BELEGT von K4 freigegeben (#43 6525700711), Fix gebaut, Bank auf dem Fix 8/8 grün; Schirm-Nachspiel nach Staging-Deploy | `fix/cockpit-k29-ma-lesefehler` @ `d8e7fb49b` (RENDU #36 6525983500, Delta 6527552700; GRÜN K3-PRÜFER-D, K1-PRÜFER-A; im Train `ext/train-r363.2k`) · Nacharbeit `fix/cockpit-k29-ma-lesefehler-2` @ `b9d94386a` (RENDU 6527693441, Ziel r363.3) |  | rot auf r363 · grün auf dem Fix (8/8) | ROT (Staging 14:36Z/14:50Z); Nachspiel 10× nach Deploy |

## Ablauf 2 · Ein kurzfristiger Ausfall

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke | Bank | Schirm |
|---|---|---|---|---|---|---|---|---|---|---|
| K29.15 | Mitarbeiter | MA-App Plan | Schicht absagen | nur mit Grund | offen | Bank grün; Schirm lesend grün (390/1280). Schreibende Kette (MA bestätigt / Treffpunkt geändert / Absage / Ersatz) wartet auf ein einplanbares MA-Testkonto: FRAGE an den Deploy #43 6526492196 |  |  | grün | lesend grün; schreibend offen (Testkonto) |
| K29.16 | Einsatzleiter | Bestätigungen (`unbest`) | Vorgang erhalten, Grund klären | abgelehnt = rot, Grund sichtbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.17 | Einsatzleiter | Wochenplan / Anträge / Abwesenheiten | Ersatz suchen, Plan anpassen | Schirme bei der EL | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.18 | Ersatz-MA → EL | MA-App / Bestätigungen | Bestätigung neu | Ersatz ist offen, nicht grün | offen | Bank grün; Schirm lesend grün (390/1280). Schreibende Kette (MA bestätigt / Treffpunkt geändert / Absage / Ersatz) wartet auf ein einplanbares MA-Testkonto: FRAGE an den Deploy #43 6526492196 |  |  | grün | lesend grün; schreibend offen (Testkonto) |
| K29.19 | Einsatzleiter | Fahrgemeinschaft / Unterkunft / Fahrzeug | Ressourcen erneut betrachten | Schirme bei der EL | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.20 | Lohn | Lohn-Monat / Durchführung | abweichenden Zeitbefund einordnen | Korrektur nur mit Kategorie und Text | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.21 | Material | Materialverfolgung | gebuchte Bewegungen bleiben | Storno widerruft nur die Reservierung | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |

## Ablauf 3 · Ein Auftrag erscheint defizitär

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke | Bank | Schirm |
|---|---|---|---|---|---|---|---|---|---|---|
| K29.22 | Controlling | Zuordnung / Kosten | Datenqualität prüfen | Schirme erreichbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.23 | Controlling | Defizit | fehlende Erlöse/LN klären | Lücke ≠ Null (« nicht gemessen ») | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.24 | Controlling | Defizit / Rentabilität | Ursache untersuchen | Aufschlüsselung erreichbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.25 | Controlling / Führung | Projekte, Fahrgemeinschaft, Unterkunft | Optionen betrachten | Schirme erreichbar | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.26 | Führung (Chefin/GF) | GF-Cockpit | Maßnahme entscheiden | Entscheidung → Aufgabe mit Verantwortlichem | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.27 | Führung | Aufgaben (`todosall`) | Wirkung, offene Aufgaben verfolgen | eine Entscheidung, eine Aufgabe | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |
| K29.28 | alle | – | Gemeinsamer Vorgang | Quelle, Verantwortlicher, Auftrag zugeordnet | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | grün | grün (390/1280) |

## Fragen an den Inhaber

_(aucune pour le chapitre 29 : la demande de compte de test va au Deploy, #43 6526492196)_

## Hinweise an andere Kapitel
- **Farbe « offen »**: Kapitel 07 sagt « Orange für offen ». `src/modules/bestaetigung/logic.js:255` (`FARBE.offen = "rot"`) und `UnbestaetigtBoard.jsx:587` (Chip « offen » rot). Gehört zu K3-COCKPIT-07, dort gemeldet.

## Stand
- 15:10Z: Bank 28/28 + K29.29 (rot auf r363). Schirm 62/62 grün (alle Schritte, beide Breiten). K29.29 ROT bis zum Nachspiel auf Staging. Schreibende Ketten (K29.8, K29.21 mit TEST-COCKPIT-Schicht) folgen; K3-COCKPIT-03-04 übernimmt sie für K0304.8/.19/.20.
- 15:40Z: K29.2 schreibend am Schirm grün. K29.7/.8/.15/.18 zurück auf offen: Das Testkonto `p-rolle-mitarbeiter` ist mangels Pflichtunterlagen nicht einplanbar (richtiges Verhalten). FRAGE an den Deploy. K29.29 hat K3-GRÜN (PRÜFER-D), Weg (a) mit Basis `5c04500b7`.
- 15:35Z: Spalten Bank/Schirm ergänzt (GRÜN nur mit beiden). 500 auf `kv_tabellen_lesen`/`app_state_eigen_lesen`: beide werfen bis in den catch von `sGet` (`kvTabellenLesen.js:116`, `kvEigen.js:60`) → `leseFehlerMelden` → K29.29-Fix greift.
