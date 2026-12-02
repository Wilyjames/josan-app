# Schalter `netz:echt_anwenden_1202` — die schriftliche Entscheidung vom 02.12 als Version der Steuerung

02.12.2026, M9 (Los `m9/netz-echt-anwenden`). Migration `20261202000500_netz_echt_anwenden.sql`, Inverse
`supabase/rollback/20261202000500_netz_echt_anwenden_inverse.sql`. Standard AUS (Schlüssel fehlt).

## Die Entscheidung
Gegeben von der Eigentümerin im Fenster von M3, 02.12, schriftlich (also gültig):

> « le rejeu des 4 dernières semaines remplace les 4 semaines réelles. Passe le réseau en réel et en automatique complet.
> Mets testmodus à false et le niveau 3 partout. Les garde-fous restent au niveau 1. »

## Was der Schlüssel tut
- **AUS**: `public.netz_echt_anwenden()` und `public.netz_echt_status()` antworten **55000**, bevor sie irgendetwas lesen;
  nichts wird geschrieben. Stufen, Verlauf des Zwillings (und seine Empreinte `stand`), Versionen: **Byte für Byte** wie
  gestern — auch ein direkt geschriebener Standard 3 bleibt auf 1 gedeckelt (R5). Bildschirm: Text von gestern.
- **AN**: erlaubt **einmal** das Anwenden der Entscheidung durch `select public.netz_echt_anwenden();` (SECURITY DEFINER,
  `search_path ''`, nur `service_role` / SQL-Editor). Ergebnis: **eine** neue Version in `netz_steuerung_versionen`:
  - `wer` = « Eigentümerin, schriftliche Entscheidung 02.12 » (kein Name, keine uuid; `geaendert_von` = null, die
    Konvention der Systemzeilen « ausgangslage »);
  - `grund` = das Zitat oben;
  - `simulation_bericht` = « Simulationsbericht des Zwillings: Rejeu der letzten 4 Wochen … ersetzt die 4 echten Wochen »
    (statt `simulation_id`: die Regel « keine Übernahme ohne Simulation » wird **ersetzt, nicht still umgangen**);
  - Werte: `testmodus=false`, `stufe_max=3`, `stufen_standard = {starten 3, schliessen 3, erinnern 3, weitergeben 3}`.
  - Die Version davor wird als « ausgangslage » festgehalten (Rückweg).
  Ein **zweiter Aufruf** schreibt nichts (`schon_angewendet: true`, dieselbe Version) — auch nach einem Zurücksetzen:
  der Schlüssel erlaubt die Entscheidung **ein** Mal.
- Geprüft wie in der Steuerung (55000 / 22023): `netz:motor_1201`, `netz:steuerung_1201` (sonst kein Zurück in einem
  Klick), `netz:echtbetrieb_freigabe` (gleicher Text wie 003900), bekannte Schlüssel, Typen und Grenzen, keine uuid in den
  Werten, Versionssperre, `schutz_extra` unberührt, alte Zeile in `netz_motor_einstellungen_verlauf`. Nicht nachgebildet
  (bewusst, hier gesagt): das Konto Leitung (`auth.uid()`) — Urheberin ist die Eigentümerin, M3 führt aus — und die
  Simulation der Person (ersetzt durch den Simulationsbericht).

## Der dynamische Standard (« Stufe 3 für alle nicht geschützten Elemente »)
`netz_motor_stufe` löst so auf: eine 0 irgendwo → 0; sonst die genaueste Zeile (Signal > Schritt > Ablauf; genaue Aktion >
`alle`); **sonst `stufen_standard[aktion]`** — die am wenigsten genaue Schicht, die es schon gab. Die Entscheidung setzt
**diese** Schicht auf 3; es wird **keine** Zeile in `netz_motor_stufen` geschrieben (keine eingefrorene Kopie). Darum gilt
Stufe 3 auch für alles, was **später** entsteht: Abläufe E1–E5 aus Q-E (`qm_jahresbewertung`, `projekt_wochenstatus`,
`altfall_klaerung`, `ausschreibung_angebot`, `steuer_finanzamt`), angehängte Schritte X1–X3, Verbindungen S98/S99/F22–F24.
- **R5 bleibt die Regel**: der globale Standard ist auf 1 gedeckelt, **außer** `netz_echt_standard_frei()`: die
  Entscheidung ist angewendet **und** der wirksame `stufen_standard` ist genau der der **geltenden** Version (Momentaufnahme
  in `netz_steuerung_versionen`). Ein direkt geschriebener Standard (service_role) ohne Version fällt auf 1 zurück.
