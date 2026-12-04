# Schalter `zwilling:eskalation_1204` — Echte Eskalationsstufen (Los G2)

04.12.2026, M10 (Los G2, Branche `m10/zw-eskalation-1204`, von prod 3ae450df14, fusioniert mit `m3/train13-1204` @05c911c117). Migration
`20261204100050_netz_eskalation.sql` (Bereich 20261204100050–20261204100070), Inverse
`supabase/rollback/20261204100050_netz_eskalation_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`), zusätzlich zu `tagesbericht:netz`; nur der Wert « an » schaltet ein.
Lebt in der Karte « 🧪 Einstellung testen » von Los R (`zwilling:rejeu_reglage_1203`) und in der Karte « Das Netz lernt »
von Los L (`zwilling:lernen_1203`): ohne sie wird nichts montiert.

## Die Eskalationskette — Definition
Für einen Schritt (`ablauf_id`, `nr` 1–8) oder einen ganzen Ablauf (`nr` 0) eine **geordnete** Liste von 1 bis 4 Stufen
`[{ palier: erinnerung | vertretung | leitung | gf, nach_werktagen: 1–60 }]` — Stufen in dieser Reihenfolge, ohne Doppel
(eine fehlende Stufe wird **übersprungen**), Werktage nach der Frist streng steigend. Die Kette des Schritts gilt, sonst die
des Ablaufs, sonst die Leiter von gestern (`netz_motor_werte().paliers`, für alle Schritte gleich).

Der Motor (Phase ⓕ, nur AN): die nächste Stufe = die erste Stufe der Kette über der zuletzt geläuteten; sie läutet, wenn der
Schritt die Frist um `nach_werktagen` Werktage überschritten hat; Kette erschöpft: nichts mehr. Alles andere wie gestern:
höchstens eine Stufe je Schritt und Tag, **dieselbe Geste « erinnern »** (sie läutet: Träger, Vertretung, Leitung, GF — sie
**verschiebt nie den Träger und führt nichts aus**), dieselbe Stufe des Netzes (`netz_motor_stufe`: Lohn / Geld / Schutz ≤ 1,
ein Mensch entscheidet).

**Lohn und Geld.** Ein Schritt (oder ein Ablauf, von dem EIN Schritt es ist), den der geltende Richter `netz_reglage_schutz`
(20261204100040, gelesen, nie verändert) nicht ausdrücklich « frei » einstuft — paie, geld, kunde, extra, neu, unbekannt,
zweifel, ohne_freigabe — darf nur **erinnern** (erinnerung) oder **die Leitung informieren** (leitung). Vertretung und GF
werden dort abgelehnt (22023) beim Übernehmen wie beim Zurücksetzen, und beim Lesen durch den Motor entfernt, falls die
Einstufung sich seitdem geändert hat (im Zweifel: abgelehnt). Keine Lohntabelle wird gelesen.

## Was AN liefert — nur die Leitung
1. **Los L** schlägt die Kette aus der gemessenen Verspätung vor: `verzug = max(1, Median − Frist)` Werktage; Erinnerung nach
   1, Vertretung nach `max(2, verzug)`, Leitung nach `max(Vertretung + 1, 2·verzug)`, Obergrenze 60. Lohn / Geld (Wörter des
   Loses L): nur Erinnerung nach 1. Die Zeile nennt die Tage (« Entwurf (Werktage nach der Frist): Erinnerung 1 → Vertretung 2
   → Leitung 4 »). Der Entwurf (`zwillingEntwurf.js`) trägt die Stufen mit Tagen.
2. **Los R** nimmt den Entwurf als **echte Kette** an (statt des Geste-« erinnern »-Wegs von gestern): Teil
   `EskalationKetteTeil.jsx` — Ablauf, Schritt oder « Ganzer Ablauf », je Stufe ein Haken und die Werktage, « Standard (ohne
   eigene Kette) », « Gilt jetzt ». Die geltenden Ketten (und der Richter je Schritt, damit der Bildschirm ablehnt wie der
   Server) werden beim **Montieren des Teils** gelesen (`netz_eskalation_lesen`, 1 Aufruf), nie beim Rendern des Cockpits.
3. **Simulieren** — im Browser, **kein Aufruf**: der Zwilling spielt das Ablauf zweimal auf den letzten 4 Wochen
   (`netz_zwilling_verlauf(28)`, unter AN mit dem Schlüssel `eskalation` = die geltenden Ketten): geltende Ketten gegen die
   vorgeschlagene (`eskalationKette.js`, Worker wie Los R). Gezeigt: die Differenz von Los R (Gesten, Glocken, Verspätungen),
   dazu die Erinnerungen **je Stufe** alt → neu; « nicht gelesen », wenn Verlauf oder Ketten fehlen — nie « in Ordnung ».
