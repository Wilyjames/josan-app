# K4 · Kapitel 13 — Kraftstoff und Tankgeld · Prüfkatalog (Phase A)

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` Z. 617–662 (Stand 29.10.2026). Basis `ad11ace5f` (Prod r363).
Bank: `src/__tests__/cockpit/k4-k13-kraftstoff-und-tankgeld.test.js`, ein `it` je Punkt (Name beginnt mit der Punktnummer). Lauf: `vitest run --maxWorkers=1` → 16 grün, 1 erwartet rot (`it.fails`), EXIT 0.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K13.1 | Das Modul verbindet Einsatz, Fahrt, Anfrage, Beleg und Ausgleich | MA, Kraftstoff | MA Anträge › Kraftstoff; Leitstand | Anfrage → Freigabe → Beleg | Transaktion, Beleg und Kontobewegung verweisen über Ids aufeinander | `modules/kraftstoff/repository.js:1203`, `:700`, `:755` | K13.1 | GRÜN | — |
| K13.2 | Die Anfrage nennt Person, Anlass/Einsatz und Fahrtdaten | MA | Stepper Kraftstoff-Anfrage | einreichen | Person Pflicht; Schicht oder Grund, Start/Ziel, km gespeichert | `repository.js:548-555` | K13.2 | GRÜN | — |
| K13.3 | Die Berechnung kennt Strecke, Umwege, Startpunkt, Verbrauch und Preise | MA, Kraftstoff | Stepper ③–⑤ | Strecke berechnen | km gesamt ×2 + Umwege; Start/Umweg/Ziel; Verbrauch je Fahrzeug; ohne Preis kein Betrag | `logic.js:438-466`, `:675` | K13.3 | GRÜN | — |
| K13.4 | Die Prüfung zeigt Unterkunft oder Fahrgemeinschaft als Alternative | Kraftstoff | Leitstand › Anfragen | Anfrage öffnen | Plausibilität nennt die Fahrgemeinschaft, die Unterkunft-Prüfung läuft | `plausibilitaet.js:91-93`, `unterkunft/tankgeld.js:502`, `LeitstandAnfragen.jsx:31` | K13.4 | GRÜN | — |
| K13.5 | Die Entscheidung trifft der berechtigte Bearbeiter | Kraftstoff vs. MA | Leitstand | annehmen/ablehnen | Ohne Schreibrecht „Kraftstoff“ abgewiesen; Notiz Pflicht | `repository.js:261-265`, `:1203-1211` | K13.5 | GRÜN | — |
| K13.6 | Fotos und PDF-Seiten werden mit lokalem Tesseract gelesen | MA | Stepper Beleg | Datei hochladen | Tesseract wird lokal importiert, PDF je Seite als Bild, kein CDN-Worker | `ocr.js:20`, `:90`, `:135-136` | K13.6 | GRÜN | Auf echtem Gerät erst in Phase B |
| K13.7 | Die Erkennung liest Betrag, Liter und Datum | MA | Stepper Beleg | Ticket lesen | Betrag, Menge und Datum erkannt; Unlesbares steht in `unsicher` | `logic.js:640-672` | K13.7 | GRÜN | — |
| K13.8 | Erkannte Werte und Abweichungen sind eine Hilfe | Kraftstoff | Leitstand › Belege | Beleg prüfen | OCR = Vorschlag; Eingabe des MA gilt; Abweichung wird markiert | `repository.js:718-719`, `logic.js:866` | K13.8 | GRÜN | — |
| K13.9 | Mehrere Tickets gelten nicht still als ganzer Beleg | Kraftstoff | Leitstand › Belege | Multi-PDF prüfen | Ungelesene Dateien und Mehrfachbeträge am Beleg, Warnung vor „OCR übernehmen“ | `ocr.js:119`, `logic.js:887`, `LeitstandBelege.jsx:130-134` | K13.9 | GRÜN | Die Warnung nennt, sperrt aber nicht (Entscheid n°242) |
| K13.10 | Eine fehlgeschlagene Erkennung gilt nicht als geprüft | Kraftstoff | Leitstand › Belege | „OCR übernehmen“ | Status bleibt „eingereicht“; Übernahme ohne OCR-Betrag abgewiesen | `repository.js:1738` | K13.10 | GRÜN | — |
| K13.11 | Vier Stufen: Anfrage, Freigabe, Belegprüfung, Konto/Ausgleich | Kraftstoff | Leitstand (Phasen) | — | getrennte Phasen | `logic.js:704-717` | K13.11 | GRÜN | — |
| K13.12 | Konten stellen Beträge und ihre Richtung gegenüber | Kraftstoff | Leitstand › Salden | Verlauf öffnen | Saldo und Bewegungen mit Vorzeichen und Grund; Aufrechnungs-Schalter | `logic.js:909` | K13.12 | GRÜN | — |
| K13.13 | Ein offener Betrag trägt eine Erklärung, er ist kein Fehler | Kraftstoff | Leitstand › Rückzahlungen | — | jeder Fall und jede Bewegung hat einen Grund | `logic.js:1569`, `:1677` | K13.13 | GRÜN | — |
| K13.14 | Eine Aufrechnung mit dem Lohn läuft durch die Freigabe | Kraftstoff, Lohn | Salden; Lohn › Abzüge | annehmen; Abzug vorschlagen | Aufrechnung nur bei freigeschaltetem Konto; ein Abzug bucht erst nach Bestätigung | `repository.js:1247`, `:1799` | K13.14 | GRÜN | — |
| K13.14b | Die Freischaltung ist auch an der Tür geschützt | MA (unberechtigt) | — (direkter Aufruf) | aufrechnungFreischalten | Ohne Recht abgewiesen | `repository.js:2252` | K13.14b (`it.fails`) | ROT | Nur die Oberfläche sperrt (`LeitstandBelege.jsx:577` darfRevidieren); die KV-Tür nimmt keine Rolle an. Aufwand S (<1 h): Muster `entscheidungsRechtFehler` |
| K13.15 | Nur genehmigte, zugeordnete Kraftstoffdaten gehen in die Kosten | Controlling | Baustelle/Statistik | Kosten je Kasten | nur genehmigte Anfragen des Kastens zählen | `logic.js:1352` | K13.15 | GRÜN | — |
| K13.16 | Schätzung, Tankbeleg und bestätigter Ausgleich sind getrennt | Kraftstoff | Leitstand | — | Vorschlag, Freigabe und Beleg sind getrennte Felder | `repository.js:1203`, `:700` | K13.16 | GRÜN | — |

## Schirm-Ablauf (Phase B, noch NICHT ausgeführt)
- **390 px, MA:** Anträge › Kraftstoff › Stepper ①–⑤ (Schicht oder Grund, Start, Umweg, Ziel, Betrag) › Senden; danach „Beleg“ › Foto plus PDF mit 2 Seiten › Hinweis auf eine ungelesene Datei prüfen (K13.2/3/6/7/9).
- **Desktop, Kraftstoff:** Leitstand › Anfragen › Karte öffnen (Plausibilität, Unterkunft-Prüfung) › Annehmen mit Notiz (K13.4/5); Belege › Prüfung „OCR ≠ Eingabe“, Warnung „Datei(en) ohne lesbaren Betrag“ (K13.8/9/10); Salden › Verlauf, Schalter Aufrechnung (K13.12/14).
- **Desktop, Lohn:** Lohn › Abzüge › „Abzug bestätigen“ (K13.14).