- `netz_motor_einstellungen_setzen` ist **unverändert**: über die Steuerung kann die Leitung den Standard weiterhin nur auf
  0/1 setzen (Abstieg); 2/3 je Element wie bisher.
- **Schutz §7 unverändert**: nach dem Standard deckelt `netz_motor_stufe` jeden Schutz auf 1 und die Paie auf 0
  (z. B. `ausschreibung_angebot` = Kunde → 1, gewollt 3). `max_glocken_pro_empfaenger_tag` (3) unberührt.
- **Zwilling gleich**: `netz_zwilling_verlauf_roh` liefert `schalter.standard_frei: true` **nur** unter
  `netz_echt_standard_frei()` (AUS: Antwort Byte für Byte, Empreinte gleich); `reglerSimulation.js` (`stufeVon`) hebt R5
  genau dann auf 3.

## Keine Glockensalve
Die Migration berührt weder `netz_motor_uhr` noch das Journal. Der erste echte Lauf (`netz_motor_ticken`, 004000) sieht
`echt_seit` leer → **R3a**: die Leiter beginnt neu, wartende/vorgeschlagene Erinnerungen und Starts von davor werden
`hinfaellig`, am Tag des Wechsels läutet nichts (Stufe 1 der Leiter = 1 Werktag), der Rückstand startet in **Tranchen von
3 Schritten pro Werktag** (Lissage C), Plafonds 25 Gesten / 10 Glocken pro Lauf und 3 Glocken pro Person und Berliner Tag;
nur Vorschläge, die **nach** `echt_seit` entstehen, starten automatisch.

## Bildschirm
Derselbe Schlüssel, am Client (`schalterAn`, `netzEchtAnzeigeAn` in `src/modules/tagesbericht/schalter.js`, nur mit
`tagesbericht:netz`): « Vorschläge des Netzes » liest `netz_echt_status()` ({ echt, automatisch }; Konto des Moduls, sonst
42501). Echt **und** automatisch → im selben `<p class="tb-hinweis">`:
- Leitung: « Das Netz läuft im Echtbetrieb: Abläufe starten und Schritte schließen automatisch. Geschützte Entscheidungen
  (Personen, Lohn, Geld, Kunde, Unterschrift) bleiben bei Ihnen. »
- Büro: « … bleiben bei der Geschäftsführung. »
Sonst (und unter AUS, ohne jeden Aufruf) der Text von gestern, Byte für Byte. Kein CSS geändert, keine neue Klasse.

## Die Geste (M3), in dieser Reihenfolge
0. Voraussetzungen (Stand Prod 02.12): `netz:motor_1201`, `netz:stufen_1201`, `netz:echtbetrieb_freigabe` AN,
   `netz:testmodus_1201` aus; **`netz:steuerung_1201` AN** (sonst 55000: ohne Steuerung kein Zurück in einem Klick).
   **Zuerst `netz:schutz_erweitert_1202` AN** (20261202000480, die erweiterten §7-Schutzregeln) — sonst verweigert der Aufruf
   55000 « Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3 » (000510 R4):
   ```sql
   update public.app_config set value = value || '{"netz:schutz_erweitert_1202": "an"}'::jsonb where key = 'read_from';
   ```
1. Danach der Schlüssel der Entscheidung an:
   ```sql
   update public.app_config set value = value || '{"netz:echt_anwenden_1202": "an"}'::jsonb where key = 'read_from';
   ```
