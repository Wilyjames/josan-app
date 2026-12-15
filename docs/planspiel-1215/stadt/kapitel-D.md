# Kapitel D — Zeit, vier Geschwindigkeiten, Blicke, Montagmorgen (Kap. 12, 15, 16 und §F)

Agent D · Dateien : `schicht-zeit.js`, `motor-zeit.json`, `schicht-wechsel.js` (nur `info()` : kapitel / ebene / programmiert).
Statut : **bewegt** = im Code programmiert, bewegt sich · **gestrichelt** = im Konzept, noch nicht programmiert · **fehlt** = nicht gezeichnet (Grund).
Alle Status wurden im Code geprüft (Pfad in `info().datei` / `funktion`).

## Kap. 12 — Die vier Geschwindigkeiten, das Lernen, der Alarm

| Punkt des Konzepts | Ids | Statut |
|---|---|---|
| 4 Geschwindigkeiten = 4 Zooms (Unternehmen · Monat, Projekt · Woche, Profil · Tag, Schicht · Stunde) | `zeit.v.unternehmen`, `zeit.v.projekt`, `zeit.v.profil`, `zeit.v.schicht` (Ringe am Takt-Turm) ; `zeit.zoom.*` (vier Eck-Rahmen in der Stadt : ganze Stadt · Linie der Baustelle B · Gebäude Einsatzleitung · Zug einer Schicht) ; `zeit.achse` | bewegt (q5t7/tempo.js, Schlüssel `zwilling:q5_t7_1213`) |
| Jeder Zoom zeigt Rhythmus und Totzeit | Etiketten der Ringe und der Rahmen (Totzeit = grauer Bogen) | bewegt ; die Totzeit selbst : nicht gemessen (grau) |
| Alte Zoom-Stufen → Geschwindigkeit | `ZS.TEMPO[i].stufen` : Stadt = 1, Baustelle = 2, Gebäude = 3, Zugfahrt und Stunde = 4 und 5 | — (für Agent E) |
| Der Soll fällt von einer Geschwindigkeit zur nächsten | `zeit.soll.1` (Monat → Woche), `zeit.soll.2` (Woche → Tag), `zeit.soll.3` (Tag → Stunde) | bewegt (`sollKaskade`, Schlüssel q5_t7) |
| Fünfte, langsame Schleife | `rk.lernen` (Schicht Kern, nicht neu gezeichnet) ; mein Band `zeit.lernband` vom Monats-Ring zum Ring | bewegt (`lernenMonat`, `monatsLernen`) ; schlägt vor, entscheidet nicht |
| Alarmkanal direkt zur GF | `rk.alarm` (Schicht Kern) ; bei mir nur ein Schild am Turm, das `rk.alarm` öffnet | bewegt (bei B) — nicht doppelt gezeichnet |

## Kap. 15 — Die drei Blicke und die Einstellung auf einer Seite

