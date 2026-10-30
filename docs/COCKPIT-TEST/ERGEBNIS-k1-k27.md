# ERGEBNIS · K1-COCKPIT-24 · Kapitel 27 „Interne Bewertung und Stellungnahmen“ (Schirm-Teil)

- **Basis:** r363 `ad11ace5f`. **Staging:** `josan-app-staging.josan-cockpit.workers.dev`, gespielt am 30.10.2026 ~20:45–21:20Z.
- **Katalog und Bänke übernommen** aus `test/cockpit-k4-k27` @ `9d403167a` (`docs/COCKPIT-TEST/K4-K27-KATALOG.md`).
- **Bänke:** `src/__tests__/cockpit-k27/k27-bewertung-logik.test.js`, `k27-bewertung-pglite.test.js` (Kopien). **23 grün, 1 erwartet rot** (`it.fails` K27.4r), EXIT=0, `--pool=forks --maxWorkers=1`.
- **Schirm:** Playwright, ein Browser. Konten: `p-rolle-einsatzleiter`, `-qm` (1440), `-mitarbeiter` (390).
  - Nur gelesen: Regel-Panel geöffnet und mit „Abbrechen“ verlassen, keinen Vorschlag entschieden, keinen Punkt gebucht.
  - Netzantworten nur gezählt. Fotos lokal unter `k1c24/shots/`, nicht eingecheckt.
- **Stand Staging:** Die Noten-Übersicht zeigt „★ Noch keine Bewertungen.“ Es gibt 3 offene Stellungnahmen, 3 offene Schuldfragen und 1 offenen Notenvorschlag.
- **QCM:** K27.3b → a) Knopf behalten, Beschreibung korrigieren. K27.4b → a) Krankheit und Firmenstorno zählen nicht. K27.6b → a) auch am Server prüfen. K27.15b → a) am Server rechnen, Maßstab nicht mehr senden. Die letzten drei setzt LOS-NB1 um, das ist noch offen.

## Ergebnis: 22 Punkte · GRÜN 15 · ROT 1 · FRAGE 3 (✓ QCM, Umsetzung offen) · offen 3

