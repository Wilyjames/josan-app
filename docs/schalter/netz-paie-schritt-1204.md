# Schalter `netz:paie_schritt_1204` + `netz:stufe3_vorschlag_1204` — Lohn je Schritt, « Alles auf Stufe 3 außer Lohn und Geld » (Entscheidung 04.12)

04.12.2026, M10 (Los T14, Zweig `m10/zw-paie-schritt-stufe3-1204`, Basis T0 + `m3/train14-1204`). Migration
`supabase/migrations/20261204200300_netz_paie_schritt.sql`, Inverse
`supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql` (**nie automatisch**, Handgriff von M3). Beide Schlüssel
Standard AUS (fehlen). Gesetzt wird die Migration nur von M3 (erst Staging, dann Prod), nach seiner Durchsicht. Sie setzt
`20261204200000` (Los T0, noch nicht gesetzt) voraus.

## Die Entscheidung
Die Eigentümerin, 04.12: « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » — Geld bleibt ≤ 1
(Los T0), Lohn wird **je Schritt** beurteilt: nur Lohn-Schritte bleiben auf Stufe 1, ein Mensch entscheidet. Delegiert an
M10 (04.12): « kunde » ist nicht gedeckelt (T0-bis); der Vorschlag « Alles auf Stufe 3 » hebt jeden Schritt auf 3 außer
Lohn, Geld, Unterschrift, nicht Umkehrbares und « extra » (≤ 1, mit Grund am Bildschirm); « neu » (nicht eingestuft)
bleibt ≤ 1 (feste Regel); Lohn-Schritte bleiben auf **1**, nicht 0.

Feste Regel: « Le jumeau N'ÉCRIT JAMAIS ; seule l'action Übernehmen de la Leitung écrit, versionnée et annulable. »

## Was sich ändert
**Bis heute** machte EIN Lohn-Schritt den ganzen Ablauf « paie » (Relecture M3 F1 vom 02.12: die Klasse des Ablaufs galt
für jeden Schritt, ein Lohn-Wort irgendwo im Ablauf galt für alle Schritte, ein als paie eingestufter Fingerabdruck machte
das ganze Modell paie). Betroffen: 14 Abläufe — 10 **gemischte** (`fahrzeug_schaden`, `strafzettel`, `material_verlust`,
`unterkunft_problem`, `tank_beleg_fehlt`, `arbeitsunfall`, `auslagen`, `projekt_controlling`, `austritt`,
`neueinstellung`) und 4 **von Natur aus Lohn** (`abwesenheit_ersatz`, `urlaub_antrag`, `monatsabschluss_lohn`,
`vorschuss`).

### ① `netz:paie_schritt_1204` (Server) — Lohn je Schritt
Unter AN (und `netz:schutz_erweitert_1202` AN, `netz:echt_alles_1202` in Kraft) beurteilt der Richter
(`netz_motor_schutz`) eine **Schritt-Geste** eines lebenden Modells nur nach **diesem** Schritt:
- Lohn-Wörter (`netz_echt_alles_lohnwort`, Lohn-Block von `netz_schutz_wortliste`) im Text des Schritts (Ablauf-id und -Name, Funktion,
  Titel des Schritts, Signal) — nicht mehr in allen Schritten;
- die Einstufung von Schritt und Signal; die Klasse « paie » des **Ablaufs** zählt für den Schritt nicht mehr (seine
  anderen Klassen zählen wie gestern);
- gespeicherter Lohn (veralteter Fingerabdruck, als paie eingestufter Fingerabdruck) des Schritts / des Signals.

**Garde**: ein Ablauf, der **von Natur aus** Lohn ist, bleibt ganz Lohn (Regel von gestern): seine id oder sein Name sagt
Lohn, **oder** die Leitung hat ihn in der Einstufung als « paie » eingestuft (auch ein unter gleichem Namen neu angelegtes
Modell). Die Einstufung der Leitung wird **nicht** geändert. Eine Geste auf Ablauf-Ebene (ohne Schritt) behält die Regel
von gestern. Lohn ≤ 1 (unter der Entscheidung vom 02.12; sonst 0 wie gestern), Geld ≤ 1 (T0), « neu » ≤ 1.