| Punkt des Konzepts | Ids / Funktion | Statut |
|---|---|---|
| Blick Leitstand : Kamera auf der Kette, die Kette der Woche und ihr Engpass, 4 Kacheln, Ausnahmen nach Stunden, je Profile + Optionen + Knopf | `ZS.BLICKE.leitstand` (licht : g1–g7, Engpass, `kachel.*`, `aus.n` mit Optionen `aus.n.k`, Zeitregler) | bewegt (ausnahmen.js : nach Stunden sortiert, 2–3 Optionen) |
| „Eine Meldung ohne Aktion wird nicht gezeigt“ | — | gestrichelt im Text : der Code blendet sie nicht aus, er gibt ihr „In die Aufgabenliste“ als Option (ausnahmen.js:82) |
| Zeitregler : eine Woche nachspielen oder die Vorschau | `zeit.regler`, `zeit.vorwoche`, `zeit.woche`, `zeit.naechste` | bewegt |
| Blick Mein Zwilling : Kamera auf ein Gebäude, Ziele, Gewicht, höchstens 3 Aktionen | `ZS.BLICKE.mein` (licht : `prof.p`, `ziel.p.n`, 3 `hebel.p.n`, Vertretung, `matrix.p`) | bewegt |
| Blick Regler : ein Ziel berühren → alle Stellschrauben leuchten | `ZS.reglerZiel(id)` (gN, `ziel.p.n` oder `rk.ziel`) | bewegt |
| … mit der Wirkung auf 4 Wochen (Durchspielen) | `zeit.rueckblick`, `zeit.geist.kw47…50`, `uw.5` | bewegt (rejeuReglage, FristDurchspielen) ; Übungswelt : nicht nachgespielt |
| … Querwirkungen gestrichelt | `zeit.quer` (blau gestrichelt vom Engpass zu den nächsten Gliedern, Unterkunft, LV) | gestrichelt (Raten gemessen in lernen.js#querwirkung, Wirkung einer Einstellung nicht durchgerechnet) |
| Einstellung auf einer Seite : Träger, Vertretung, Ziele, Stufe je Profil | `matrix`, `matrix.<profil>` (15 Zeilen, Südost) ; `ZS.matrixZeile(p)` für den Hover im Zoom Unternehmen ; `innen(matrix.p)` legt die Zeile über das Gebäude | bewegt (Regler › Übersicht, EineSeite) ; Träger : gezählt, in der Übungswelt nicht gelesen ; Stufe : je Katalogzeile (Start 1–2, Lohn 1) |
| Hover der Matrix direkt auf `prof.*` | — | fehlt bei mir : `prof.*` gehört Agent A, der Tooltip Agent E (`ZS.matrixZeile` ist bereit) |

## Kap. 16 — Der Montagmorgen

Szenario `montag` (« Montag 05:40 → 05:52 (Kap. 16) »), genau die Tabelle des Konzepts. Knopf `zeit.montag` (▶ auf dem Zeitband, Mo 14.12.).

| Zeit | Ids | Statut |
|---|---|---|
| 05:40 Krankmeldung in der Mitarbeiter-App, Baustelle B (erfunden), Blitz, Licht zum Turm | `prof.mitarbeiter`, `kat.dom.terrain`, `bs.B`, `stoer.krank`, `ev.krank` ; blitz + signal | bewegt (impakt.js#abwesenheitsImpakt) |
| 05:40 Wirkung : Zug rot vor Bestätigt, LN-Wagen orange, Fahrgemeinschaft, Bett frei, Lohn erhält die Abwesenheit | `g3`, `luecke.g3`, `g5`, `bed.fahrt`, `bed.unterkunft`, `prof.lohn` (grau) ; `zustand` | bewegt (LN : Schlüssel q6_konzept) ; Lohn grau, ohne Link |
| 05:41 drei Geisterzüge am Bahnsteig der Einsatzleitung, bestätigte Schichten mit Schloss | `zeit.montag.ersatz` (nur bei diesem Schritt sichtbar), `kette.abwesenheit`, `rk.vorsteuerung` | bewegt (ersatzFuerAusfall, ersatzKandidaten ≤ 3) |
| 05:43 eine einzige Karte, Option A | karte `zw.tuerme` → `prof.einsatzleiter`, `aus.1.*` | gestrichelt im Text : die *eine* Karte ist Konzept ; im Code : Ausnahme mit 2–3 Optionen |
| 05:44 alles zugleich nach Ja | hand `kette.abwesenheit.1`, karten an Ersatz, Fahrgemeinschaft, Unterkunft ; hand `g5` gestrichelt | bewegt ; LN nachtragen : gestrichelt |
| 05:52 Bestätigung, grün, Gedächtnis, fünfte Schleife | signal `kette.abwesenheit.2`, `g3` → ok, `org.gedaechtnis`, `rk.lernen`, `zeit.lernband` | bewegt (grün erst bei der nächsten Messung) |

Das Szenario `kette.montag0540` der Kette (Agent A) doppelt diesen Morgen mit anderen Schritten : **zurückziehen** empfohlen.

## §F — ein Punkt der Zeitleiste

| Punkt | Ids | Statut |
|---|---|---|
| Vorwoche | `ZS.ZEITPUNKTE.vorwoche` (KW 50, Geisterzug, Übungswelt) | bewegt (Übung mit der Vorwoche) |
| Rückblick / Durchspielen | `ZS.ZEITPUNKTE.rueckblick` | bewegt |
| diese Woche / nächste Woche | `ZS.ZEITPUNKTE.woche`, `.naechste` | bewegt |
| ▶ spielt den Montag | `ZS.ZEITPUNKTE.montag = { szenario: "montag" }` | bewegt (Übungswelt, nichts übernommen) |

## Dazu (Prüfstand, Liste „zeit“)

- 31 Phasen : Leitern am Boden in der Südost-Ecke (`zeit.ph.*`, `zeit.leiter`, Ebene Umsetzung) — Netz-Etappen 0–8 (fertig), Audits + Nachhol-Schichten 13.12. (fertig / teilweise), Planspiel 0–D (B–D gestrichelt), „später“ (gestrichelt).
- Szenarien S-011, S-015, S-017, S-019, S-021 als `s011` … `s021` ; `blicke` (die drei Blicke nacheinander).
- Hierarchien EB-01, 02, 04–08 und die Elemente E-07xx in den `fakten` (Spalte „Inventar“).
- Gesten : `warum`, `verlauf`, `undWenn`, `innen` für meine Ids.
