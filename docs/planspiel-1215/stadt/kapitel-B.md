# Kapitel B — Turm, Ring, Organe, Hände (Agent B, 15.12.)

Quelle : `VIVANT-1215.md` (v3) Kap. 1, 2, 5, 7, 8, 14, Anhang, §F. Datei : `schicht-kern.js`, `motor-kern.json`.
Status : **bewegt** = programmiert (Code geprüft), **gestrichelt** = im Konzept, noch nicht programmiert, **fehlt** = nicht gezeichnet (Grund).
Jedes id unten hat `info().kapitel / ebene / programmiert / oeffnen`, `warum(id)`, `verlauf(id)` ; `innen()` für Turm, Ring-Stationen, Pavillons, Hände.

## Kap. 1 — Die Idee
| Punkt | ids | Status |
|---|---|---|
| Der Turm ist der Zwilling-Regler | `zw.tuerme`, `zw.kompass`, `zw.netz` | bewegt |
| Der Turm atmet mit dem Motor (Welle je Lauf) | `motor.uhr` (Welle am Fuß + Leuchten der Türme im Takt der Uhr) | bewegt (Takt pg_cron 15 Min. ; letzter Lauf : nicht gelesen) |
| Eine Schleife, Profile, Module, Organe, Karten, Ausbreitung, Regler | andere Schichten (Kette, Netz) + `org.*`, `aus.*`, `sicht.regler` | bewegt |

## Kap. 2 — Der Regelkreis (Ring, 6 Stationen)
| Punkt | ids | Status |
|---|---|---|
| Ring um den Turm, Soll → Σ → Regler → Stellglieder → Unternehmen → Ist | `ring`, `ring.soll`, `ring.sigma`, `ring.regler`, `ring.stell`, `ring.unternehmen`, `ring.ist` | bewegt (goldene Lichter) |
| Rückweg über den Beobachter | `ring.beobachter`, `rk.beobachter` | bewegt, blau gestrichelt + durchsichtige Stunden (= geschätzt) |
| Σ : Abweichung, Farbe | `ring.sigma` (69 Std. aus `A.kette().luecke`) | bewegt |
| Σ : Tendenzpfeil | `ring.sigma` | grau : „nicht gemessen“ (nur eine Woche Übungswelt) |
| Σ : Prognose | `ring.sigma` | gestrichelt (Konzeptvorgabe) |
| Störungen = blaue gestrichelte Blitze von außen | `rk.stoerung`, `stoer.*` | bewegt |
| Vorsteuerung (Störung → Regler, vor dem Ist) | `rk.vorsteuerung` | bewegt, teilweise (Sofort-Vorhersage fehlt im Code) |
| Geschätzte Stunden durchsichtig | `ring.beobachter`, `rk.beobachter` | bewegt |
| Soll-Treppe, Vergleich, Hebel, Alarm | `rk.ziel`, `soll.rang.*`, `rk.vergleich`, `rk.hebel`, `rk.alarm` | bewegt (schon vorher da) |
| 4 Regeln auf der Kette | Agent A | — |

## Kap. 5 — 12 Fähigkeiten
| Punkt | ids | Status |
|---|---|---|
| 12 Lichter am Turm | `faehig.1` … `faehig.12` | bewegt (an / zum Teil) |
| Optimieren | `faehig.8` | gestrichelt (kein Optimierer im Code) |
| Ungewöhnliches erkennen | `faehig.5` | gestrichelt (stadt.json : „nein“) |
| Rest von Vorhersehen | `faehig.4` | gestrichelter Halo um ein orangenes Licht |
| Zwilling-Band, Wirkung vorab, nach Wirkung sortiert | Agent E (Seite) | — |

## Kap. 7 — Organe und Anschlüsse
| Punkt | ids | Status |
|---|---|---|
| 7 Pavillons mit ihren echten Bausteinen als Fenster | `org.sinne`, `org.voraus`, `org.vorschlag`, `org.sim`, `org.haende`, `org.gedaechtnis`, `org.stimme`, 184 `as.*` | bewegt |
| Zwei Welten = Zwillingstürme, Anschluss 1 | `anschl.1` | **bewegt, voll** : im Code an (zustand.js, zwilling:ein_zustand_1213). Das Konzept wollte gestrichelt : der Code gilt. |
| 7 Brücken (voll wenn fertig, sonst halb gestrichelt) | `anschl.1` … `anschl.7` (zwischen den Türmen + Bogen jedes Pavillons zum Turm) | 1 und 3 voll ; 2, 4, 5, 6, 7 halb gestrichelt |
| Isolierte Assistenten ohne Draht | `as.*` mit `programmiert: false` | gestrichelt, kein Draht ; verbundene haben Draht (voll / gestrichelt bei „teilweise“) |
| Ungelesene Gedächtnisse = Draht durchgeschnitten | `org.gedaechtnis`, `as.J18 J19 S9 S2 P4 U4 N12` | gestrichelt (durchgeschnittener grauer Draht) |
| Simulatoren mehrfach | `org.sim`, `as.J7 P6 P9 K2 PJ4 PR5 KS7` | gestrichelt |
| „heute / verbunden“ beim Überfahren | `info().fakten` von `org.*` und `as.*` | bewegt |
| Feder der KI neben der Stimme (formuliert nur um) | `ki.feder` | bewegt (bewusst außerhalb, hinter smart.kein_modell) |