2. Der Aufruf (einmal, SQL-Editor / service_role):
   ```sql
   select public.netz_echt_anwenden();
   ```
   Erwartet: `{ version: N, vorher_version: N-1, schon_angewendet: false, testmodus: false, ausnahmen: [] }`.
   `ausnahmen` nennt bestehende genauere Zeilen unter 3 (sie behalten ihre Stufe; Prod 02.12: keine).
3. Prüfen:
   ```sql
   select public.netz_motor_testmodus();                                   -- false
   select public.netz_echt_standard_frei();                               -- true
   select public.netz_motor_stufe('starten', 'pruefung_folge', 1, null, false);   -- {"stufe": 3, ...} (ein nicht geschützter Ablauf)
   select version, art, wer, grund, simulation_bericht from public.netz_steuerung_versionen order by version desc limit 2;
   select public.netz_echt_anwenden();                                     -- schon_angewendet: true, dieselbe Version
   ```
4. Schlüssel wieder AUS, **wenn gewollt**: `update public.app_config set value = value - 'netz:echt_anwenden_1202' where key = 'read_from';`
   Die Entscheidung bleibt in Kraft (sie hängt nicht am Schlüssel); der Aufruf antwortet wieder 55000. **Aber** der Text
   des Bildschirms fällt dann auf « schlägt nur vor » zurück. Empfehlung: **AN lassen** (der Aufruf ist idempotent).
5. `netz:schutz_erweitert_1202` **AN lassen**. Wird er nach der Entscheidung wieder ausgeschaltet, wird
   `netz_echt_standard_frei()` falsch (000510 R6): der Standard fällt auf **1** zurück (R5), nichts steht mehr auf 3 —
   keine geschützte Stelle fällt auf 3. Wieder AN: Standard 3 ab der nächsten Transaktion. Die Entscheidung selbst
   (Version, testmodus) bleibt unberührt.

## Rückweg
- **In einem Klick** (Leitung, Bildschirm « Steuerung des Netzes » → « Zurücksetzen » auf `vorher_version`, oder als
  Leitung `select public.netz_steuerung_zurueck(<vorher_version>, '<Grund>');`): ein **Abstieg** (testmodus wahr, Standard 1),
  ohne Simulation, als **neue** Version — die Geschichte bleibt. Danach: testmodus wahr, Stufen wie vorher, wirksame Werte
  wie vorher. Ein neuer Aufruf von `netz_echt_anwenden()` wendet nichts mehr an.
- **Sofort, ohne Leitung**: `netz:echtbetrieb_freigabe` AUS → `netz_motor_testmodus()` sofort wahr (004100); danach den
  Zurück-Klick nachholen.
- Achtung: ein späteres `netz_steuerung_zurueck` **auf** die Entscheidungs-Version setzt den Standard auf 1 (R5 im
  Zurücksetzen, unverändert); Stufe 3 überall gibt es nur über diese Entscheidung.
- **Inverse** (nie automatisch): verweigert 55000, solange der Schlüssel AN ist **oder** ein Standard > 1 gilt (erst
  zurücksetzen). Gibt `netz_motor_stufe` (001300), `netz_zwilling_verlauf_roh` (004100), `netz_steuerung_versionen()`
  (003700) Byte für Byte zurück, entfernt die vier neuen Funktionen. Löscht **nichts**: Tabelle
  `netz_echt_entscheidung`, Spalten `wer` / `simulation_bericht`, alle Versionen bleiben.

## Bänke
`src/lib/zwilling/__tests__/netz-echt-anwenden-1202-pglite.test.js` (AUS gegen die Basis ohne 000500, AN, dynamisch,
§7, zweiter Aufruf, keine Salve, Zurück, Inverse, Gleichlauf Motor/Zwilling ohne Stufenzeile),
`src/modules/tagesbericht/__tests__/netz-echt-text-1202.test.jsx` (Text AUS Byte für Byte / AN),
`src/modules/tagesbericht/__tests__/netz-echt-text-1202-chromium.test.js` (320/390 px, AUS und AN, kein Überlauf,
Umbruch, gleiche berechnete Stile).

