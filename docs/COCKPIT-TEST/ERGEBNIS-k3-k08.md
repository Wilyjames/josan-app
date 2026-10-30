# Cockpit-Test · Kapitel 08 „Anwesenheit, Ist-Zeiten und Durchführung“ · K3-COCKPIT-08

Auftrag #20 6524717732. Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Seite 08/32.
Basis `ad11ace5f` (r363). Bank: `src/modules/zeitbefund/__tests__/cockpit-k08-anwesenheit-ist-zeiten.test.js`.
Schirm: Staging, Playwright, 1440 px und 390 px, Testkonten `p-rolle-einsatzleiter`, `p-vt2609-m01`
(Fotos bleiben außerhalb des Repos, weil die Staging-Daten Personennamen zeigen).

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|
| K08.1 | alle | Zeitbefund (Logik) | Befund anlegen | Plan, Zusage, Präsenz, Ist und Durchführung sind getrennte Felder | GRÜN | Bank |  |  |
| K08.2 | alle | Zeitbefund (Logik) | Identität bilden | je Person + Schicht, ohne Schicht je Person + Tag | GRÜN | Bank |  |  |
| K08.3 | Einsatzleitung | Zeiterfassung | Ist setzen | Wert trägt Herkunft (wer, wann, Kanal), ohne Kanal kein Befund | GRÜN | Bank |  |  |
| K08.4 | Einsatzleitung | Durchführung › Zeiterfassung | „Planzeiten übernehmen“ | erst nach ausdrücklicher Bestätigung (Quelle „nach Plan“), Abbrechen schreibt nichts | GRÜN | Bank + Schirm 1440: Dialog „… ist eine Entscheidung — die Quelle heißt ‚nach Plan‘“, Abbrechen ohne Schreiben |  |  |
| K08.5 | Einsatzleitung | Zeiterfassung | Schicht ohne Meldung ansehen | Präsenz „noch offen“, vergangene Schicht ohne Befund wird nicht bezahlt | GRÜN | Bank + Schirm: 13 Zeilen „NOCH OFFEN“ |  |  |
| K08.6 | Mitarbeiter | Mein Plan (vergangene Schicht) | „Zeiten erfassen“ | MA meldet eigene abweichende Zeit, nie auf geprüfter Zelle, prüft nicht | GRÜN | Bank + Schirm 390: Knopf „Zeiten erfassen“ |  |  |
| K08.7 | Mitarbeiter (Sakra) | Zeiterfassung, Sicht sakra | Team melden | nur eigenes Team, nur heute | GRÜN | Bank (Testkonto ohne Sakra-Einsatz heute) |  |  |
| K08.8 | Mitarbeiter (Sakra) | Zeiterfassung, Sicht sakra | melden mit Grund | Sakra qualifiziert nicht; Kanal „sakra“ | GRÜN | Bank |  |  |
| K08.9 | Einsatzleitung | Zeiterfassung | abwesend qualifizieren | Grund Pflicht, Kanal „einsatzleiter“ | GRÜN | Bank |  |  |
| K08.10 | Sakra → Einsatzleitung | Glocke | abwesend melden | Einsatzleitung bekommt „bitte qualifizieren“ | GRÜN | Bank |  |  |
| K08.11 | Einsatzleitung | Zeiterfassung | „Freigeben“ | nur Lohn, LNB, GF, Admin; grauer Knopf nennt den Grund | GRÜN | Bank + Schirm: grau, Titel „Nur die Lohnbuchhaltung, das LN-Management, die Geschäftsführung und der Administrator geben eine Ist-Zeit frei.“ |  |  |
| K08.12 | Mitarbeiter | Mein Plan | Schicht bestätigen | Zusage gilt dem Planstand; neuer Ort → neu bestätigen; neue Uhrzeit wird angezeigt (Inhaber 22.10.) | GRÜN | Bank + Schirm: Pastille „NICHT BESTÄTIGT“ |  |  |
| K08.13 | Mitarbeiter | Anträge › Check-in | „Ich bin vor Ort“ | Meldung mit Zeitpunkt jetzt, einmal je Schicht, im Verlauf | GRÜN | Bank + Schirm: Bereich „CHECK-IN — ICH BIN VOR ORT“ (Testkonto heute ohne Schicht) |  |  |
| K08.14 | Einsatzleitung | Zeiterfassung | Ist erfassen | Ist liegt neben dem Plan | GRÜN | Bank + Schirm: Felder Ist von/bis offen |  |  |
| K08.15 | Lohn / Einsatzleitung | Zeiterfassung | Ist ändern nach Freigabe | geänderte Zeit verliert die Freigabe | GRÜN | Bank |  |  |
| K08.16 | Lohn / Mitarbeiter | Zeiterfassung, Mein Plan | Abweichung ansehen | Soll/Ist-Abweichung sichtbar | GRÜN | Bank + Schirm 390: „DIFFERENZ ±0:00“ |  |  |
| K08.17 | Lohn | Lohn | Lohn rechnen | nur freigegebene Ist-Zeit zählt, sonst benannt | GRÜN | Bank |  |  |
| K08.18 | Einsatzleitung | Zeiterfassung | Monat schließen | fehlende Angaben sind weder 0 h noch erledigt; Abschluss nennt Namen | GRÜN | Bank |  |  |
| K08.18b | Mitarbeiter | Mein Plan (vergangene Schicht ohne Ist) | Karte lesen | ohne erfasste Ist-Zeit steht nicht „wie geplant“ | ROT | `src/legacy/App.jsx:21095` „🕒 Ist: wie geplant“ ohne Eintrag in state:ist (Schirm 390, KW 42/43) | `fix/cockpit-k08-ma-ist-offen` (Basis W1I `c343dc761`) | – |
| K08.19 | Einsatzleitung | Zeiterfassung | korrigieren | Kategorie + Text Pflicht, alt→neu im Verlauf | GRÜN | Bank |  |  |
| K08.20 | Mitarbeiter | Mein Plan › Notfall | Check-in / Standort | Check-in speichert keinen Standort; „Meinen Standort senden“ ist eigener Vorgang | GRÜN | Bank + Schirm: Notfall-Block getrennt |  |  |

## Befund K08.18b (ROT)

`src/legacy/App.jsx:21095`: Die Mitarbeiter-Karte einer vergangenen Schicht schreibt „🕒 Ist: wie geplant“,
sobald `state:ist` für diese Schicht **keinen** Eintrag hat. Kapitel 08: „Fehlende Angaben dürfen nicht
stillschweigend als null Stunden oder als vollständig erledigte Schicht interpretiert werden.“ Die Hausregel
(`durchfuehrung/differenz.js:304`, n°193) sagt dasselbe: „on ne déclare pas « wie geplant » ce dont personne
n'a rien dit“. Auf Staging gesehen bei `p-vt2609-m01`, auch auf einer Schicht mit Pastille „NICHT BESTÄTIGT“.

## Hinweise (kein Punkt des Kapitels)

- Der Dialog „Planzeiten als Ist übernehmen“ trägt das Symbol 🗑, obwohl er nichts löscht.