4. **Übernehmen** — die einzige schreibende Geste: `netz_eskalation_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)`,
   **1 Aufruf**. Geschlossene Form `{ art: "eskalation", ablauf_id, nr, wert (Kette | null = ohne eigene Kette), quelle? }`;
   `p_stand` = die beim Simulieren gelesene Version des Schritts (0 = nie eingestellt; inzwischen geändert → **PT409**); ohne
   Simulation → **55000**; unverändert → 22023; Grund 3–300.
5. **Verwerfen** — nichts wird gesendet. **Zurücksetzen** — ein Klick: `netz_eskalation_zurueck(p_version, p_grund)` stellt
   « vorher » als **neue** Version wieder her (PT409, wenn sie nicht mehr gilt; dieselben Schutzregeln).

Die Formular-Form « nom:jours » von Los R (Leiter für alle Abläufe) bleibt unverändert der Weg von gestern.

## Server (20261204100050)
- `netz_eskalation_ketten` (ablauf_id, nr 0–8, kette | null, version, geaendert_am) — `service_role`: select, insert, update.
- `netz_eskalation_versionen` (version, art anwenden / zurueck, ablauf_id, nr, alt, neu, zurueck_auf, quelle, ergebnis, grund
  3–300, geaendert_am, geaendert_von) — `service_role`: select, insert. Beide: RLS an, keine Policy, Klasse « system ».
- RPC (authenticated + service_role, nie anon): `netz_eskalation_lesen()`, `netz_eskalation_anwenden(jsonb, text, int,
  jsonb)`, `netz_eskalation_zurueck(int, text)` — Reihenfolge wie `netz_signal_schwelle_anwenden`: 55000 (Schlüssel AUS)
  zuerst, 42501 (nicht die Leitung), Grund, Simulation (55000), Form / Schutz (22023), PT409.
- Intern (`service_role`): `netz_eskalation_an`, `_leitung`, `_pruefen`, `_schutz`, `_ketten`, `_kanon`, `_garde`.
- **Umdefiniert:** `netz_motor_ticken` (Körper in Kraft 20261202000400) und `netz_zwilling_verlauf` (Körper in Kraft
  20261204100000, Los S-2) — jeweils Byte für Byte + nur Zeilen « -- lot G2 ». Im Motor: der Schlüssel einmal je Lauf gelesen
  (in Tranchen in `netz_perf_lauf.zust` gemerkt), die Ketten beim Eintritt in ⓕ, einmal je Tranche
  (`netz_eskalation_ketten()`; der Richter nur für Ketten mit Vertretung / GF), in ⓕ die Stufe
  und ihre Werktage aus der Kette. Im Verlauf: unter AN der Schlüssel `eskalation`; AUS: die Antwort von gestern.
  `search_path ''`, SECURITY DEFINER, Rechte unverändert, 0 DELETE.

## Zwilling
`reglerSimulation.js` und `reglerSimulationSchnell.js` wenden dieselbe Regel an, **ein** Code: `kettenVon(verlauf)` /
`naechsteStufe(kette, palier)` im Modell, vom schnellen importiert. Ohne `verlauf.eskalation` (Schlüssel AUS, jede Antwort von
gestern): `kettenVon` → null, kein Code-Pfad ändert sich.

## AUS
Die drei RPC antworten 55000 vor jedem Lesen; nichts wird geschrieben. Der Motor und der Verlauf tun, was sie gestern taten
(Ketten in der Tabelle wirken nicht). Die Karten L und R sind Byte für Byte die von gestern (ein Eskalationsentwurf von L
bleibt eine Namensliste, die Los R auf die Geste « erinnern » abbildet); nichts wird gelesen oder aufgerufen.

## Zurück
Schlüssel AUS (sofort: der Motor liest ihn zu Beginn jedes Laufs; ein Lauf in Tranchen endet mit dem Schlüssel seines
Beginns). Inverse: verweigert 55000 unter dem Schlüssel; setzt `netz_motor_ticken` (000400) und `netz_zwilling_verlauf`
(100000) Byte für Byte zurück, entfernt die 10 Funktionen; die beiden Tabellen bleiben (wer, wann, warum). 0 DELETE.

## Bänke
- `src/lib/zwilling/__tests__/zwilling-eskalation-1204-gleich-pglite.test.js` — Motor (PGlite) = alter Zwilling = schneller
  Zwilling unter AN (Kette des Schritts, des Ablaufs, übersprungene Stufen, Ablauf ohne Freigabe → nur Erinnerung / Leitung);
  AUS: die Leiter von gestern auf beiden Seiten; Verlauf AUS = Körper S-2 (md5).