Lesen (Leitung): `netz_paie_schritt_klassen()` — STABLE, nur lesen; je lebendem Schritt `{ ablauf_id, nr, klasse,
deckel, ganz }` (Klasse des Richters inkl. Geld aus T0; Deckel 0 / 1 / 3; `ganz` = Ablauf von Natur aus Lohn). Kein Name,
kein Betrag, keine Lohndaten. Schlüssel AUS: `{ aus: true }`. Nicht Leitung: 42501.

### ② `netz:stufe3_vorschlag_1204` (Server UND Client) — « Alles auf Stufe 3 außer Lohn und Geld »
Ein **Vorschlag**, am Server berechnet (`netz_stufe3_vorschlag()`, nur lesen, Leitung): Stufe 3 für jeden lebenden
Schritt, dessen Klasse weder Lohn, Geld, Unterschrift, nicht umkehrbar, extra noch « neu » ist und den der Garde-Fou auf 3
lässt, ohne 0 der Leitung. Diese bleiben ≤ 1, mit Grund am Bildschirm: **Lohn, Geld, Unterschrift, nicht umkehrbar,
extra** (dazu « noch nicht eingestuft » für « neu »).

Übernehmen: `netz_stufe3_uebernehmen(grund, version, simulation)` — die Garden von gestern, identisch: Leitung, Grund
3–300 Zeichen (22023), Version der Einstellungen (PT409), frische Simulation **genau dieses** Vorschlags durch dieselbe
Person auf dem aktuellen Stand (55000 / PT409), Garde-Fou je Schritt am Server (Lohn / neu / extra über dem Deckel:
22023; Geld, Unterschrift, nicht umkehrbar über 1: 22023); zusätzlich muss `netz:geld_stufe1_1204` AN sein (55000).
Beide Schlüssel AUS: 55000. Versioniert (`netz_steuerung_versionen` « anwenden » + `netz_stufe3_versionen`).
Zurücksetzen: `netz_stufe3_zurueck(grund, version)` — ein Klick, die Stufen von vorher gelten wieder **Byte für Byte**.

**Warum eigene RPCs** statt `netz_steuerung_anwenden`: dieser Weg schreibt Zeilen in `netz_motor_stufen`, die nie
gelöscht werden (kein DELETE), und `netz_steuerung_zurueck` deckelt fehlende Zeilen auf 1 — der Rückweg wäre nicht
Byte für Byte. Die Entscheidung liegt daher **getrennt** in `netz_stufe3_versionen` (eine Zeile je Geste, nie geändert)
und wird vom Stufen-Richter (`netz_motor_stufe`, Zeilen « -- lot T14 ») gelesen: ein hochgehobener Schritt gilt 3 **vor**
den Deckeln — eine 0 der Leitung und eine Signal-Zeile behalten die Hand, **alle** Deckel von gestern gelten danach
(stufe_max, `netz:stufen_1201`, Lohn ≤ 1, Geld ≤ 1, « neu » ≤ 1); Unterschrift / nicht umkehrbar / extra werden auf ≤ 1
gezogen (unter der Entscheidung « alle Abläufe » vom 02.12 liefen sie auf 3). Ein Rückweg der Steuerung auf eine Version
**vor** der Entscheidung schaltet sie ebenfalls ab (Regel von `netz_echt_alles_frei`).

Bildschirm: in « Steuerung des Netzes » ein zugeklappter Block « Alles auf Stufe 3 außer Lohn und Geld » (nur Client-
Schlüssel AN; Leitung; der Server bleibt die Garde): die Zahlen, je Grund die Schritte, die bleiben (aufklappbar),
« Simulieren » (Pflicht; vier echte Wochen im Zwilling nachgespielt, dem Server gemeldet), « Übernehmen » (erst nach
Simulation und Grund), « Zurücksetzen » (wenn in Kraft). « Das Netz lernt » und « Entlastung » lesen unter dem Schlüssel
die Klasse je Schritt vom Server (`netz_paie_schritt_klassen`) statt ihrer statischen Liste; Antwort `{ aus }` oder Fehler
→ die Rechnung von gestern.

Zwilling: `netz_zwilling_verlauf` liefert unter `netz:paie_schritt_1204` AN `paie_schritt = { an, stufe3, stufe1 }`
(Entscheidung in Kraft); `reglerSimulation.stufeVon` wendet dieselbe Regel an. Die Klasse je Schritt kommt ohne neuen
Code: `verlauf.schutz` stammt vom Richter des Servers.

