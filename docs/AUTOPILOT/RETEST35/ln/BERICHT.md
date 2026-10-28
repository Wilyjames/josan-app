# RETEST 3.5 · Kreislauf 1 „LN“ · Ziel-SHA 6553202c3 · 28.10.2026

Staging: https://josan-app-staging.josan-cockpit.workers.dev — helles Thema, Desktop 1280 / Telefon 390.
Konten: lnb = p-rolle-lnb, teamleiter = p-rolle-teamleiter, mitarbeiter = p-vt2609-m01 (Jonas Weber).

## 0 · Version
Staging liefert `/assets/index-DJD5nVPU.js`; ein lokaler `vite build` von 6553202c3 erzeugt **denselben** Dateinamen (Inhalts-Hash) → Staging = 6553202c3.
Die Worker-Versions-ID 491b1039 ist von außen nicht sichtbar (kein Header, kein Text im Bundle); nicht geprüft.

## Schritte
| # | Rolle | Schritt | Erwartet | Gesehen | Beleg |
|---|---|---|---|---|---|
| 1 | mitarbeiter (390) | LN einreichen, KW40 Do 01.10.26, VT2609-B05 Darmstadt, Datei RETEST35-LN-m01-B05-2026-10-01.pdf | Upload angenommen, Karte zeigt LN | Toast „LN hochgeladen — Danke!“, Karte „📄 LN: HOCHGELADEN ✓“ | 01-ma-390-einreichen-dialog.png, 02-ma-390-nach-einreichen.png |
| 2 | lnb (1280) | prüfen: Box auf der LN-Tafel | Box zeigt die Einreichung und welchen LN „Vorschlag akzeptieren“ annimmt | „Neueste Einreichung: Quelle 👷 Mitarbeiter · Jonas Weber · 10:57 · 📄 RETEST35-…pdf · Diesen LN akzeptiert …“, Kopf „ZU PRÜFEN 1“ | 03-lnb-1280-tafel-box-vorher.png |
| 3 | teamleiter (1280) | prüfen: dieselbe Box | dieselbe Lesung | identisch zu Schritt 2 | 04-teamleiter-1280-tafel-box.png |
| 4 | lnb (1280 / 390) | Reiter-Zahlen | jede Pastille nennt, was sie zählt | title = aria-label: „34 Baustellen ohne LN in dieser Woche“, „52 Rechnungen zu bestätigen“, „2 Tankbelege ohne Zuordnung“ (1280 und 390) | 03-…, 08-lnb-390-tafel-box.png |
| 5 | lnb (1280) | LN-Postfach vor dem Akzeptieren | Status = Tafel | B05 Darmstadt 01.10.26 „EMPFANGEN — ZU PRÜFEN · PRÜFUNG DURCH DEN MANAGER STEHT AUS“ ↔ Tafel „⏳ EINGEREICHT“, Vorschlag offen | 05-lnb-1280-postfach.png |
| 6 | lnb (1280) | „✓ Vorschlag akzeptieren“ (L4) | sofortige Reaktion, gesperrt, kehrt allein zurück | nach **7 ms** „⏳ Wird bestätigt …“, disabled, aria-busy=true; nach 1 226 ms zurück auf „✓ Vorschlag akzeptieren“ | 06-lnb-1280-akzeptieren-150ms.png |
| 6b | lnb (1280) | Ergebnis des Akzeptierens | LN angenommen | **abgelehnt**: Toast „Der Monat 2026-10 ist geschlossen. Monat wieder öffnen“; Box unverändert | 07-lnb-1280-nach-akzeptieren.png |
| 7 | lnb (1280 / 390) | LN-Postfach nach der Ablehnung | Status = Tafel | weiterhin „EMPFANGEN — ZU PRÜFEN“ ↔ Tafel Vorschlag offen: übereinstimmend | 09-lnb-1280-postfach.png, 10-lnb-390-postfach.png |

## Befunde
- **B1 (Datenzustand + App):** Oktober 2026 ist im Staging geschlossen. Der Mitarbeiter kann trotzdem einen LN für 01.10. hochladen (Toast „Danke!“, kein Hinweis), das LN-Management kann ihn dann nicht annehmen → der LN bleibt hängen. Der Knopf „hochladen“ und `upLn` (src/legacy/App.jsx ~21080 / 20516) prüfen `abschlussRepository.istGeschlossen` nicht, „digital erfasst“ und „entfernen“ daneben schon.
- **Nicht geprüft:** Der Erfolgsweg von „Vorschlag akzeptieren“ und „Postfach = Tafel nach Annahme“. Dafür bräuchte es einen offenen Monat (oder „Monat wieder öffnen“, das nicht zu diesem Kreislauf gehört). Die einzige offene Schicht von m01 (26.11.) ist künftig und nicht freigegeben; dort wurde kein LN angelegt.
- Beobachtung: Das LN-Postfach zeigt „Diese Lesung ist unvollständig: Dokumente — nicht gemessen“ — **berichtigt 28.10:** nicht dauerhaft, sondern 1,7–2,1 s, solange `state:dokumente` (2 MB) lädt; das „dauerhaft (30 s gewartet)“ war ein Fehler meines Skripts (`/nicht gemessen/` traf auch die „NICHT GEMESSEN“-Chips der Dossiers). Weiter kennzeichnet es den per App hochgeladenen LN als „PAPIER · KLASSISCHER ABLAUF“, während die Tafel „Quelle: Mitarbeiter“ sagt.

Angelegt: 1 LN-Einreichung (Datei RETEST35-LN-m01-B05-2026-10-01.pdf, m01, B05 Darmstadt, 01.10.26). Nichts gelöscht.