| K27.n | Erwartung | Bank | Schirm (Staging) | Foto | Ergebnis |
|---|---|---|---|---|---|
| K27.1 | Note 0–100 aus Ereignissen | grün | Regel-Panel: Startwert 100, Stufe „gut“ ab 80, „mittel“ ab 60, Abzüge je Ereignis. Ohne Ereignis zeigt die Übersicht „Noch keine Bewertungen“, nicht 100 und nicht 0. | `k27-el-regeln-1440.png`, `k27-el-notation-1440.png` | GRÜN |
| K27.2 | Manuelle Sternebewertung daneben | grün | Noten-Übersicht mit eigener Zeile „☆ Noch keine Bewertungen“, getrennt von der objektiven Note. | `k27-el-notation-1440.png` | GRÜN |
| K27.3 | Regelquellen je nach Aktivierung | grün | Panel „Was ein Verstoß kostet“: Stellungnahme −5, LN abgelehnt −3, LN verspätet −3, Tankbeleg fehlt −2, Dokument verspätet −2, Pünktlichkeit (Bonus 1, Toleranz 5 min, leicht −2, stark −5). Jede Quelle hat ihren eigenen Schalter (`true`). | `k27-el-regeln-1440.png` | GRÜN |
| K27.3b | (QCM: Knopf bleibt, Beschreibung korrigieren) | grün | Die Knöpfe „📄 LN verspätet −3“, „⛽ Tankbeleg fehlt −2“ und „🗂 Dokument spät −2“ sind da. Die Bestätigungsquote steht nur in der Formel, wie im QCM entschieden. Offen ist nur der Doku-Text. | `k27-el-notation-1440.png` | GRÜN (FRAGE ✓ durch QCM) |
| K27.4 | Quellen und Gewichtung einstellbar | grün | Alle Gewichte sind Zahlenfelder, die Schalter sind änderbar, „Speichern“ und „Abbrechen“ sind da. Nicht gespeichert. Die Abweisung eines positiven Werts deckt die Bank. | `k27-el-regeln-1440.png` | GRÜN |
| K27.4r | … auch für den Schichtausfall | `it.fails` | **ROT bleibt.** Das Panel hat keine Quelle „Schichtausfall“, obwohl `durchfuehrung/repository.js:425-433` fest −5 als „manuell“ bucht. Nicht gespielt, weil das einer Person −5 eintragen würde. | `k27-el-regeln-1440.png` | **ROT** |
| K27.4b | (Ist) Gründe des Ausfalls | grün | QCM: Krankheit und Firmenstorno zählen nicht, Ersatz ist noch zu entscheiden. Umsetzung in LOS-NB1 offen. | – | FRAGE ✓ (QCM K27.4b) |
| K27.5 | Ereignis behält Wirkung bei neuem Maßstab | grün | Panel-Hinweis: „Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten ihren Wert.“ | `k27-el-regeln-1440.png` | GRÜN |
| K27.6 | Korrektur mit eigenem Recht und Begründung | grün | Im Verlauf eines Falls steht die Rücknahme mit Grund und Autor: „Korrektur-Tür geschlossen, die Feststellung wird zurückgenommen · … (chefin, 07.10.26)“. Keine eigene Korrektur gespielt, weil es keine Notenpunkte gibt. | `k27-el-notation-1440.png` | GRÜN |
| K27.6b | (Ist) Korrekturrecht am Server | grün | QCM: auch am Server prüfen. Umsetzung in LOS-NB1 offen (Server, am Schirm n/a). | – | FRAGE ✓ (QCM K27.6b) |
| K27.7 | Check-in → erst Vorschlag | grün | „⚖ Notenpunkt vorgeschlagen (1) · Vorgeschlagen“ mit Annehmen/Ablehnen. Die Noten-Übersicht bleibt leer, der Vorschlag ändert also keine Note. Den Check-in selbst konnte ich nicht spielen (MA ohne Schicht). | `k27-el-vorschlag-1440.png` | GRÜN |
| K27.8 | Belastende Entscheidung braucht Begründung | grün | Ohne Begründung ist „✓ Annehmen“ `disabled`, „✕ Ablehnen“ nicht. | `k27-el-vorschlag-1440.png` | GRÜN |
| K27.9 | Anwesenheit allein → keine Bewertung | grün | **Blockiert:** Ein doppelter Check-in braucht eine Schicht des MA-Testkontos. | – | offen |
| K27.10 | Nennung ≠ Verschulden | grün | „Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden.“ 3 Fälle stehen auf „SCHULDFRAGE OFFEN“, die Noten-Übersicht ist leer. | `k27-el-notation-1440.png` | GRÜN |
| K27.11 | MA antwortet am Telefon | grün | **Blockiert:** `p-rolle-mitarbeiter` ist in keiner Stellungnahme genannt. MA › Anträge zeigt keine Stellungnahme. | `k27-ma-antraege-390.png` | offen |
| K27.12 | Antwort bleibt in Originalsprache | grün | Blockiert wie K27.11. | – | offen |
| K27.13 | Begründete Entscheidung, umkehrbar | grün | Jeder Fall hat „⚖ Schuldfrage entscheiden“. Die Rücknahme mit Grund steht im Fall (siehe K27.6). Die −5 bei „verschuldet“ deckt die Bank. | `k27-el-notation-1440.png` | GRÜN |
| K27.14 | MA sieht nur eigene Stellungnahmen | grün | MA › Anträge: keine fremden Fälle. In der MA-Projektion von `state:notation` stehen 0 Stellungnahmen und 0 fremde Antworten. | `k27-ma-antraege-390.png` | GRÜN |
| K27.15 | MA lädt keine interne Note | grün | MA-Projektion: kein `bewertungEreignisse`, kein `regelnVerlauf`, kein Bericht, keine Schuldfrage (gezählt). | – | GRÜN |
| K27.15b | (Ist) Maßstab in der MA-Sicht | grün | Die MA-Projektion trägt weiterhin `regeln`. QCM: am Server rechnen, nicht mehr senden. Umsetzung in LOS-NB1 offen. | – | FRAGE ✓ (QCM K27.15b) |
| K27.15c | MA liest/schreibt nicht den ganzen Speicher | grün | Server, am Schirm n/a. Die MA-App liest `state:notation` nur als Projektion. | – | GRÜN (Schirm n/a) |
| K27.16 | Berechtigte Büroprofile verfolgen Fälle | grün | QM hat das Menü „Notation & Stellungnahme“ und sieht 3 offene Stellungnahmen und 3 offene Schuldfragen. | `k27-qm-notation-1440.png` | GRÜN |

## FEHLER-Fall (an K1-MONTAGE und FEHLER-1)
- **K27.4r:** Noch kein Fix-Zweig. Der Schichtausfall bucht fest −5 „manuell“, ohne Regelquelle und ohne Schalter.
  - Laut QCM K27.4b zählen Krankheit und Firmenstorno gar nicht. Der Fix gehört deshalb zu LOS-NB1: neue Quelle `schicht_ausfall` im Regel-Panel, Gründe nach QCM.

## Blockade
- **K27.9, K27.11, K27.12** brauchen ein MA-Testkonto mit Schicht (Check-in) bzw. eine Stellungnahme, in der es genannt ist.