## AUS (Schlüssel fehlt, « aus », « AN », `true`, « » — nur « an » schaltet)
Motor und App von gestern **Byte für Byte** (Banc): `prosrc` der drei neu gesetzten Funktionen ohne die Zeilen
« -- lot T14 » = gestern (md5); Stufen des Katalogs und ein Motorlauf am Volumen = Basis (md5), 0 Schreibzugriff; Client:
Cockpit, Abläufe-Reiter, `stufeVon` über den ganzen Katalog, `lernSicht`, `schrittSchutz`, `entlastungSzenario` = md5 der
Basis `87cb4ad10`; kein Aufruf von `netz_paie_schritt_klassen`, der Block wird nicht gebaut.

## Zahlen (Banc, Prod-Einstufung `ablaeufe-prod-20261128-schutz.json` + Volumen)
Gerechnet vom Server-Richter im Banc (pglite), nicht von Hand. Prod-Katalog: 48 Abläufe, 227 Schritte (Stand 28.11);
mit dem Volumen des Bancs: 61 Abläufe, 271 Schritte. Ein Schritt « auf 3 » = alle vier Aktionen auf 3; « ≤ 1 » = alle vier ≤ 1.

| Prod-Katalog (227 Schritte, 48 Abläufe) | Schritte auf 3 | Schritte ≤ 1 | Abläufe ganz 3 | gemischt | ganz ≤ 1 |
|---|---|---|---|---|---|
| gestern (beide Schlüssel AUS; T0 + T0-bis AN, `echt_alles` in Kraft) | 102 | 125 | 16 | 12 | 20 |
| ① Lohn je Schritt AN, ohne Vorschlag | 119 | 108 | 16 | 19 | 13 |
| ① + ② « Alles auf Stufe 3 » übernommen | 102 | 125 | 12 | 20 | 16 |

Was sich zwischen den Zeilen bewegt:
- ① **+17 Schritte auf 3** in den 10 gemischten Abläufen (gestern ganz Lohn): `fahrzeug_schaden#1` #2, `strafzettel#3`,
  `unterkunft_problem#1`–`#4`, `arbeitsunfall#1`–`#4`, `projekt_controlling#4`, `austritt#2`–`#5`, `neueinstellung#4`. Die übrigen
  Schritte dieser Abläufe bleiben ≤ 1: **Lohn** (13 laut Einstufung, 3 laut Wort des Schritts: `material_verlust#5`,
  `neueinstellung#1`, `#3` — der vorsichtige Sinn, Fehlalarm angenommen) oder **Geld** (23, Los T0). Die 4 Abläufe von Natur
  aus Lohn bleiben ganz ≤ 1.
