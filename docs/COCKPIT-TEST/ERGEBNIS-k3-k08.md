# Cockpit-Test · Kapitel 08 „Anwesenheit, Ist-Zeiten und Durchführung“ · K3-COCKPIT-08

Auftrag #20 6524717732. Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Seite 08/32.
Basis `ad11ace5f` (r363). Bank: `src/modules/zeitbefund/__tests__/cockpit-k08-anwesenheit-ist-zeiten.test.js`.
Schirm: Staging, Playwright, 1440 px und 390 px, Testkonten `p-rolle-einsatzleiter`, `p-vt2609-m01`
(Fotos bleiben außerhalb des Repos, weil die Staging-Daten Personennamen zeigen).

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|---|---|
| K08.1 | alle | Durchführung › Zeiterfassung | Befund ansehen | Plan, Zusage, Präsenz, Ist und Durchführung getrennt | GRÜN | GRÜN | GRÜN | Spalten PLAN · IST (SAKRA/TEAM) · IST · ABWEICHUNG · PRÄSENZ · DURCHFÜHRUNG getrennt (1440 und 390) |  |  |
| K08.2 | alle | Durchführung › Zeiterfassung | Zeilen ansehen | je Person + Schicht eine Zeile, ohne Schicht je Person + Tag | GRÜN | GRÜN | GRÜN | eine Zeile je Person und Schicht, nach Kasten gruppiert (KW 44: 13 Zeilen) |  |  |
| K08.3 | Einsatzleitung | Zeiterfassung, Zelle › Enter | Herkunft lesen | Wert trägt Herkunft (wer, wann, Kanal) | GRÜN | offen | offen (Schirm) | Detail öffnet und sagt bei leerem Wert „Dieser Wert trägt keine Herkunft.“; ein gesetzter Wert mit Herkunft ist auf Staging nicht vorhanden (keine Zeile mit Ist, keine TEST-COCKPIT-Person); wartet auf die TEST-COCKPIT-Baustelle des Deploy (#43 6525970903) |  |  |
| K08.4 | Einsatzleitung | Durchführung › Zeiterfassung | „Planzeiten übernehmen“ | erst nach ausdrücklicher Bestätigung (Quelle „nach Plan“); Abbrechen schreibt nichts | GRÜN | GRÜN | GRÜN | Dialog „Planzeiten als Ist übernehmen ist eine Entscheidung — die Quelle heißt ‚nach Plan‘. Betroffen: 5“; Abbrechen, 0 Schreibanfragen |  |  |
| K08.5 | Einsatzleitung | Zeiterfassung | Schicht ohne Meldung ansehen | Präsenz „noch offen“; vergangene Schicht ohne Befund wird nicht bezahlt | GRÜN | GRÜN | GRÜN | 13 Zeilen „NOCH OFFEN“ |  |  |
| K08.6 | Mitarbeiter | Mein Plan, vergangene Schicht | „Zeiten erfassen“ | MA meldet eigene abweichende Zeit; nie auf geprüfter Zelle | GRÜN | GRÜN | GRÜN | 390: „Zeiten erfassen“ öffnet von/bis (vorbelegt mit Plan) und „speichern“; nicht gespeichert |  |  |
| K08.7 | Mitarbeiter (Sakra) | Mein Plan › Zeiterfassung (Sicht sakra) | Team melden | nur eigenes Team, nur heute | GRÜN | offen | offen (Datum, frühestens Mo 02.11.) | nicht spielbar: Testkonten ohne Sakra-Einsatz heute; heute (30.10.) liegt im abgeschlossenen Oktober |  |  |
| K08.8 | Mitarbeiter (Sakra) | dito | melden | Sakra qualifiziert nicht; Kanal „sakra“ | GRÜN | offen | offen (Datum, frühestens Mo 02.11.) | wie K08.7 |  |  |
| K08.9 | Einsatzleitung | Zeiterfassung, Präsenz | „abwesend“ wählen | Grund Pflicht, ohne Grund wird nichts gesetzt | GRÜN | GRÜN | GRÜN | „abwesend“ öffnet Feld „Grund (Pflicht)“ und Hinweis „Grund eintragen — erst dann wird die Abwesenheit gesetzt.“; 0 Schreibanfragen (1440 und 390) |  |  |
| K08.10 | Sakra → Einsatzleitung | Glocke | abwesend melden | Einsatzleitung bekommt „bitte qualifizieren“ | GRÜN | offen | offen (Datum, frühestens Mo 02.11.) | wie K08.7 |  |  |
| K08.11 | Einsatzleitung / Lohn | Zeiterfassung | „Freigeben“ | nur Lohn, LNB, GF, Admin; Knopf nennt den Grund | GRÜN | GRÜN | GRÜN | EL: grau „Nur die Lohnbuchhaltung, das LN-Management, die Geschäftsführung und der Administrator geben eine Ist-Zeit frei.“; Lohn: „Erst die Ist-Zeit speichern, dann freigeben.“ |  |  |
| K08.12 | Mitarbeiter | Mein Plan | Schicht bestätigen | Zusage gilt dem Planstand; neuer Ort → neu bestätigen | GRÜN | offen | offen (Schirm) | Pastille „NICHT BESTÄTIGT“ je Schicht sichtbar; Bestätigen nicht geklickt (VT2609-Kampagnendaten); wartet auf die TEST-COCKPIT-Baustelle des Deploy (#43 6525970903) |  |  |
| K08.13 | Mitarbeiter | Anträge › Check-in | „Ich bin vor Ort“ | Meldung mit Zeitpunkt jetzt, einmal je Schicht | GRÜN | offen | offen (Datum, frühestens Mo 02.11.) | Bereich „CHECK-IN — ICH BIN VOR ORT“ da; Testkonto heute ohne Schicht („Diese Woche keine eingeplanten Schichten.“) |  |  |
| K08.14 | Einsatzleitung | Zeiterfassung | Ist erfassen | Ist liegt neben dem Plan | GRÜN | GRÜN | GRÜN | Spalten PLAN und IST nebeneinander, Felder Ist von/bis offen |  |  |
| K08.15 | Lohn | Lohn-Monat › Zeiterfassung | Ist ändern | geänderte Zeit verliert die Freigabe | GRÜN | offen | offen (Schirm) | Freigabe sperrt ungespeicherte Zeit; Verlust einer erteilten Freigabe braucht eine gespeicherte Ist-Zeit (keine auf Staging); wartet auf die TEST-COCKPIT-Baustelle des Deploy (#43 6525970903) |  |  |
| K08.16 | Lohn / Mitarbeiter | Zeiterfassung, Mein Plan | Abweichung ansehen | Soll/Ist-Abweichung sichtbar | GRÜN | GRÜN | GRÜN | Spalte ABWEICHUNG; MA-Karte „DIFFERENZ ±0:00“ |  |  |
| K08.17 | Lohn | Lohn-Monat | Lohn rechnen | nur freigegebene Ist-Zeit zählt, sonst benannt | GRÜN | offen | offen (Schirm) | keine nicht freigegebene Ist-Zeit auf Staging; wartet auf die TEST-COCKPIT-Baustelle des Deploy (#43 6525970903) |  |  |
| K08.18 | Lohn | Lohn-Monat › Zeiterfassung | „Monat abschließen“ | fehlende Angaben weder 0 h noch erledigt; Abschluss nennt Namen | GRÜN | GRÜN | GRÜN | grau, Titel „Noch offen: …“ mit allen offenen Personen |  |  |
| K08.18b | Mitarbeiter | Mein Plan, vergangene Schicht ohne Ist | Karte lesen | ohne erfasste Ist-Zeit nicht „wie geplant“ | GRÜN | ROT | ROT | `src/legacy/App.jsx:21095` „🕒 Ist: wie geplant“ ohne Eintrag (390, KW 42/43); Fix gebaut, K3 GRÜN 6525761782, Nachtest nach Deploy | `fix/cockpit-k08-ma-ist-offen` @ `b99faba8c` (Basis W1I `c343dc761`) | – |
| K08.19 | Einsatzleitung | Zeiterfassung | „Korrektur“ | Kategorie + Text Pflicht, im Verlauf | GRÜN | GRÜN | GRÜN | Dialog „Welche Kategorie? Ohne Kategorie lässt sich die Korrektur später nicht einordnen.“; Abbrechen, 0 Schreibanfragen |  |  |
| K08.20 | Mitarbeiter | Mein Plan › Notfall | Check-in / Standort | Check-in speichert keinen Standort; Notfall-Standort eigener Vorgang | GRÜN | GRÜN | GRÜN | Block „🚨 Notfall · 112 · 📍 Meinen Standort senden“ getrennt vom Check-in |  |  |

## Befund K08.18b (ROT)

`src/legacy/App.jsx:21095`: Die Mitarbeiter-Karte einer vergangenen Schicht schreibt „🕒 Ist: wie geplant“,
sobald `state:ist` für diese Schicht **keinen** Eintrag hat. Kapitel 08: „Fehlende Angaben dürfen nicht
stillschweigend als null Stunden oder als vollständig erledigte Schicht interpretiert werden.“ Die Hausregel
(`durchfuehrung/differenz.js:304`, n°193) sagt dasselbe: „on ne déclare pas « wie geplant » ce dont personne
n'a rien dit“. Auf Staging gesehen bei `p-vt2609-m01`, auch auf einer Schicht mit Pastille „NICHT BESTÄTIGT“.

## Fragen an den Inhaber

- K08.18b : quand l'Einsatzleitung a constaté la Schicht (Durchführung « durchgeführt ») mais que personne n'a saisi d'heures Ist, la carte du Mitarbeiter doit-elle dire « noch nicht erfasst » ou « durchgeführt — Ist-Zeit fehlt » ? (recommandation : « noch nicht erfasst » comme maintenant, car le chapitre 08 sépare constat et heures réelles ; un texte combiné peut suivre plus tard)

- K08.7/8/10/13 : la déclaration du Sakra et le check-in « Ich bin vor Ort » ne se jouent que pour le jour même, et aujourd'hui (30.10) tombe dans octobre déjà clôturé ; dois-je les rejouer à l'écran le lundi 02.11 sur la Baustelle TEST-COCKPIT ? (recommandation : oui, le 02.11 au matin, sans rouvrir octobre ni changer de date ou de commutateur)

## Hinweise (kein Punkt des Kapitels)

- Der Korrektur-Dialog verlangt die Kategorie als getippten Schlüssel (`tippfehler · falsche_person · …`), nicht als Auswahl.

- Der Dialog „Planzeiten als Ist übernehmen“ trägt das Symbol 🗑, obwohl er nichts löscht.