- `src/modules/tagesbericht/__tests__/netz-eskalation-1204-pglite.test.js` — Volumen der Bänke netz-perf: AUS 55000; Körper
  ohne G2-Zeilen = gestern; Lauf AUS (Ketten in der Tabelle) = Basis; AN: nur Schritte mit Kette ändern sich; Lohn / Geld
  gefiltert; Tranchen; Rechte; Formen; Versionen, PT409, Zurücksetzen; Objekte; Inverse hin / zurück; Zeit.
- `src/modules/tagesbericht/__tests__/zwilling-eskalation-1204-karte.test.jsx` — die Karte (AUS: gestern, 0 Aufrufe; AN: 1
  Lesen, Simulieren 0, Übernehmen 1, Verwerfen 0, Zurücksetzen 1; Schutz; 42501; PT409; « nicht gelesen »); Los L.
- `src/modules/tagesbericht/__tests__/zwilling-eskalation-1204-aus.test.jsx` — AUS Byte für Byte (SSR, md5 der Basis).
- `src/modules/tagesbericht/__tests__/zwilling-eskalation-1204-browser.test.js` — Chromium: AUS = Basis (md5 des DOM);
  AN L → R → Simulieren → Verwerfen → Übernehmen → Zurücksetzen, 390 / 1280 × hell / dunkel.

## Messungen
Volumen der Bänke netz-perf (PGlite, nach der Fusion mit train13): 5545 Vorgänge, 510 offen, 15266 Aktionen, 20015
Benachrichtigungen, 13 Abläufe. Lauf `netz_motor_ticken` (ms, bester von 2):

| | Basis (gestern) | AUS (Ketten in der Tabelle) | AN (Ketten mit Vertretung / GF auf allen 13 Abläufen) |
|---|---|---|---|
| Lauf | 743,1 | 751,8 | 979,8 |

- AUS = Basis: dieselben Gesten (273 neu / 263 vorgeschlagen), Ketten in der Tabelle wirken nicht.
- AN: neue Erinnerungen 230 → 156; nur Schritte mit Kette ändern sich; ein Lohn-Ablauf ohne Freigabe behält nur
  Erinnerung / Leitung.
- `netz_eskalation_ketten()` (13 Abläufe, Richter je Schritt): 441,5 ms — schlimmster Fall, einmal je Tranche beim
  Eintritt in ⓕ; ohne Vertretung / GF in den Ketten wird der Richter nicht gerufen.
- RPC: `netz_eskalation_lesen` 425,9 ms (Richter je Schritt, beim Montieren des Teils), `netz_eskalation_anwenden` 43,4 ms.
- Tranchen: Lauf in 3064 Tranchen (Schlüssel nach der 2. ausgeschaltet) endet mit dem Schlüssel seines Beginns.
- Browser: Simulieren im Worker (Zwilling, 28 Tage), kein Aufruf; 390 / 1280 px × hell / dunkel ohne Überlauf, Ziele ≥ 44 px.

## Fragen an M3
1. **Kette von Hand anlegen.** Unter AN führt nur ein Entwurf (Los L, oder eine Namensliste) in die Kette; « Was ändern? »
   bekam keine neue Wahl (die Formular-Form « nom:jours » bleibt die globale Leiter von Los R). Soll « Eskalationskette » eine
   eigene Wahl in « Was ändern? » werden?
2. **Der Richter in der Lesung.** `netz_eskalation_lesen` ruft `netz_reglage_schutz` für jeden Schritt (damit der Bildschirm
   ablehnt wie der Server): ≈ 0,4 s beim Volumen der Bänke. Beim Montieren des Teils, nie beim Rendern — reicht das, oder soll
   der Richter eine Mengenform bekommen (nicht in diesem Los: der Richter wird nicht angefasst)?
3. **Schlimmster Fall des Motors.** Ketten mit Vertretung / GF auf allen 13 Abläufen: der Richter läuft je Schritt in jeder
   Tranche, die ⓕ erreicht — AN-Lauf nahe an 1 s (siehe Messungen). Reicht die Marge, oder soll die Leitung höchstens N
   Abläufe mit Vertretung / GF ketten dürfen?
4. **Los L und die Wörter.** Los L erkennt Lohn / Geld an Wörtern (wie gestern) und schlägt dort nur « Erinnerung nach 1 » vor;
   der Server richtet mit `netz_reglage_schutz` (Weißliste). Weicht beides ab, lehnt die Karte (wie der Server) Vertretung / GF
   ab — der Vorschlag ist dann « nicht freigegeben ». Gewollt so?
