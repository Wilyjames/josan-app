# K3-COCKPIT-18 · Kapitel 18 — Lohnvorbereitung und Monatsabschluss (mit AZK)

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Zeilen 852–895 (Kontext: Kapitel 03/04).
Basis: Prod r363 `ad11ace5f`. Bank: `src/__tests__/cockpit/k3-k18-lohn.test.js` (vitest).
Schirm: Staging, Profil `lohn` (Lohnbuchhaltung) und `einsatzleiter` (Gegenprobe), 390 px und 1440 px.

Spalten: **Bank** = vitest-Ergebnis auf `ad11ace5f`; **Schirm** = am Staging gespielt; **Ergebnis** = GRÜN / ROT (Datei:Zeile) / FRAGE.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K18.1 | lohn | Lohn › Monat | Schicht 07:00–15:30, Funktion 100, Satz 20 € | 8 h nach Pause, Grundlohn 160 € | grün | offen | offen |
| K18.2 | lohn | Lohn › Konditionen | personenbezogener Zusatz 1,50 € auf Funktion 100 | Satz 21,50 €, Brutto 172 € | grün | offen | offen |
| K18.3 | lohn | Lohn › Monat | Schichten unterschiedlicher Länge | Pausenregel der Firma (5 h→30, 9 h→45, 10 h→60 min) abgezogen | grün | offen | offen |
| K18.4 | lohn | Lohn › Nachweis | Mitarbeiter mit Vertrag Vollzeit 168 h | AZK-Soll 168 h, Ist aus Einsätzen | grün | offen | offen |
| K18.5 | lohn | Lohn › Monat | Nachtschicht 22:00–06:00 | Nachtzuschlag 25 %, Lohnart 8100 | grün | offen | offen |
| K18.6 | lohn | Lohn › Monat | Sonntagsschicht | Sonntagszuschlag 50 %, Lohnart 8101 | grün | offen | offen |
| K18.7 | lohn | Lohn › Monat | Schicht am 03.10. | Feiertagszuschlag 125 %, Lohnart 8102 | grün | offen | offen |
| K18.8 | lohn | Lohn › Monat | eine Schicht storniert | zählt nicht, kein Lohn | grün | offen | offen |
| K18.9 | lohn | Lohn › Monat | Ist-Zeit weicht vom Plan ab | geprüfte Ist-Minuten gelten | grün | offen | offen |
| K18.10 | lohn | Lohn › Klärung | Klärungsfall anlegen, dann freigeben | Freigabe gesperrt „wartet auf Klärung“, Schicht unverändert | grün | offen | offen |
| K18.11 | lohn | Lohn › Büro | Bürozeit erfassen | eigener Kontext, Lohnart 1010, nicht im Baustellen-Monat | grün | offen | offen |
| K18.12 | lohn | Lohn › Abzüge | Vorschuss 50 € + Kraftstoff-Aufrechnung 10 € | Brutto bleibt, Auszahlung −60 €, Positionen benannt | grün | offen | offen |
| K18.13 | lohn | Lohn › Monat › Detail | Mitarbeiter aufklappen | jede Schicht sichtbar, Lohnarten = Brutto | grün | offen | offen |
| K18.14 | lohn | Lohn › Prüfassistent | Schicht ohne Satz | Freigabe gesperrt, Grund genannt | grün | offen | offen |
| K18.15 | lohn | Lohn › Abschluss | Monat schließen | Schnappschuss gespeichert, Monat „geschlossen“ | grün | offen (nicht geklickt: Staging-Zustand) | offen |
| K18.16 | lohn | Lohn › Monat (geschlossen) | Freigabe / AZK-Korrektur versuchen | abgewiesen „Monat geschlossen“ | grün | offen | offen |
| K18.17 | lohn | Lohn › Export DATEV | Änderung nach Abschluss | Abweichung zum Schnappschuss im Export | grün | offen | offen |
| K18.18 | lohn | Lohn › Abschluss | wieder öffnen | nur mit Grund, Eintrag im Verlauf | grün | offen | offen |
| K18.19 | einsatzleiter | Lohn | Freigabe / Abschluss | nicht erlaubt, Text nennt Berechtigte | grün | offen | offen |
| K18.20 | lohn | Lohn › Export | DATEV-Lohnübersicht | CSV: Personalnr., Name, Monat, Lohnart, Stunden, Betrag | grün | offen | offen |
| K18.21 | chefin/lohn | Statistik › DATEV | Buchungsstapel | eigener EXTF-Export, getrennt vom Lohn | grün | offen | offen |
| K18.22 | alle | Lohn | Texte lesen | keine Zusage einer LODAS-Direktanbindung | grün | offen | offen |
| K18.23 | lohn | Lohn › Nachweis › AZK | Monat mit Vormonat 10 h | Vormonat + Aufbau − Abbau = NEU | grün | offen | offen |
| K18.24 | lohn | Lohn › AZK-Korrektur | Korrektur ohne / mit Grund, Rücknahme | Grund Pflicht, Rücknahme markiert, Historie bleibt | grün | offen | offen |
| K18.25 | lohn | Lohn | Brutto lesen | intern berechnete Bruttogrundlage ≠ abschließende Entgeltabrechnung: muss die App das am Schirm sagen? | — | — | FRAGE |

## Stand
- Bank: 24/24 grün auf `ad11ace5f`.
- Schirm: folgt.