## Kap. 8 — Vorbilder
ch.8 = Vorbilder, nicht dargestellt (Entscheidung REPRISE : kein Name, kein Logo). Die Verhaltensweisen bleiben dort, wo sie hingehören : Beobachter (`rk.beobachter`, `ring.beobachter`), Fahrkarten-Optionen (`aus.*.*`), eine Hand für Simulation und Ausführung (`org.sim`, E-0033 zum Teil).

## Kap. 14 — Autonomie je Aktion
| Punkt | ids | Status |
|---|---|---|
| Jede Hand trägt eine Lehre mit 5 Kerben | `hand.<Katalogzeile>` (16 Zeilen = 18 Aufträge + Dauerauftrag), `ap.<domäne>` (8 Autopilot-Domänen) | bewegt : gold bis Startstufe, grün = Stufe, ab der sie handelt |
| Kerbe 5 | `auto.5` | gestrichelt (nur 3 Zeilen, sonst Refus 0A000) |
| Netz-Entsprechung (0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch, 3 Auto, Ja) | `info().fakten` jeder Hand | bewegt (Migration 20261213140000) |
| Verlauf : Ausführungen, Korrekturen, Fehler | `hand.*`, `ap.*`, `auto.verlauf` | „nicht gemessen“ (zwilling_autonomie_messung ist in der Übungswelt leer) |
| Heutige Stufe | `hand.*`, `ap.*` | „nicht gelesen“ (kommt vom Server) |
| Spur jeder Aktion im Gedächtnis | `hand.spur` | bewegt (zwilling_eine_hand_spur) |
| Lohn | `hand.0b90588354` | grau, ohne Link, Stufe 1 |
| Lexoffice nie automatisch | `ap.geld` (rotes Schloss) | bewegt (Schutz) |

## Anhang — Katalog
| Punkt | ids | Status |
|---|---|---|
| Beim Überfahren einer Hand : Bereich, Modul, Fenster, Entscheidung/Aktion, Auslöser, wer heute, Zielprofile, Wahl der Inhaberin / Vorschlag | `hand.*` | bewegt — Wortlaut aus KATALOG-1213.json (16 Zeilen in der Schicht, weil der Adapter nur Zählungen liefert) |
| 1535 Zeilen | `kat`, `kat.dom.*` (Instancing) | bewegt (schon vorher) ; Hände gruppiert, nicht 1535 Objekte |

## §F — Klicks
| Klick | innen() | Öffnen |
|---|---|---|
| Turm `zw.tuerme` / `ring` | großer Ring + Tafel : Gesamt-Soll, Σ, 12 Fähigkeiten, letzter Motor-Lauf (nicht gelesen) | Lage › Leitstand |
| `ring.soll` | goldene Fäden zu g1…g7 mit Startwerten | Zwilling-Steuerung › Ziele |
| `ring.sigma` | Abweichung, Engpass, Tendenz (nicht gemessen) | Lage › Leitstand |
| `ring.regler` | 10 Reiter (Stellschrauben) | Zwilling-Steuerung |
| `ring.stell` | Fäden zu allen aktiven Händen | Zwilling-Steuerung › Selbstständigkeit |
| `ring.ist` | Messung und Stand je Glied | Zwilling-Steuerung › Glieder |
| Pavillon `org.*` | Fenster aller Bausteine + Brücke zum Turm | Lage › Zwilling |
| Hand `hand.*`, `ap.*` | Zeile, Lehre, Verlauf | Josan-Assistent · Auftrag / Selbstständigkeit (Lohn : nichts) |

## Inventar (PRUEFUNG.md §7, kern)
Die E-ids stehen in `info().fakten` unter „Inventar E-…“ (Tabelle `INV` in `schicht-kern.js`). Nicht gezeichnet, nur genannt : E-0005 (Soll-Kaskade, Agent D), E-0015 (Gewicht je Profil), E-0022 (Weg einer Schicht), E-0067 (Totzeit je Geschwindigkeit), E-0071, E-0072…E-0080 (Fristen : Agent D / Reiter Fristen), E-0091 und E-0057 (noch nicht programmiert).