- ② **−17 Schritte**: Unterschrift (7: `ln_anforderung#2`, `prozess_verbesserung#3`, `sicherungsplan#1` #2 #4 #5, `unterkunft#4`),
  nicht umkehrbar (2: `arbeitsunfall#3`, `sicherungsplan#3`) und extra (8: `jahresabschluss#1`–`#3` #5, `rechnung_verfolgung#1`–`#4`)
  liefen unter der Entscheidung « alle Abläufe » (02.12) auf 3 und gehen auf ≤ 1. Hinauf geht **im Prod-Katalog nichts weiter**
  (alles andere ist unter ① schon auf 3); im Volumen 1 Schritt.
- Vorschlag nach Grund (Prod-Katalog): 102 auf 3, **125 bleiben ≤ 1: Lohn 34, Geld 74, Unterschrift 7, nicht umkehrbar 2,
  extra 8**, neu 0. Mit Volumen (271): 138 auf 3 (137 schon, 1 steigt), 133 bleiben (Lohn 39, Geld 77, Unterschrift 7,
  nicht umkehrbar 2, extra 8), 17 sinken; Abläufe: 23 ganz 3, 20 teils, 18 ohne Schritt auf 3.
- Die Zahlen 144 / 107 von 251 (Vorgabe M10) sind ein anderer Katalog; nur zum Vergleich. Unterschied hier: Geld ≤ 1 (Los T0,
  74 Schritte im Prod-Katalog) und die Einstufung der Leitung (000480) zählen mit.

Lohn-Schritte (34 im Prod-Katalog): `abwesenheit_ersatz#1`–`#4`, `monatsabschluss_lohn#1`–`#7`, `urlaub_antrag#1`–`#4`,
`vorschuss#1`–`#3` (von Natur aus); `arbeitsunfall#5`, `auslagen#3`, `austritt#1` #7 #8, `fahrzeug_schaden#5`, `material_verlust#4` #5,
`neueinstellung#1`–`#3`, `projekt_controlling#2`, `strafzettel#5`, `tank_beleg_fehlt#3` #4, `unterkunft_problem#5`.

Zeit (Banc, Volumen 5 545 Vorgänge / 15 266 Gesten; bester von 3; Last anderer Fenster): Motorlauf Basis 801 ms · AUS 836 ms
· AN 585 ms (< 1 s); Lauf unter der übernommenen Entscheidung 684 ms; Lesen je Schritt (`netz_paie_schritt_klassen`, 271
Schritte) 614–734 ms (< 1 s, drei Läufe); Vorschlag (`netz_stufe3_vorschlag`, Klick der Leitung) 1,0–1,2 s (keine Grenze
verlangt; gemessen und berichtet); alle 1 880 Stufen des Katalogs in einer Anweisung: AUS 7,2 s · AN 2,1 s.
Warum schneller: der Richter eines Schritts wird je Anweisung einmal gerechnet (`netz_paie_schritt_schutz`), die beiden
Lohn-Listen vorab über alle Texte (`netz_paie_schritt_vorwaermen`); der Lohn-Block der Wortliste von 000480 liegt als
wörtliche Kopie vor (`netz_paie_schritt_lohnliste_roh`, Banc: = `prosrc` der lebenden `netz_schutz_wortliste` bis
« return 'paie' »), seine 13 Ausdrücke bleiben im Ausdrucks-Cache der Instanz (32), die ganze Liste (33) nicht.

## Kontrolle nach dem Einschalten
Einschalten (nur M3, Staging, dann Prod; T0 muss gesetzt und AN sein):
```sql
update public.app_config set value = value || '{"netz:paie_schritt_1204":"an"}'::jsonb where key = 'read_from';
-- danach, für den Vorschlag (Server UND Client):
update public.app_config set value = value || '{"netz:stufe3_vorschlag_1204":"an"}'::jsonb where key = 'read_from';
```
Danach (nur lesen):
```sql
-- 1. ein Lohn-Schritt bleibt ≤ 1 ; ein Nicht-Lohn-Schritt eines gemischten Ablaufs steigt (unter echt_alles : 3)
select public.netz_motor_stufe('erinnern', 'fahrzeug_schaden', 5, null, false);   -- Lohn : stufe ≤ 1
select public.netz_motor_stufe('erinnern', 'fahrzeug_schaden', 2, null, false);   -- plan : stufe 3
-- 2. die 4 Abläufe von Natur aus Lohn : jeder Schritt paie
select public.netz_motor_schutz(a.id, (x ->> 'nr')::int, null) from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) x
 where a.id in ('abwesenheit_ersatz', 'urlaub_antrag', 'monatsabschluss_lohn', 'vorschuss');
-- 3. nach dem nächsten Lauf : keine Lohn- oder Geld-Geste vom Motor selbst ausgeführt
select a.ablauf_id, a.nr, a.aktion from public.netz_motor_aktionen a
 where a.erledigt_am > now() - interval '1 hour' and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
   and (public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal, false) ->> 'stufe')::int <= 1;   -- erwartet : 0 Zeilen
```
Im Bildschirm: « Steuerung des Netzes » → « Alles auf Stufe 3 außer Lohn und Geld » öffnen, Zahlen und Gründe prüfen,
« Simulieren », Grund, « Übernehmen ». Zurück jederzeit mit « Zurücksetzen ».

## Rückweg
1. Sofort: « Zurücksetzen » im Block (die Stufen von vorher, Byte für Byte), oder Schlüssel `netz:stufe3_vorschlag_1204`
   AUS (die Entscheidung wirkt nicht mehr). Schlüssel `netz:paie_schritt_1204` AUS: der Richter von gestern (ein Lohn-
   Schritt macht den ganzen Ablauf wieder Lohn).
2. Ganz zurück (nur M3, von Hand, nach Schritt 1): die Inverse. Verweigert (55000), solange einer der Schlüssel « an » ist.
   Stellt `netz_motor_schutz` (000520), `netz_motor_stufe` und `netz_zwilling_verlauf` (T0) Byte für Byte wieder her und
   entfernt die neuen Funktionen; die Tabelle `netz_stufe3_versionen` bleibt (Spur, kein DELETE). Gleiche Rechte.

## Bancs
- `src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js` (unter `lourd.lock`, 20 / 20): ① AUS = gestern (`prosrc`
  ohne « -- lot T14 » = gestern für `netz_motor_schutz` (+12 Zeilen), `netz_motor_stufe` (+10), `netz_zwilling_verlauf` (+1);
  md5 der Stufen des Katalogs und eines Motorlaufs = Basis; « aus » / « AN » / `true` = AUS; RPC `{ aus }` / 55000; 0 Schreiben);
  ② Lohn je Schritt (Listen oben; Einstufung der Leitung behält die Hand; 22023 für Lohn auf 3); ③ Lesen je Schritt (Leitung,
  42501 sonst, kein Name / Betrag, = Richter); ④ Vorschlag (Zahlen, Gründe), Verweigerungen (ohne / fremde Simulation 55000,
  nicht Leitung 42501, Grund 22023, Version PT409, ohne `netz:geld_stufe1_1204` 55000), Übernehmen (Version, nur die Schritte
  des Vorschlags ändern sich, `netz_motor_stufen` unberührt), Zurücksetzen (Stufen md5 = vorher); ⑤ Zwilling = Server;
  ⑥ Rechte, wörtliche Kopie des Lohn-Blocks; ⑦ Inverse; ⑧ Zeit.
- Client: `netz-paie-schritt-1204-aus.test.jsx` (15: md5 Basis `87cb4ad10` für Cockpit, Abläufe-Reiter, `stufeVon` über den
  Katalog, `lernSicht`, `schrittSchutz`, `entlastungSzenario` unter jeder AUS-Form), `netz-paie-schritt-1204.test.jsx` (8),
  `netz-paie-schritt-1204-browser.test.js` (390 / 1280 px, hell / dunkel, 0 Überlauf, Ziele ≥ 44 px).
- Wiedergespielt (je ein Banc unter `lourd.lock`): siehe Bericht des Loses. Angepasst (nur Listen « wer setzt den Körper
  zuletzt » / Migrationslisten, Muster der Lose davor): netz-motor-2, netz-motor-3, netz-steuerung-1201, netz-echt-alles, netz-echt-anwenden,
  zwilling-signal-schwelle-1204-gleich, vertretung (dazu 20261204300000, fehlte schon auf der Basis), netz-geld-stufe1-1204
  (`prosrc` ohne « -- lot T14 »).

## Integration
- `20261204100050` (Los G2, Zweig `m10/zw-eskalation-1204`) setzt ebenfalls `netz_zwilling_verlauf` (und
  `netz_motor_ticken`) neu. Diese Migration setzt `netz_zwilling_verlauf` auf den Körper von T0 + EINE Zeile
  « -- lot T14 »; beim Zusammenführen ist diese Zeile auf den dann geltenden Körper zu übertragen (M10).
- `katalog.js` (statische Schutz-Liste des Clients) bleibt unverändert; unter dem Schlüssel gilt die Klasse des Servers.

## Fragen an die Eigentümerin / M3
1. **Integration G2**: `20261204100050` (Zweig `m10/zw-eskalation-1204`) setzt `netz_zwilling_verlauf` ebenfalls neu. Wer
   zuletzt gesetzt wird, muss die Zeile « -- lot T14 » (und die « -- lot T0 ») tragen — Reihenfolge beim Zusammenführen (M3).
2. **Lohn nach Wort**: `material_verlust#5`, `neueinstellung#1`, `#3` bleiben ≤ 1, weil ihr Text ein Lohn-Wort trägt (Wörter
   der Entscheidung vom 02.12, Fehlalarm angenommen). Die Einstufung kann sie nicht freigeben (Lohn gewinnt). So lassen?
3. **Gesten auf Ablauf-Ebene und Signale** (Start / Ende eines gemischten Ablaufs, `ende:<ablauf>`): Regel von gestern, also
   Lohn ≤ 1, solange ein Schritt des Ablaufs Lohn ist. Nur Schritt-Gesten werden je Schritt beurteilt. So lassen?
4. **Ein von der Leitung als « paie » eingestufter Ablauf** wird ganz Lohn (auch bei gleichem Namen neu angelegt). Bestätigen?
5. **Vorschlag 1,0–1,2 s** (Klick der Leitung, 271 Schritte × 4 Aktionen). Keine Grenze verlangt — so annehmen?
6. **`katalog.js`** (statische Schutz-Liste des Clients) bleibt; unter dem Schlüssel gilt die Klasse des Servers. Die Liste
   später an den Server angleichen?
