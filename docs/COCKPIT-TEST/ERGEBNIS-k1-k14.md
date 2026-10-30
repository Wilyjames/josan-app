# Cockpit-Test · Kapitel 14 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 14 „Fahrgemeinschaften und Wegeplanung“, `beschreibung.txt` @ `d199b2bca`, Z. 670–703.
Verteilung: Koordinator #43 6530844655, Übernahme #43 6531660283.
Testzweig: `test/cockpit-k1-k14`, Basis r363 `ad11ace5f`. Katalog und Bank von K4 sind unverändert übernommen (Cherry-pick von `test/cockpit-k4-k14` @ `b23c1e1a8`).
Bank: erneut gelaufen, 14 bestanden und 2 `it.fails` (= ROT K14.9b, K14.9c), EXIT 0.
Schirm: Staging (r363), 1440 px, Konten `p-rolle-fahrgemeinschaft`, `p-rolle-statistiker`. **Nur gelesen:** „Szenarien A–D“ ist ein Vergleich und schreibt nichts. „Analyse aktualisieren“, „+ Neue Fahrt“ und alle Statusknöpfe wurden nicht gedrückt. Fotos liegen im Scratchpad.

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank (K4) | Schirm (K1, Staging) | Ergebnis |
|---|---|---|---|---|
| K14.1 | Vorschläge berücksichtigen Schichten, Zeit, Start, Richtung, Umweg, Plätze | GRÜN | „Die Analyse gruppiert nach Startpunkt (aktive Unterkunft vor Wohnadresse), Abfahrtszeit und RICHTUNG (Umweg-Rechnung)“; Szenarien A–D mit Fahrzeugen, Umweg, Plätzen, Stabilität; entschiedene Fahrten „2/3 👥“. Ein offener Vorschlag mit Score-Gründen liegt auf Staging nicht vor (alle 24.09.-Fälle entschieden). Foto `k14-fg-szenarien-2026-09-24-1440.png` | **GRÜN** |
| K14.2 | Aktive Unterkunft ist Startpunkt vor Wohnadresse | GRÜN | Gleicher Text der Analyse (s. o.) | **GRÜN** |
| K14.3 | Plan-/Unterkunftsänderung ergibt andere Vorschläge | GRÜN | Bestätigte Fahrt 24.09.: „⚠ NICHT DABEI: …“, wenn eine eingetragene Person nicht mehr im Plan steht. Foto `k14-fg-vorschlaege-0924-1440.png` | **GRÜN** |
| K14.4 | Begründung und geschätzte Einsparung | GRÜN | Karten „Ersparnis geschätzt −6,6 km · 0,4 L · 0,72 €“; ohne Gruppe „Ersparnis geschätzt —“ und „Nicht bewertet (aus den Daten dieser Baustelle nicht ablesbar)“, also keine erfundene Zahl | **GRÜN** |
| K14.5 | Berechtigte bestätigen oder lehnen mit Grund ab | GRÜN | Statistiker hat keinen Zugang (Aufruf `/fahrgemeinschaft` landet auf der Lage); Fahrgemeinschaft-Profil: „bestätigt oder abgelehnt wird von Hand, mit Grund“; Probleme: „Die Klärung wandert in den Verlauf“. Ablehnen ohne Grund ist nicht gespielt, weil kein offener Vorschlag existiert | **GRÜN** |
| K14.6 | Manuelle Zusammenstellung möglich | GRÜN | Fahrten: „+ Neue Fahrt“ mit Ziel, Fahrer, Fahrzeug, Plätze, Abfahrt, Abfahrtsort, Ziel-Adresse, „Anlegen“; Nicht optimiert: „➕ Fahrt anlegen (7 👥)“ (nicht gespeichert). Foto `k14--fahrten-1440.png` | **GRÜN** |
| K14.7 | Erst die bestätigte Zusammenstellung legt fest | GRÜN | Stufe „BESTÄTIGT“ mit „↩ Bestätigung zurücknehmen · ✓ durchgeführt · ✏ ändern · ⚠ Problem melden · ⏹ beenden“; offene Vorschläge stehen getrennt („Vorschläge (0)“ / „Entschieden an diesem Tag (6)“) | **GRÜN** |
| K14.8 | Sichten für Doppelfahrten, leere Plätze, Konflikte mit Kraftstoff | GRÜN | „🧐 Nicht optimierte Fahrten (7) · Gleiche Baustelle, getrennte Autos, leere Plätze — und Kraftstoff-Anfragen, die einer bestätigten Fahrgemeinschaft widersprechen“. Foto `k14--nicht-optimiert-1440.png` | **GRÜN** |
| K14.9 | Fahrer, Fahrzeug und Plätze passen zusammen | GRÜN | Bestätigte Karten „👤 Fahrer … · 🚐 MA-VT 2602 · 2/3 👥“ | **GRÜN** |
| K14.9b | Manuelle Fahrt: nicht mehr Plätze als Sitze | ROT | Nicht gespielt: Man müsste eine Fahrt mit einer echten Person als Fahrer anlegen (Staging führt echte Namen). ROT laut Bank (`repository.js:142`) | **ROT** (n/a Schirm) |
| K14.9c | Plätze nicht unter die Zahl der Mitfahrer | ROT | Nicht gespielt (gleicher Grund, zusätzlich Ändern fremder Fahrten). ROT laut Bank; Fix `fix/k3-fg-ma` @ `3ab809ed8` | **ROT** (n/a Schirm) |
| K14.10 | Kein Vorschlag ohne Voraussetzungen | GRÜN | Nicht optimiert: „⚠ niemand mit Auto — Fahrzeug unten von Hand wählen“, keine erfundene Fahrt | **GRÜN** |
| K14.11 | Fuhrpark liefert Zustand und Plätze | GRÜN | Karten nennen Kennzeichen (F-VT 2601, MA-VT 2602 …) und Plätze („2/3 👥“) aus dem Fuhrpark | **GRÜN** |
| K14.12 | Kraftstoffdaten für die Wirtschaftlichkeit | GRÜN | km → Liter → € je Karte; Regeln „⛽ Verbrauch 8,5 L/100 · 💶 1,80 €/L“, je Fahrzeug abweichend (0,4 L für 6,6 km) | **GRÜN** |
| K14.13 | MA sehen eigene FG ohne fremde Adressen | GRÜN | Nicht spielbar: Das MA-Testkonto hat keine Fahrgemeinschaft | **offen** (Testbestand) |
| K14.14 | Vorgeschlagene vs. bestätigte Einsparung getrennt | GRÜN | Statistik: „Bestätigt 35 · 61 vorgeschlagen“, „Ersparnis geschätzt 46,98 € (383 km · 26,1 L)“, „davon bestätigt real (durchgeführt) 0,00 €“. Foto `k14--statistik-1440.png` | **GRÜN** |

## Stand

- 30.10.2026 ~19:40Z: **16 Punkte · GRÜN 13 · ROT 2 (K14.9b, K14.9c; Bank, am Schirm nicht spielbar ohne echte Person) · FRAGE 0 · offen 1 (K14.13).** Bank 14 + 2 erwartet rot.
