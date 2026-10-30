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
| K0304.1 | Im Mittelpunkt stehen Einsätze und Schichten: wer, wann, wo, Funktion, Auftrag (03) | Einsatzleiter | Wochenplan | Schicht ansehen | Kasten zeigt Baustelle, Tag, Zeit, Team mit Funktion und A-Nr. | GRÜN | GRÜN (Wochenplan KW44 Detail: Kasten mit Baustelle, Kunde, A-Nr., Zeit, Funktion + Person, Material, LN/RE/LO, Bestätigungszähler) | GRÜN |
| K0304.2 | Kette Planen → Bestätigen → Durchführen → Nachweisen → Abrechnen → Auswerten hängt an der Schicht (03) | Einsatzleiter, MA, LNB, Statistiker | Plan, MA-App, LN-Management, Statistik | eine Schicht durch alle sechs Stufen verfolgen | jede Stufe liest dieselbe Schicht (Baustelle + Tag) | GRÜN | GRÜN (Plan: „noch keine Rechnung zu den A-Nummern dieser Woche“; LN: „gearbeitet, aber von keinem LN gedeckt“ je Baustelle) | GRÜN |
| K0304.3 | Baustelle als Einsatzort und als wirtschaftlicher Vorgang sichtbar (03) | Statistiker | Statistik / Baustellen | Baustelle öffnen | Einsätze und Kosten/Erlöse derselben Baustelle | GRÜN | GRÜN (Statistiker /rentab: Wirtschafts-Alarme und Pilotage je Baustelle; /defizit: Erlöse in drei Stufen je Baustelle) | GRÜN |
| K0304.4 | Mitarbeiter sehen eigene Einsätze, Unterlagen, Stunden, Anträge, Nachrichten (03) | Mitarbeiter | MA-App | Fußleiste durchgehen | nur eigene Daten, alle fünf Bereiche erreichbar | — | ROT: MA-App bleibt auf /ma/heute, /ma/plan, /ma/stunden, /ma/antr je >20 s im Ladeschirm, danach lädt sie (Reiter Heute/Plan/Stunden/Chat/Material/Anträge/Profil) — bekannter Spinner, Notfall Nr. 15, Fix in `ext/train-r363.1b` @ `3dad955a1`, Staging noch r363 | ROT (bekannt, kein eigener Fix-Zweig; nach Deploy r363.1b neu spielen) |
| K0304.5 | Fachabteilungen bearbeiten Vorgänge ihres Zuständigkeitsbereichs (03) | Fuhrpark, Kraftstoff, Lohn | Startseite der Rolle | Navigation lesen | Bereich der Rolle erreichbar, fremde Fachbereiche nicht bearbeitbar | GRÜN | GRÜN (Fuhrpark: eigene Navigation FUHRPARK; Bank: darf Plan nicht schreiben) | GRÜN |
| K0304.6 | Einsatzleitung und GF erkennen offene Entscheidungen, Engpässe, Risiken (03) | Einsatzleiter, GF | Startseite / Cockpit | öffnen | offene Entscheidungen / Engpässe sichtbar | — | GRÜN (Einsatzleiter Wochenplan: „Josan denkt mit“/Kompass mit offenen Punkten; GF Zahlen-Cockpit: Kompass 363, Verantwortlich/Frist) | GRÜN |
| K0304.7 | Je nach Rolle sieht dieselbe Plattform unterschiedlich aus (03) | alle Profile | Navigation | je Rolle anmelden | Navigation je Rolle verschieden | GRÜN | GRÜN (Navigation je Rolle verschieden: 65/243/47/41/53/43/58/39 Einträge für EL/GF/Stat/LNB/Fuhrpark/PM/Verwaltung/Material) | GRÜN |
| K0304.8 | Geänderte Schicht wirkt sich auf Bestätigungen aus (03) | Einsatzleiter → MA | Plan → MA-App | Baustelle/Datum einer bestätigten Schicht ändern | Bestätigung wird neu verlangt; reine Formkorrektur nicht | GRÜN | OFFEN (braucht eigene TEST-COCKPIT-Schicht) | OFFEN |
| K0304.9 | Zugeordneter Beleg ergänzt die Baustellenakte (03) | Kraftstoff / LNB | Tankbeleg-Zuordnung → Baustellenbox | Beleg einer Schicht zuordnen | Beleg erscheint am Kasten der Baustelle | GRÜN | OFFEN | OFFEN |
| K0304.10 | Anerkannter Leistungsnachweis unterstützt die Abrechnung (03) | LNB | LN-Management | LN abschließen, Rechnung zuordnen | Abrechnung kennt den Kasten, Rechnungs-Abgleich zeigt ihn | GRÜN | OFFEN (LN-Seite lädt, Annahme → Abrechnung noch zu spielen) | OFFEN |
| K0304.11 | Wirtschaftliche Auffälligkeit kann zu Aufgabe/Entscheidung werden (03) | Statistiker | Statistik / Befund | Befund in Aufgabe umwandeln | Aufgabe mit Eigentümer, Frist, Nachweis; idempotent | GRÜN | GRÜN im offenen Monat: Statistik → Monat November 2026 → Wirtschaft → Befund „TEST-COCKPIT K0304.11 Befund 202610301…“ angelegt → „Aufgabe anlegen“ → Aufgabe verknüpft → Eigentümer Verwaltung findet sie in „Meine Aufgaben“ (Suche, sichtbar). Skript `scripts/cockpit-k0304/kette-befund.mjs` | GRÜN |
| K0304.11b | Auffälligkeit nach Monatsabschluss (03) | Statistiker | Wirtschaft, Oktober 2026 (abgeschlossen) | Befund anlegen | ? | — | Tür: „Monat 2026-10 ist abgeschlossen — kein neuer Befund (zuerst den Monat wieder öffnen)“ (`src/modules/statistik/befunde.js:108`) | FRAGE (#43 6525414831) |
| K0304.12 | Baustelle und Schicht: Ort, Zeitraum, Team, Funktionen, Ansprechpartner, Material, Bearbeitungsstand (04) | Einsatzleiter | Kasten-Detail | öffnen | alle sieben Angaben am Kasten | GRÜN (Zeit, Treffpunkt, Ansprechpartner, Team, Funktion am Einsatz) | OFFEN: am Kasten sichtbar Ort, Zeitraum, Team, Funktionen, Material, Bearbeitungsstand; Ansprechpartner noch nicht am Schirm gesehen | OFFEN |
| K0304.13 | A-Nummer und Projekt: mehrere Baustellen können zu einem Projekt gehören (04) | Projektmanager | Projekte | Projekt öffnen | Projekt schlägt Baustellen per A-Nr. vor, mehrere möglich | GRÜN | GRÜN (Projekte & Nachträge: A-Nr. ohne Projekt „übernehmen legt das Projekt an (nichts geschieht automatisch)“; Register nach Kunde/Projekt-Nr/A-Nr) | GRÜN |
| K0304.14 | Mitarbeiter: Verfügbarkeit, Unterlagen, Qualifikationen, Einsatzzuordnung, Rückmeldungen (04) | Verwaltung | Personal | MA öffnen | fünf Bereiche an der Person | — | GRÜN (Verwaltung Dokumente & Befähigungen: „wer ist nicht planbar“, „läuft ab“, „Nachweise, die vor einer geplanten Schicht ablaufen“) | GRÜN |
| K0304.15 | Beleg/Dokument hängt an Schicht, Fahrzeug, Mitarbeiter oder Kraftstoffanfrage (04) | Verwaltung, Fuhrpark, Kraftstoff | Akte des Objekts | Dokument ansehen | Dokument trägt sein fachliches Objekt | — | GRÜN (Nachweis hängt am Mitarbeiter und an der betroffenen Schicht; Fahrzeug-Akte über Fuhrpark-Navigation) | GRÜN |
| K0304.16 | Entscheidung und Verlauf: wer, wann, was, Grund (04) | GF / Master | Verlauf | Eintrag lesen | Akteur, Zeit, Aktion und Grund lesbar | GRÜN | GRÜN (GF /verlauf: wer, wann, was, vorher → nachher, „Diese Eintragung richtigstellen“; CSV mit Grund-Spalte) | GRÜN |
| K0304.17 | A-Nummer: ähnlich klingender Name reicht nicht; Zeitraum, Auftrag, Leistung müssen passen; Vorschlag braucht Prüfung (04) | LNB | Rechnungs-Abgleich | Rechnung mit ähnlichem Namen / fremdem Zeitraum | kein Treffer; echter Treffer bleibt Vorschlag bis Bestätigung | GRÜN (Dossier und Wochen-Abgleich: andere A-Nr./fremder Zeitraum = kein Treffer; Treffer = Vorschlag) | OFFEN | OFFEN |
| K0304.18 | Analyse ersetzt keine Korrektur am Ursprung (04) | Statistiker | Kosten-Zuordnung | Zuordnung entscheiden | Quelle (Kostenposition) bleibt unverändert | GRÜN | GRÜN (Statistiker /statzuord: nur die Wirkung ist einstellbar, Beträge der Quelle bleiben Text) | GRÜN |
| K0304.19 | Schicht geändert/storniert: Bestätigung, Ressourcen, Nachweisbedarf, kaufm. Folgen neu beurteilen (04) | Einsatzleiter | Plan, Storno | Schicht stornieren | Folgen werden genannt (Material, Fahrgemeinschaft, Kosten), nichts automatisch abgezogen | GRÜN | OFFEN | OFFEN |
| K0304.20 | Gebuchte Materialbewegung bleibt bei Wegfall der Reservierung (04) | Material | Material-Bilanz der Schicht | Schicht storniert | Reservierung widerrufen, Ausgabe/Verbrauch bleiben | GRÜN | OFFEN | OFFEN |

## Stand
- 14:30Z: Katalog angelegt, Bänke folgen.
- 14:40Z: Bank 19/19 grün (`npx vitest run src/__tests__/cockpit-k0304.test.js`). Schirm: 9 Rollen angemeldet (Staging r363), lesend gespielt, Fotos 1440/390 im Scratchpad (nicht im Repo, Staging zeigt Personennamen).
  Zählung: 20 Punkte · GRÜN 9 · ROT 1 (K0304.4, bekannt, Fix r363.1b) · FRAGE 1 (K0304.11) · OFFEN 9 (Bank grün, Schirm noch zu spielen).

- 15:10Z: K0304.1, .11, .18 am Schirm grün. Zählung: 21 Punkte · GRÜN 12 · ROT 1 (K0304.4, bekannt, Fix r363.1b) · FRAGE 1 (K0304.11b) · OFFEN 7 (.8, .9, .10, .12, .17, .19, .20; Bank grün).

## Nebenbefunde (anderen Kapiteln gemeldet)
- Kapitel 10: Kompass „Leistungsnachweis ohne Zuordnung“ zeigt rohe Schlüssel (`kl:02.11-08.11.26|37#…`), `src/modules/ln/postfach.js:1301` — schon bei K3-COCKPIT-10 als K10.3s in Arbeit.
