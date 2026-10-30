# Cockpit-Test · Kapitel 17 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 17 „Unterkünfte, Belegung und Verträge“, `beschreibung.txt` @ `d199b2bca`, Z. 808–838.
Verteilung: Koordinator #43 6530470772 (17, 19, 21 an K1-COCKPIT-01).
Testzweig: `test/cockpit-k1-k17`, Basis r363 `ad11ace5f`. Er trägt den Katalog und die Bank von K4 unverändert (Cherry-pick von `test/cockpit-k4-k17` @ `b9ee1e76e`: `docs/COCKPIT-TEST/K4-K17-KATALOG.md`, `src/__tests__/cockpit/k4-k17-unterkunft.test.js`).
Bank: erneut gelaufen, 19/19 grün (`--pool=forks --maxWorkers=1`).
Schirm: Staging (r363), Playwright/Chromium aus dem K1-Container, 1440 px und 390 px.
- Konten: `p-rolle-unterkunft`, `p-rolle-teamleiter`, `p-rolle-einsatzleiter`, `p-rolle-fahrgemeinschaft`, `p-rolle-kraftstoff`, `p-rolle-statistiker`.
- **Nur gelesen:** Formulare („Ändern“, „Neuer Vertrag“) wurden geöffnet, aber nie gespeichert.
- Fotos liegen im Scratchpad, nicht im Repo (Staging zeigt Personennamen).

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank (K4) | Schirm (K1, Staging) | Ergebnis |
|---|---|---|---|---|
| K17.1 | Bezeichnung, Art, Adresse, Kapazität, Kosten, Baustellenbezug | GRÜN | Unterkünfte › „✏️ Ändern“: Felder Name, Typ (Pension …), Adresse, Baustelle, km, Plätze, €/Monat, Vertrag von/bis, Kontakt, Eigentümer, Bemerkungen; Karte zeigt Adresse, Baustelle, Plätze, €/Monat, Vertrag. Foto `k17-uk-haus-aendern-1440.png` | **GRÜN** |
| K17.2 | Belegung für einen Zeitraum | GRÜN | Hauskarte: Tabelle „Wer · Bett · von · bis“ mit Auszug/Ende; Doppelbelegung als „⚠ doppelt“ markiert. Foto `k17--unterk-nfte-1440.png` | **GRÜN** |
| K17.3 | Tagesbezogene Sicht frei/belegt | GRÜN | Übersicht „12,1 % genutzt · 87,9 % leer (heute)“; im Wochenplan-Kasten KW 41 die Spalte 🏠 „Unterkunft — wo schläft er an diesem Tag“ mit „VT2609-U01 Mannheim“ je Tag. Foto `k17-el-kasten-unterkunft-1440.png`, `k17-uk-uebersicht-390.png` | **GRÜN** |
| K17.4 | Plan und Startangaben → Hinweis auf Bedarf | GRÜN | Reiter Baustellen: „Bedarf je Baustelle“ mit Geplant / Bedarf wahrscheinlich / Prüfen / Gedeckt; „unklare Adressen stehen als Prüfen da“; Entscheidung: „Wohnort unbekannt (5)“. Foto `k17--baustellen-1440.png` | **GRÜN** |
| K17.5 | Ferne Schicht erzeugt zu prüfenden Bedarf, bucht nichts | GRÜN | Entscheidung: „Je Mitarbeiter und geplanter Einsatz … Es wird nichts gebucht.“; Fälle „Unterkunft prüfen · 38“ mit „Nächste Aktion: Unterkunft suchen, oder tägliche Fahrt mit Grund festhalten“. Foto `k17-unterkunft-1440.png` | **GRÜN** |
| K17.6 | Berechtigte Bearbeiter entscheiden | GRÜN | Teamleiter: „Nur Lesen — dieses Profil darf im Bereich Unterkunft nicht schreiben.“; Unterkunft-Profil hat Ändern/einquartieren/Vertrag-Knöpfe. Foto `k17-tl-unterkunft-1440.png` | **GRÜN** |
| K17.7 | Vertragsdauer und Kündigungskontext | GRÜN | Vertrag 2026-11-01 → 2026-12-31 „✂ kündbar bis 2026-12-01“; Übersicht „Kündigungsfrist … kündbar bis 2026-12-01 · 32 Tage“; Formular hat „Bis (leer = offen)“ und „Kündigungsfrist (Tage)“. Foto `k17--vertr-ge-zahlungen-1440.png`, `k17-uk-neuer-vertrag-1440.png` | **GRÜN** |
| K17.8 | Abrechnungszyklus wird geführt | FRAGE | Formular „Neuer Vertrag“: „Miete €/Monat“ und daneben „Zyklus (monatlich ▾)“; alle Karten rechnen „€/Monat“. Der Ist-Stand ist damit bestätigt. Foto `k17-uk-neuer-vertrag-1440.png` | **FRAGE ✓** (QCM K17.8 = a: nach Zyklus in Monatskosten umrechnen; Umsetzung K1 · LOS-A2, offen) |
| K17.9 | Fälligkeit, offene Mieten, Zahlungen | GRÜN | Verträge: Monat · Soll · Ist · Differenz · Stand mit „bezahlt / teilbezahlt / überfällig“; Übersicht „Miete offen … 1900,00 € offen“. Foto `k17--vertr-ge-zahlungen-1440.png` | **GRÜN** |
| K17.10 | Anstehende Vertragsenden | GRÜN | Übersicht „Vertrag endet · ECRAN-TEST Haus endet in 31 Tagen (2026-11-30)“; Kachel „Verträge: Frist im Blick 8“. Foto `k17--bersicht-1440.png` | **GRÜN** |
| K17.11 | Läuft über das Bedarfsende hinaus | GRÜN | „KÜNDIGEN? VT2609-U01 Mannheim wird nach dem 2026-12-31 voraussichtlich nicht mehr gebraucht“. „kündbar bis“ und „unnötig“ fehlen, weil der aktive Vertrag offen und ohne Frist ist; das ist laut `kuendigungsEmpfehlung` (logic.js:1965–1975) korrekt | **GRÜN** |
| K17.12 | Kapazität, Auslastung, Mietbelastung, Leerstand | GRÜN | „Kapazität gesamt 8/66 · 56 geplant · 30 frei · 20 über Kapazität“, „Miete gesamt / Monat 3583,00 € · 2,15 € pro Mitarbeiter und Nacht“, „Leerstand (bezahlt, unbewohnt) 333,00 €“ (1440 und 390). Foto `k17--bersicht-1440.png`, `k17-uk-uebersicht-390.png` | **GRÜN** |
| K17.13 | Vorschläge bei Unterbelegung / Unnötigem | GRÜN | „Kritisch leer“, „Überplant … 8 zu viel (2 Baustellen)“, „Nutzlos — leer und ohne aktive Baustelle (111,00 €/Monat)“ | **GRÜN** |
| K17.14 | Vorschlag Zusammenlegung | GRÜN | „ZUSAMMENLEGEN? BE-UK zuordnung … 2/4 · BE-UK anlegen … 0/6 — 2 Mitarbeiter passen in …“. Ohne „(spart …)“, weil das abzugebende Testhaus keine Miete hat (logic.js:1931) | **GRÜN** |
| K17.15 | Auswahl/Kündigung bleibt bewusste Entscheidung | GRÜN | „Optimierung (19) · Vorschläge, keine Entscheidungen: zusammenlegen, kündigen oder so lassen — die Verwaltung entscheidet.“ | **GRÜN** |
| K17.16 | Aktive Unterkunft → Startpunkt Fahrgemeinschaft | GRÜN | Fahrgemeinschaft: „Die Analyse gruppiert nach Startpunkt (aktive Unterkunft vor Wohnadresse) …“. Foto `k17-fg-1440.png` | **GRÜN** |
| K17.17 | … und für die Kraftstoffbetrachtung | GRÜN | Kraftstoff KW 44: „Unterkunft vorhanden (VT2609-U04 Nürnberg), trotzdem Tank für 2 Tage: nur Hin und Zurück wären nötig“. Foto `k17-ks-1440.png` | **GRÜN** |
| K17.18 | Unterkunftskosten wirken auf die Wirtschaftlichkeit | GRÜN | Statistiker › Kosten-Zuordnung: Positionen „💶 Unterkunft … [unterkunft]“ und „💶 Leerstand … [unterkunft]“ mit „↗ Unterkunft“. Foto `k17-st-statzuord-1440.png` | **GRÜN** |
| K17.19 | Geänderter Plan → Bedarf und Kostenverteilung ändern sich | GRÜN | Lesend sichtbar: „16 geplant auf 8 Plätzen (2 Baustellen)“, Zuordnung U01 ↔ B02/B07. **Die Änderung selbst ist nicht gespielt:** Es fehlt ein einplanbares MA-Testkonto mit fernem Wohnort (dieselbe Blockade wie K29/K0304) | **offen** (blockiert) |

## Stand

- 30.10.2026 ~19:05Z: **19 Punkte · GRÜN 17 · ROT 0 · FRAGE 1 (K17.8 ✓ QCM, Umsetzung LOS-A2) · offen 1 (K17.19, blockiert).** Bank 19/19, Schirm 18 von 19 gespielt.

## Hinweise ohne Befund

- Grammatik in der Übersicht: „Vertrag endet in 1 Tagen (2026-10-31)“.
- Die Staging-Daten sind teils widersprüchlich, etwa Verträge mit „kündbar bis 2026-09-01“ bei Laufzeit 2026-10-01 → 2026-10-01 (BE-Probe). Das sind Testdaten, kein Code.
