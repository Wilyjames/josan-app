# ERGEBNIS · K1-COCKPIT-24 · Kapitel 26 „Datenschutz und verlässliche Interpretation“ (Schirm-Teil)

- **Basis:** r363 `ad11ace5f`. **Staging:** `josan-app-staging.josan-cockpit.workers.dev`, gespielt am 30.10.2026 ~20:35–21:05Z.
- **Katalog und Bänke übernommen** aus `test/cockpit-k4-k26` @ `0be997def` (`docs/COCKPIT-TEST/K4-K26-KATALOG.md`).
- **Bänke:** `src/__tests__/cockpit-k26/k26-datenschutz-pglite.test.js`, `k26-interpretation.test.js` (Kopien). **15 grün, 1 erwartet rot** (`it.fails` K26.7c), EXIT=0, `--pool=forks --maxWorkers=1`.
- **Schirm:** Playwright, ein Browser.
  - Konten: `p-rolle-master`, `-statistiker`, `-material`, `-qm`, `-chefin`, `-projektmanager` (1440), `-lohn` und `-mitarbeiter` (390).
  - Nur gelesen. Netzantworten wurden nur gezählt, kein Inhalt ausgegeben. Fotos lokal unter `k1c24/shots/`, nicht eingecheckt.
- **QCM:** K26.7d → a) nur Zusammenfassung ohne Detail je Person (LOS-NB1). K26.7e → a) Notfallkontakt auf die Liste aus K09.19 begrenzen (LOS-PA1). Beide werden noch umgesetzt.

## Ergebnis: 17 Punkte · GRÜN 13 · ROT 1 · FRAGE 2 (beide ✓ QCM, Umsetzung offen) · offen 1

