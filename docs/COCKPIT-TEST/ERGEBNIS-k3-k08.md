# Cockpit-Test · Kapitel 08 „Anwesenheit, Ist-Zeiten und Durchführung“ · K3-COCKPIT-08

Auftrag #20 6524717732. Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Seite 08/32.
Basis `ad11ace5f` (r363). Bank: `src/modules/zeitbefund/__tests__/cockpit-k08-anwesenheit-ist-zeiten.test.js`.
Schirm: Staging, Playwright, 1440 px und 390 px, Testkonten `p-rolle-einsatzleiter`, `p-vt2609-m01`
(Fotos bleiben außerhalb des Repos, weil die Staging-Daten Personennamen zeigen).

| Punkt | Rolle · Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|
| K08.1 | alle · Zeitbefund | Befund anlegen | Plan, Zusage, Präsenz, Ist und Durchführung sind getrennte Felder | grün | – | GRÜN |
| K08.2 | alle · Zeitbefund | Identität bilden | je Person + Schicht, ohne Schicht je Person + Tag | grün | – | GRÜN |
| K08.3 | EL · Zeiterfassung | Ist setzen | Wert trägt Herkunft (wer, wann, Kanal), ohne Kanal kein Befund | grün | – | GRÜN |
| K08.4 | EL · Durchführung › Zeiterfassung | „Planzeiten übernehmen“ | erst nach ausdrücklicher Bestätigung (Quelle „nach Plan“), Abbrechen schreibt nichts | grün | Dialog „Planzeiten als Ist übernehmen ist eine Entscheidung …“, Abbrechen → kein Schreiben | GRÜN |
| K08.5 | EL · Zeiterfassung | Schicht ohne Meldung ansehen | Präsenz „noch offen“, vergangene Schicht ohne Befund wird nicht bezahlt | grün | 13 Zeilen „NOCH OFFEN“ | GRÜN |
| K08.6 | MA · Mein Plan | „Zeiten erfassen“ | MA meldet eigene abweichende Zeit, nie auf geprüfter Zelle, prüft nicht | grün | Knopf „Zeiten erfassen“ auf vergangenen Schichten | GRÜN |
| K08.7 | MA-Sakra · Zeiterfassung (Sicht sakra) | melden | nur eigenes Team, nur heute | grün | (kein Sakra-Einsatz heute im Testkonto) | GRÜN (Bank) |
| K08.8 | MA-Sakra | melden mit Grund | Sakra qualifiziert nicht; Kanal „sakra“ | grün | – | GRÜN |
| K08.9 | EL · Zeiterfassung | abwesend qualifizieren | Grund Pflicht, Kanal „einsatzleiter“ | grün | – | GRÜN |
| K08.10 | Sakra → EL | abwesend melden | Einsatzleitung bekommt „bitte qualifizieren“ | grün | – | GRÜN |
| K08.11 | EL · Zeiterfassung | „Freigeben“ | nur Lohn, LNB, GF, Admin; EL sieht grauen Knopf mit Grund | grün | grau, Titel „Nur die Lohnbuchhaltung, das LN-Management, die Geschäftsführung und der Administrator geben eine Ist-Zeit frei.“ | GRÜN |
| K08.12 | MA · Mein Plan | Schicht bestätigen | Zusage gilt dem Planstand; neuer Ort → neu bestätigen; neue Uhrzeit wird angezeigt (Inhaber 22.10.) | grün | Pastille „NICHT BESTÄTIGT“ sichtbar | GRÜN |
| K08.13 | MA · Anträge › Check-in | „Ich bin vor Ort“ | Meldung mit Zeitpunkt jetzt, einmal je Schicht, im Verlauf | grün | Bereich „CHECK-IN — ICH BIN VOR ORT“; Testkonto hat heute keine Schicht („Diese Woche keine eingeplanten Schichten.“) | GRÜN (Bank) |
| K08.14 | EL · Zeiterfassung | Ist erfassen | Ist liegt neben dem Plan | grün | Felder Ist von/bis offen | GRÜN |
| K08.15 | Lohn/EL | Ist ändern nach Freigabe | geänderte Zeit verliert Freigabe | grün | – | GRÜN |
| K08.16 | Lohn · Zeiterfassung | Abrechnung ≠ Vorschlag | Abweichung sichtbar | grün | MA-Karte „DIFFERENZ ±0:00“ | GRÜN |
| K08.17 | Lohn | Lohn rechnen | nur freigegebene Ist-Zeit zählt, sonst benannt | grün | – | GRÜN |
| K08.18 | EL · Zeiterfassung | Monat schließen | fehlende Angaben sind weder 0 h noch erledigt; Abschluss nennt Namen | grün | – | GRÜN |
| K08.18b | MA · Mein Plan (vergangene Schicht ohne Ist) | Karte lesen | ohne erfasste Ist-Zeit steht nicht „wie geplant“ | – | **„🕒 Ist: wie geplant“** auf Schichten ohne jede Ist-Erfassung (KW 42/43, 390 px) | **ROT** `src/legacy/App.jsx:21095` |
| K08.19 | EL · Zeiterfassung | korrigieren | Kategorie + Text Pflicht, alt→neu im Verlauf | grün | – | GRÜN |
| K08.20 | MA · Mein Plan | Check-in / Notfall | Check-in speichert keinen Standort; „Meinen Standort senden“ ist eigener Vorgang | grün | Notfall-Block „📍 Meinen Standort senden“ getrennt | GRÜN |

## Befund K08.18b (ROT)

`src/legacy/App.jsx:21095`: Die Mitarbeiter-Karte einer vergangenen Schicht schreibt „🕒 Ist: wie geplant“,
sobald `state:ist` für diese Schicht **keinen** Eintrag hat. Kapitel 08: „Fehlende Angaben dürfen nicht
stillschweigend als null Stunden oder als vollständig erledigte Schicht interpretiert werden.“ Die Hausregel
(`durchfuehrung/differenz.js:304`, n°193) sagt dasselbe: „on ne déclare pas « wie geplant » ce dont personne
n'a rien dit“. Auf Staging gesehen bei `p-vt2609-m01`, auch auf einer Schicht mit Pastille „NICHT BESTÄTIGT“.

## Hinweise (kein Punkt des Kapitels)

- Der Dialog „Planzeiten als Ist übernehmen“ trägt das Symbol 🗑, obwohl er nichts löscht.
