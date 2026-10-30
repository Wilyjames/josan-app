# Cockpit-Test · Kapitel 13 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 13 „Kraftstoff und Tankgeld“, `beschreibung.txt` @ `d199b2bca`, Z. 617–662.
Verteilung: Koordinator #43 6530844655 (13/14/16 an K1), Übernahme #43 6531660283.
Testzweig: `test/cockpit-k1-k13`, Basis r363 `ad11ace5f`. Katalog und Bank von K4 sind unverändert übernommen (Cherry-pick von `test/cockpit-k4-k13` @ `c72ebaa5b`).
Bank: erneut gelaufen, 16 bestanden und 1 `it.fails` (= ROT K13.14b), EXIT 0.
Schirm: Staging (r363), 1440 px und 390 px, Konten `p-rolle-kraftstoff`, `p-rolle-teamleiter`, `p-rolle-lohn`, `p-rolle-mitarbeiter`. **Nur gelesen:** Nichts angenommen, abgelehnt oder übernommen. Die MA-Anfrage wurde nur geöffnet, nicht gesendet. Fotos liegen im Scratchpad.

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank (K4) | Schirm (K1, Staging) | Ergebnis |
|---|---|---|---|---|
| K13.1 | Einsatz, Fahrt, Anfrage, Beleg, Ausgleich verbunden | GRÜN | Jede Karte nennt Schicht (🛠 Baustelle · Tag · Zeit), Fahrzeug, Vorschlag/Freigegeben/Gesendet, Beleg und „💬 Chat zur Transaktion“; das Konto der Person zeigt dieselben Bewegungen. Foto `k13--belege-konten-1440.png` | **GRÜN** |
| K13.2 | Anfrage nennt Person, Anlass/Einsatz, Fahrtdaten | GRÜN | MA (390 px) „+ Neue Anfrage“: Schritt „Schicht“ — „Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt“; Leitstand-Karte: Person, Schicht oder „ohne Schicht · Grund: Materialabholung“, Start/Ziel. Foto `k13-ma-stepper-390.png` | **GRÜN** |
| K13.3 | Berechnung: Strecke, Umwege, Start, Verbrauch, Preise | GRÜN | Anfrage-Karte: „● Start ◉ Ziel ↩ … und zurück · 🚐 Bus DA-VT 2605 · ≈ 68,2 km · Vorschlag 13,37 €“. Foto `k13-ks-anfragen-1440.png` | **GRÜN** |
| K13.4 | Prüfung zeigt Unterkunft/Fahrgemeinschaft als Alternative | GRÜN | „🚗 Fahrgemeinschaft widerspricht Anfragen (2)“; „🏠 Tankgeld oder Unterkunft prüfen · DRINGEND · Unterkunft vorhanden (VT2609-U04 Nürnberg) …“ | **GRÜN** |
| K13.5 | Entscheidung durch berechtigte Bearbeiter | GRÜN | Kraftstoff: „✓ Annehmen / ✕ Ablehnen“ je Anfrage; Teamleiter sieht denselben Leitstand ohne Annehmen/Ablehnen. Foto `k13-tl-fuel-1440.png` | **GRÜN** |
| K13.6 | Lokales Tesseract für Fotos/PDF | GRÜN | Vorhandene Belege tragen OCR-Ergebnisse (siehe K13.7). Ein eigener Upload (Foto + mehrseitiges PDF am Gerät) ist nicht gespielt | **offen** (Gerät/Upload) |
| K13.7 | Erkennung liest Betrag, Liter, Datum | GRÜN | „🎫 retest35-tankbeleg.png — 79,83 € · 2026-10-28 · TANKSTELLE · DIESEL · 45,12 L · EUR · ⚠ unsicher: ticketNr, fahrzeug“. Foto `k13-ks-belegpruefung-1440.png` | **GRÜN** |
| K13.8 | Erkannte Werte sind eine Hilfe | GRÜN | „Eingabe Mitarbeiter 79,83 € = OCR gelesen 79,83 €“, Knöpfe „Eingabe behalten / OCR übernehmen / Korrigieren“; „Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen.“ | **GRÜN** |
| K13.9 | Mehrere Tickets gelten nicht still als ganzer Beleg | GRÜN | „⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen: beleg.png“ | **GRÜN** |
| K13.10 | Fehlgeschlagene Erkennung ≠ geprüft | GRÜN | „beleg.png — nichts erkannt · ⚠ unsicher: betrag, datum …“, „OCR gelesen —“; nur „Eingabe behalten / Korrigieren“, kein „OCR übernehmen“; Beleg bleibt unter „Beleg erhalten — Prüfung“ | **GRÜN** |
| K13.11 | Vier Stufen: Anfrage, Freigabe, Belegprüfung, Konto | GRÜN | Abschnitte „Anfragen — Freigabe (9 offen)“ → „Freigegeben — Beleg fehlt (3)“ → „Beleg erhalten — Prüfung (6)“ → „Mitarbeiter-Konten — Salden & Aufrechnung (15)“ | **GRÜN** |
| K13.12 | Konten mit Beträgen und Richtung | GRÜN | Je Person Saldo, „Verlauf (n) ▾“ und Schalter „Aufrechnung“; „Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet“. Foto `k13-ks-konto-verlauf-1440.png` | **GRÜN** |
| K13.13 | Offener Betrag trägt eine Erklärung | GRÜN | „🧾 Beleg fehlt seit 23 Tagen … Erinnerung ohne Blockade“; Rückzahlungen: „Kein offener Fall — alles sauber.“. Foto `k13-ks-rueckzahlungen-1440.png` | **GRÜN** |
| K13.14 | Aufrechnung mit dem Lohn über Freigabe | GRÜN | Lohn › Abzüge: „Offene Tankbeleg-Differenzen, die der Kraftstoff-Manager zum Abzug vorschlägt. Erst deine Bestätigung zieht den Betrag ab UND setzt das Kraftstoff-Konto des Mitarbeiters auf 0.“ Einträge „vorgeschlagen von Kraftstoff“. Foto `k13-lohn-abzuege-1440.png` | **GRÜN** |
| K13.14b | Freischaltung auch an der Tür geschützt | ROT | Kein Schirm-Ort (direkter Aufruf). ROT laut Bank (`repository.js:2252`). Fix-Zweig `fix/cockpit-k4-k13-aufrechnung-tor` liegt vor | **ROT** (n/a Schirm) |
| K13.15 | Nur genehmigte, zugeordnete Kraftstoffdaten in den Kosten | GRÜN | Rentabilität: Spalte „Kraftstoff“ je Baustelle; Leitstand: „Hochrechnung … eine Schätzung, keine Rechnung“; Kasten: „Kraftstoff & Tankbelege“ je Baustelle | **GRÜN** |
| K13.16 | Schätzung, Tankbeleg, Ausgleich getrennt | GRÜN | Je Fall „Vorschlag · Freigegeben · Gesendet · 🧾 Beleg“ als eigene Werte | **GRÜN** |

## Stand

- 30.10.2026 ~19:30Z: **17 Punkte · GRÜN 15 · ROT 1 (K13.14b, Server-Tür, Fix `fix/cockpit-k4-k13-aufrechnung-tor`) · FRAGE 0 · offen 1 (K13.6, Upload am Gerät).** Bank 16 + 1 erwartet rot. Schirm 15 gespielt, K13.14b ohne Schirm-Ort.