## Nachbesserung R2–R4 (Revue M3, 02.12) — Migration `20261202000510_netz_echt_anwenden_2.sql`
000500 bleibt unverändert; Inverse `supabase/rollback/20261202000510_netz_echt_anwenden_2_inverse.sql` (55000 unter dem
Schlüssel; **vor** dem Inverse von 000500 zu spielen). Kein neuer Schlüssel.
- **R2 (Bildschirm « Steuerung des Netzes »)**: unter der Entscheidung (`verlauf.schalter.standard_frei`) zeigt das Menü
  « Standardstufe » den **wirksamen** Wert (3; Auswahl 0, 1, 3 — nur senken), Beschriftung « Standardstufe · … (Entscheidung
  02.12: Stufe 3 für alle nicht geschützten Elemente; hier nur senken) » statt « global höchstens 1 ». `globalSetzen` schickt
  nur die **geänderte** Aktion (`{ stufen_standard: { erinnern: 1 } }`); zurück auf 3 = nichts zu schicken. Ohne die
  Entscheidung: Bildschirm und Sendung von gestern (das ganze Objekt). Kein CSS.
  Server: `netz_motor_einstellungen_setzen` (Körper von 003900, eine Zeile) **fusioniert** `stufen_standard` Schlüssel für
  Schlüssel, sobald die Entscheidung angewendet ist (sonst Ersatz im Block wie gestern); die Prüfung R5 (nur 0/1) bleibt.
- **R3**: `netz_motor_stufe` liest `netz_echt_frei_tx()` — die Bedingung wird **einmal pro Transaktion** (also einmal pro
  `netz_motor_ticken`) berechnet und mit `set_config('netz.echt_frei', 't'|'f', true)` gehalten; keine Abfrage mehr pro
  Element. `netz_motor_einstellungen_setzen` (also auch Steuerung anwenden / zurück) und `netz_echt_anwenden` leeren den Cache
  in ihrer Transaktion. Eine **direkte** Schreibung (service_role) mitten in einer Transaktion, die den Cache schon gelesen
  hat, wirkt erst ab der nächsten Transaktion (dem nächsten Lauf).
- **R4**: `netz_echt_anwenden()` verweigert zusätzlich 55000, wenn `netz:stufen_1201` nicht « an » oder
  `netz:testmodus_1201` « an » ist — und (Restack r68, auf 20261202000480) wenn `netz:schutz_erweitert_1202` nicht « an » ist:
  « Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3 ». Reihenfolge: Schutz-Schlüssel
  AN, dann der Aufruf.
- **R6** (Restack r68): `netz_echt_standard_frei()` (Körper von 000500, eine Bedingung mehr) ist falsch, solange
  `netz:schutz_erweitert_1202` nicht « an » ist; der Schlüssel wird **in** der gecachten Bedingung gelesen
  (`netz_echt_frei_tx`, einmal pro Transaktion — ein Umschalten mitten in einer Transaktion wirkt ab der nächsten). Fällt der
  Schutz-Schlüssel nach der Entscheidung weg, gilt wieder Standard 1; der Zwilling folgt (`schalter.standard_frei` fehlt),
  `netz_echt_status()` meldet `automatisch: false`. Das Inverse von 000510 gibt auch diesen Körper (000500) Byte für Byte zurück.
- Bänke: `netz-echt-anwenden-1202-pglite` (R3: 32 Elemente in einer Transaktion = **1** Auswertung, ein Lauf = **1**; R4;
  R2 Fusion + Cache), `src/modules/tagesbericht/__tests__/netz-steuerung-echt-1202.test.jsx` (R2 Bildschirm),
  `src/lib/zwilling/__tests__/netz-echt-schutz-1202-pglite.test.js` (Restack r68: R4-Verweigerung ohne Schutz-Schlüssel;
  Goldliste aus netz-schutz-erweitert unter der Entscheidung: geschützt ≤ 1, Lohn 0, frei 3; Schutz-Schlüssel danach AUS →
  alles ≤ 1; Cache einmal pro Transaktion; `netz_schutz_liste`).
