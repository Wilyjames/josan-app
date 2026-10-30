# Cockpit-Test · Kapitel 03–04 · Ergebnis (K3-COCKPIT-03-04)

Auftrag: #20 6524717732, Korrektur 6524759856 (03/04 an K3).
Quelle: `docs/cockpit-test` @ `d199b2bca`, `beschreibung.txt` Z. 102–195 (Seiten 03 und 04).
Testzweig: `test/cockpit-k3-k0304`, Basis r363 `ad11ace5f`.
Bank: `src/__tests__/cockpit-k0304.test.js` (vitest, ein `describe` je Punkt).
Schirm: `scripts/cockpit-k0304/schirm.mjs` (Playwright gegen Staging; Fotos 390 px und 1440 px, nicht im Repo).

Legende: GRÜN · ROT (Befund Datei:Zeile) · FRAGE · OFFEN (noch nicht gespielt).

## Prüfkatalog

| Nr. | Aussage (Seite) | Rolle / Profil | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|---|
| K0304.1 | Im Mittelpunkt stehen Einsätze und Schichten: wer, wann, wo, Funktion, Auftrag (03) | Einsatzleiter | Wochenplan | Schicht ansehen | Kasten zeigt Baustelle, Tag, Zeit, Team mit Funktion und A-Nr. | OFFEN | OFFEN | OFFEN |
| K0304.2 | Kette Planen → Bestätigen → Durchführen → Nachweisen → Abrechnen → Auswerten hängt an der Schicht (03) | Einsatzleiter, MA, LNB, Statistiker | Plan, MA-App, LN-Management, Statistik | eine Schicht durch alle sechs Stufen verfolgen | jede Stufe liest dieselbe Schicht (Baustelle + Tag) | OFFEN | OFFEN | OFFEN |
| K0304.3 | Baustelle als Einsatzort und als wirtschaftlicher Vorgang sichtbar (03) | Statistiker | Statistik / Baustellen | Baustelle öffnen | Einsätze und Kosten/Erlöse derselben Baustelle | OFFEN | OFFEN | OFFEN |
| K0304.4 | Mitarbeiter sehen eigene Einsätze, Unterlagen, Stunden, Anträge, Nachrichten (03) | Mitarbeiter | MA-App | Fußleiste durchgehen | nur eigene Daten, alle fünf Bereiche erreichbar | OFFEN | OFFEN | OFFEN |
| K0304.5 | Fachabteilungen bearbeiten Vorgänge ihres Zuständigkeitsbereichs (03) | Fuhrpark, Kraftstoff, Lohn | Startseite der Rolle | Navigation lesen | Bereich der Rolle erreichbar, fremde Fachbereiche nicht bearbeitbar | OFFEN | OFFEN | OFFEN |
| K0304.6 | Einsatzleitung und GF erkennen offene Entscheidungen, Engpässe, Risiken (03) | Einsatzleiter, GF | Startseite / Cockpit | öffnen | offene Entscheidungen / Engpässe sichtbar | OFFEN | OFFEN | OFFEN |
| K0304.7 | Je nach Rolle sieht dieselbe Plattform unterschiedlich aus (03) | alle Profile | Navigation | je Rolle anmelden | Navigation je Rolle verschieden | OFFEN | OFFEN | OFFEN |
| K0304.8 | Geänderte Schicht wirkt sich auf Bestätigungen aus (03) | Einsatzleiter → MA | Plan → MA-App | Baustelle/Datum einer bestätigten Schicht ändern | Bestätigung wird neu verlangt; reine Formkorrektur nicht | OFFEN | OFFEN | OFFEN |
| K0304.9 | Zugeordneter Beleg ergänzt die Baustellenakte (03) | Kraftstoff / LNB | Tankbeleg-Zuordnung → Baustellenbox | Beleg einer Schicht zuordnen | Beleg erscheint am Kasten der Baustelle | OFFEN | OFFEN | OFFEN |
| K0304.10 | Anerkannter Leistungsnachweis unterstützt die Abrechnung (03) | LNB | LN-Management | LN abschließen, Rechnung zuordnen | Abrechnung kennt den Kasten, Rechnungs-Abgleich zeigt ihn | OFFEN | OFFEN | OFFEN |
| K0304.11 | Wirtschaftliche Auffälligkeit kann zu Aufgabe/Entscheidung werden (03) | Statistiker | Statistik / Befund | Befund in Aufgabe umwandeln | Aufgabe mit Eigentümer, Frist, Nachweis; idempotent | OFFEN | OFFEN | OFFEN |
| K0304.12 | Baustelle und Schicht: Ort, Zeitraum, Team, Funktionen, Ansprechpartner, Material, Bearbeitungsstand (04) | Einsatzleiter | Kasten-Detail | öffnen | alle sieben Angaben am Kasten | OFFEN | OFFEN | OFFEN |
| K0304.13 | A-Nummer und Projekt: mehrere Baustellen können zu einem Projekt gehören (04) | Projektmanager | Projekte | Projekt öffnen | Projekt schlägt Baustellen per A-Nr. vor, mehrere möglich | OFFEN | OFFEN | OFFEN |
| K0304.14 | Mitarbeiter: Verfügbarkeit, Unterlagen, Qualifikationen, Einsatzzuordnung, Rückmeldungen (04) | Verwaltung | Personal | MA öffnen | fünf Bereiche an der Person | OFFEN | OFFEN | OFFEN |
| K0304.15 | Beleg/Dokument hängt an Schicht, Fahrzeug, Mitarbeiter oder Kraftstoffanfrage (04) | Verwaltung, Fuhrpark, Kraftstoff | Akte des Objekts | Dokument ansehen | Dokument trägt sein fachliches Objekt | OFFEN | OFFEN | OFFEN |
| K0304.16 | Entscheidung und Verlauf: wer, wann, was, Grund (04) | GF / Master | Verlauf | Eintrag lesen | Akteur, Zeit, Aktion und Grund lesbar | OFFEN | OFFEN | OFFEN |
| K0304.17 | A-Nummer: ähnlich klingender Name reicht nicht; Zeitraum, Auftrag, Leistung müssen passen; Vorschlag braucht Prüfung (04) | LNB | Rechnungs-Abgleich | Rechnung mit ähnlichem Namen / fremdem Zeitraum | kein Treffer; echter Treffer bleibt Vorschlag bis Bestätigung | OFFEN | OFFEN | OFFEN |
| K0304.18 | Analyse ersetzt keine Korrektur am Ursprung (04) | Statistiker | Kosten-Zuordnung | Zuordnung entscheiden | Quelle (Kostenposition) bleibt unverändert | OFFEN | OFFEN | OFFEN |
| K0304.19 | Schicht geändert/storniert: Bestätigung, Ressourcen, Nachweisbedarf, kaufm. Folgen neu beurteilen (04) | Einsatzleiter | Plan, Storno | Schicht stornieren | Folgen werden genannt (Material, Fahrgemeinschaft, Kosten), nichts automatisch abgezogen | OFFEN | OFFEN | OFFEN |
| K0304.20 | Gebuchte Materialbewegung bleibt bei Wegfall der Reservierung (04) | Material | Material-Bilanz der Schicht | Schicht storniert | Reservierung widerrufen, Ausgabe/Verbrauch bleiben | OFFEN | OFFEN | OFFEN |

## Stand
- 14:30Z: Katalog angelegt, Bänke folgen.