| K26.n | Erwartung | Bank | Schirm (Staging) | Foto | Ergebnis |
|---|---|---|---|---|---|
| K26.1 | Konten und Profile steuern den Zugang | grün | Lohn (390) landet auf der Lage und hat das Menü VERWALTUNG › Lohn, Lohnabrechnungen, Lohn-Monat, Stundenlöhne. Material und Statistik haben diese Einträge nicht. Ein Konto zu deaktivieren habe ich nicht gespielt, weil die Testkonten gemeinsam genutzt werden. Diese Hälfte deckt die Bank. | `k26-lohn-menue-390.png` | GRÜN |
| K26.2 | Rollenmatrix nach Bereichen | grün | Master › Stammdaten › „ALLE RECHTE — LESEN, SCHREIBEN, MENÜS, SONDERRECHTE“: je Rolle getrennte Gruppen „Lesen/Schreiben/Menüs/Sonderrechte · Planung, Lohn, Personal & Kosten, Fuhrpark, Kraftstoff, Unterkunft & Fahrten …“ (Teamleiter: 174/309 Rechte). | `k26-master-rechte-1440.png` | GRÜN |
| K26.3 | Übersicht ≠ Schreibrecht | grün | Statistiker › Wochenplan zeigt den Plan mit dem Band „🔒 Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt.“ Im Rechte-Schirm hat der Teamleiter „Lesen · Planung 9/10“, aber „Schreiben · Planung 0/3“. | `k26-stat-wochenplan-1440.png` | GRÜN |
| K26.4 | Backend-Regeln ergänzen die Oberfläche | grün | Am Schirm nicht sichtbar (Server). Material liest `state:notation` und `state:verwaltung` über `app_state_eigen_lesen` bzw. `kv_tabellen_lesen` (Projektion), nicht `app_state` im Ganzen. | – | GRÜN (Schirm n/a) |
| K26.5 | MA-Zugang auf eigene Arbeit zugeschnitten | grün | MA › Profil: eigene Daten, „Meine Lohnabrechnungen“, eigene Verfügbarkeit. Keine fremden Akten sichtbar. | `k26-ma-profil-390.png` | GRÜN |
| K26.6 | Schichtzuordnung ≠ Einsicht in fremde Akten | grün | **Blockiert:** `p-rolle-mitarbeiter` hat keine gemeinsame Schicht. Chat › Schichten zeigt keine Kollegen und keinen `tel:`-Link. | `k26-ma-chat-390.png` | offen |
| K26.7a | Medizinische Unterlagen geschützt | grün | Material › Datencenter: nur Ausgangsdokumente und Baustellen-Fotos, keine Personal- oder AU-Dateien. | `k26-material-datencenter-1440.png` | GRÜN |
| K26.7b | Bewertung, Vergütung, Gesundheit getrennt | grün | Rechte-Schirm: „Beträge, Sätze und Gesundheit kommen nie über ‚Lesen‘ — eigener Schalter oben.“ Notation-Kopf (GF): „Nur für Disposition & Leitung sichtbar — nie für den Mitarbeiter (§3.4 DSGVO).“ | `k26-master-rechte-1440.png`, `k26-gf-notation-1440.png` | GRÜN |
| K26.7c | Bewertung nur im passenden Kontext | `it.fails` | **ROT, am Schirm bestätigt.** Material (ohne Menü Notation) lädt im Wochenplan `state:notation` über `kv_tabellen_lesen`. In der Antwort stehen 3 Stellungnahmen, davon 1 mit Bericht (`text`) und 1 mit Schuld-Begründung. Gezählt, nicht ausgegeben. | – | **ROT** |
| K26.7d | (Ist) Notenpunkte je Person für 10 Profile | grün | Material erhielt in dieser Antwort keine `bewertungEreignisse` (0). QCM: nur Zusammenfassung. Umsetzung in LOS-NB1 offen, Nachspiel danach. | – | FRAGE ✓ (QCM K26.7d) |
| K26.7e | (Ist) Notfallkontakte für 15 Büroprofile | grün | Die MA-App verspricht: „Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator.“ Laut Bank liefert der Server ihn heute an alle 15 Büroprofile. QCM: begrenzen. Umsetzung in LOS-PA1 offen. | `k26-ma-profil-390.png` | FRAGE ✓ (QCM K26.7e) |
| K26.8 | Hinweis automatisch, Aufgabe erst nach Übernahme | grün | GF › Meine Aufgaben: „Automatisch aus Anomalien erkannt … Übernehmen, um sie im Kalender zu verfolgen.“ Jeder Vorschlag hat „＋ Übernehmen“ und keinen Träger. Nicht geklickt. | `k26-gf-aufgaben-1440.png` | GRÜN |
| K26.9 | Entscheidung braucht Freigabe | grün | Projektmanager hat kein Menü Entscheidungen. GF › Entscheidungen: 434 offen, davon 324 kritisch, je Fall mit Status „OFFEN“. Getrennte Rechte (Vorschlag/Entscheidung) laut Bank. | `k26-gf-entscheidungen-1440.png` | GRÜN |
| K26.10 | „Nicht gemessen“ ≠ null | grün | GF › Entscheidungen: eigener Filter „nicht gemessen 12“ und „Unvollständig gezählt — mindestens eine Quelle schweigt: dokumente“. Nichts davon wird als 0 gezählt. | `k26-gf-entscheidungen-1440.png` | GRÜN |
| K26.11 | „Datei hochgeladen“ ≠ geprüft | grün | GF › Datencenter: hochgeladene Dateien tragen „● Neu“, nicht „geprüft“ oder „akzeptiert“. | `k26-gf-datencenter-1440.png` | GRÜN |
| K26.12 | Grüne Wirtschaftlichkeit ≠ vollständig | grün | Statistik › Wirtschaft: Das Urteil steht nie allein. Über „Defizit bestätigt“ steht das Band „100 % Datenbild vollständig“, dazu „Wer trägt die Lücke“ mit „Betrag unbekannt — zählt nicht in die Deckung“. Eine Baustelle mit positivem Ergebnis und Lücke habe ich nicht gefunden. Den Fall „Kein Defizit + unzureichend“ deckt die Bank. | `k26-stat-wirtschaft-1440.png` | GRÜN |
| K26.13 | „Maßnahme gemeldet“ ≠ wirksam | grün | QM › Abweichungen & Maßnahmen: „Korrektur gemeldet — Wirksamkeit prüfen“, „Wirksamkeit nicht geprüft“, „Wirksamkeit offen“. Der Fall bleibt offen. | `k26-qm-abweichungen-1440.png` | GRÜN |

## FEHLER-Fall (an K1-MONTAGE und FEHLER-1)
- **K26.7c:** Fix-Zweig `fix/cockpit-k4-k26-notation-projektion` @ `eea145405`, nicht in r363. Nachspiel nach dem Deploy: Material › Wochenplan → Antwort `state:notation` ohne `stellungnahmen.*.text` und ohne `schuldfrage.*.begruendung`.

## Blockade
- **K26.6** braucht zwei MA-Testkonten in derselben Schicht.
