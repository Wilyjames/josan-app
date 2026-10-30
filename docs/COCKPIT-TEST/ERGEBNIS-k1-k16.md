# Cockpit-Test · Kapitel 16 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 16 „Material, Lager und Verbrauch“, `beschreibung.txt` @ `d199b2bca`, Z. 757–800.
Verteilung: Koordinator #43 6530844655, Übernahme #43 6531660283.
Testzweig: `test/cockpit-k1-k16`, Basis r363 `ad11ace5f`. Katalog und Bank von K4 sind unverändert übernommen (Cherry-pick von `test/cockpit-k4-k16` @ `dd04f2183`).
Neu: Bank `src/__tests__/cockpit-k16/k16-8-menge-echtzeit.test.js` für den am Schirm gefundenen ROT K16.8 (`it.fails`).
Bank: K4 19 bestanden und 1 `it.fails` (K16.15b); neu 1 bestanden und 1 `it.fails` (K16.8). EXIT 0.
Schirm: Staging (r363), 1440 px und 390 px, Konten `p-rolle-material`, `p-rolle-mitarbeiter`. **Nur gelesen:** Nichts gebucht, gescannt oder gespeichert. Fotos liegen im Scratchpad.

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank | Schirm (K1, Staging) | Ergebnis |
|---|---|---|---|---|
| K16.1 | Je Baustelle und Tag sichtbar, welches Material gebraucht wird | GRÜN | Material › Woche: je Baustelle „Baustellen-Tage: Mo 26.10.26 …“ und Zeilen je Tag; Verlauf: Quelle · Zeitpunkt · Aktion · Baustelle · Material · Menge · Status · Standort (180 Einträge). Foto `k16-material-1440.png`, `k16-verlauf-1440.png` | **GRÜN** |
| K16.2 | Position mit Artikel, Menge, Ort, Bearbeitungsstand | GRÜN | Spalten „Tag · Datum · Material · Menge · Box · Status (Automatisch: Ausgabe geplant) · Standort“ | **GRÜN** |
| K16.3 | Ergänzungen möglich | GRÜN | „+ Material“ und „📋 Bedarf aus der Historie“ je Baustelle (nicht gespeichert) | **GRÜN** |
| K16.3b | Ergänzung durch MA vor Ort | FRAGE | MA-App (390 px) › Material: kein „+ Material“, nur „Mitnehmen oder zurückbringen“. Foto `k16-ma-material-390.png` | **FRAGE ✓** (QCM K16.3b = a: Beschreibung korrigieren, kein MA-Formular; LOS-DOC1) |
| K16.4 | Ausgabe und Rücknahme werden gebucht | GRÜN | Verlauf: QR-Zeilen mit Stand „bei Mitarbeiter“, „im Lager“, „Rückgabe in Prüfung“ | **GRÜN** |
| K16.5 | MA sieht übernommenen Bestand / offene Rückgaben | GRÜN | MA-App: „Diese Positionen wurden dir zugeordnet …“, für das Testkonto „Alles zurückgegeben · Du hast aktuell kein Lager-Material bei dir.“ | **GRÜN** |
| K16.6 | „Nicht erhalten“ führt zu Klärung | GRÜN | Nicht spielbar: Das MA-Testkonto hat keine Materialposition, deshalb gibt es keinen Knopf „Nicht erhalten“ | **offen** (Testbestand) |
| K16.7 | QR-/Scanabläufe | GRÜN | Material-QR › Scannen: „mit der normalen Kamera-App … den QR scannen — sie öffnet die App direkt beim Artikel“, Feld „M-XXXXXX“ für die Eingabe von Hand. Foto `k16-qr-scannen-1440.png` | **GRÜN** |
| K16.8 | Fehlende Mengen sind keine Nullwerte | GRÜN (K4) | **Abweichung am Schirm.** Material-QR › Übersicht (Echtzeit-Übersicht): „SH2 Scheibe · **0** · VT2609-B07 Kaiserslautern · Plan (Mosaik) · 26.11.2026 · Ausgabe geplant“. In der Woche KW 48 ist das Mengenfeld dieser Zeile **leer**, und der Verlauf zeigt „–“. Ursache: `src/modules/material/logic.js:1654` `menge: mengeZahl(v.menge) \|\| 0`. Neue Bank `k16-8-menge-echtzeit` (`it.fails`). Foto `k16qr-material-qr-1440.png`, `k16-material-kw48-b07-1440.png` | **ROT** |
| K16.9 | Reserviert = Bedarf, kein Beweis einer Übergabe | GRÜN | Material-Lage, Schicht „BE-EL2 Probekasten · 08.10.26“: „Geplant 2 Set · Ausgegeben 0 · Angekommen 0 · Zustand **Reserviert**“. Foto `k16-material-lage-schicht-1440.png` | **GRÜN** |
| K16.10 | Ausgegeben = erfasste Bewegung | GRÜN | „Draußen“ nur aus Bewegungen: Rückgabe-Radar „3 draußen (VT2609-B01 Frankfurt · seit 24.09.26)“, Verlauf „bei Mitarbeiter“ | **GRÜN** |
| K16.11 | Zurückgegeben = Rückbewegung, nicht „Einsatz beendet“ | GRÜN | Rückgabe-Radar: „… · Einsatz laut Plan vorbei“ und weiter „draußen“; Kennzahl „23 überfällig“ | **GRÜN** |
| K16.12 | Verbraucht = ausdrücklich gebuchter Verbrauch | GRÜN | Material-Lage: Spalte „Bestätigter Verbrauch: unbekannt / zu bestätigen“, Formular „Artikel · Verbrauchte Menge · Verbrauch bestätigen“ (nicht gebucht) | **GRÜN** |
| K16.13 | Inventar zeigt die Lagerlage | GRÜN | Bestand & Radar: „Artikel im Lager 35 · aktuell draußen 72 · unter Mindest 1 · Lagerwert 23325,00 €“, Tabelle Gesamt / Draußen / Defekt / Verfügbar / Mindest / Wert. Foto `k16-bestand-radar-1440.png` | **GRÜN** |
| K16.14 | Nachbestell-Radar | GRÜN | „Nachbestell-Radar (1): MAT-DUR-01 · Verfügbar 0 < Mindest 2 — fehlen 2 Stück · 10 draußen“ | **GRÜN** |
| K16.15a | Rückgabe-Radar: was draußen ist | GRÜN | „Rückgabe-Radar (23)“ je Artikel × Baustelle mit „seit …“; Material-QR „9 Artikel draußen · 12 Baustellen · 72 Menge draußen“ | **GRÜN** |
| K16.15b | … und welchen Wert diese Bestände haben | ROT | **Am Schirm bestätigt.** „Rückgabe-Radar (23) — draußen: **1965,00 €**“. Das ist genau die Summe der Stückpreise je Artikel (100 + 80 + 60 + 50 + 800 + 25 + 850). Menge × Preis aus denselben Zeilen ergibt **4825,00 €** (Absperr 7×100, Signal 10×80, Warn 10×60, Verbrauch 20×50, Werkzeug 1×800, BE-MAT4 3×25, ATWS 1×850). Fix `fix/k3-material-mittel` @ `8fa75ad33` | **ROT** |
| K16.16 | Materiallage einer Schicht: Reservierung vs. Bewegungen | GRÜN | Spalten nebeneinander: Geplant · Ausgegeben · Angekommen · Bestätigter Verbrauch · Zurückgegeben · Verloren · Noch draußen · Zustand | **GRÜN** |
| K16.17 | Stornierte Schicht hebt die Reservierung auf | GRÜN | Material-Lage: „Eine Stornierung dieser Schicht würde die Reservierung aufheben; die erfassten Bewegungen bleiben bestehen.“ (Storno selbst nicht gespielt) | **GRÜN** |
| K16.18 | Gebuchte Bewegungen bleiben bei Storno | GRÜN | Gleicher Satz | **GRÜN** |
| K16.19 | Verbrauch nicht aus Mengendifferenz geschätzt | GRÜN | „Bestätigter Verbrauch: unbekannt / zu bestätigen“ statt einer Differenz | **GRÜN** |

## Stand

- 30.10.2026 ~19:50Z: **21 Punkte · GRÜN 17 · ROT 2 (K16.8 neu am Schirm, K16.15b am Schirm bestätigt) · FRAGE 1 (K16.3b ✓ QCM, LOS-DOC1) · offen 1 (K16.6, Testbestand).**
- ROT K16.8 und K16.15b gehen an FEHLER-1/K1-MONTAGE (Post auf #43).
  - Vorschlag für K16.8: In `echtzeitUebersicht` eine fehlende Menge als `null` führen und als „–“ anzeigen, wie der Verlauf es tut.

## Hinweise ohne Befund

- Material-Lage „BE-EL2 Probekasten · 08.10.26“: „14 doppelte Scans zusammengefasst“, obwohl für die gewählte Schicht 28.09. „keine Bewegung erfasst“ ist. Die Zählung gilt offenbar für alle Scans, nicht für die Schicht. Das ist missverständlich, aber kein Widerspruch zu Kapitel 16.
