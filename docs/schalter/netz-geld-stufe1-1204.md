# `netz:geld_stufe1_1204` — Schalter `netz:geld_stufe1_1204` — Geld höchstens Stufe 1 (Entscheidung 04.12)

04.12.2026, M10 (Los T0, Zweig `m10/zw-geld-stufe1-1204`, Basis Prod `3ae450df14`). Migration
`supabase/migrations/20261204200000_netz_geld_stufe1.sql`, Inverse
`supabase/rollback/20261204200000_netz_geld_stufe1_inverse.sql` (**nie automatisch**, Handgriff von M3). Standard AUS
(Schlüssel fehlt). Gesetzt wird die Migration nur von M3 (erst Staging, dann Prod), nach seiner Durchsicht.

## Die Entscheidung
Entscheidung der Eigentümerin vom 04.12, Wahl « Argent ≤ niveau 1 ». Konzept, feste Regel 1:

> « Paie et argent : niveau 1 au maximum. Le Netz propose, un humain décide. »

Seit `20261202000520` (`netz:echt_alles_1202`, « alle Abläufe auf Stufe 3, nur Lohn auf Stufe 1 ») deckelte nur noch
Lohn (≤ 1) und « neu » (nicht eingestuft, ≤ 1). Die Klasse « geld » stieg auf 3: der Motor erinnerte, gab weiter und
schloss Geld-Schritte selbst (Beispiele: `fahrzeug#6`, `mietmaterial#2` bis `#6`). Dieser Schalter bringt Geld auf ≤ 1
zurück: der Motor **schlägt vor**, die Leitung klickt « Ja, machen » / « Nein ».

## Was ist « Geld »
Eine Geste (Ablauf, Schritt, Signal) ist Geld, wenn
- der Richter (`netz_motor_schutz`) **« geld » oder « kunde »** zurückgibt, **oder**
- die Einstufung (`netz_schutz_klassen`, gültiger Fingerabdruck; nur mit `netz:schutz_erweitert_1202` AN) den Ablauf,
  den Schritt **oder** das Signal als « geld » oder « kunde » einstuft.

Warum « kunde »: Rechnung, Mahnung, Angebot, Zahlung eines Kunden sind für die Eigentümerin Geld; die Schutz-Garde des
Loses R (`netz_reglage_schutz`) behandelt « kunde » bereits so.

Warum auch die Einstufung der einzelnen Teile: `netz_schutz_klasse_von` gibt den **strengsten** Teil zurück (Reihenfolge
paie > plan > person > signatur > kunde > geld). Solange alles auf 1 gedeckelt war, war die Reihenfolge egal; seit 000520
zählt sie: ein als « geld » eingestufter Schritt in einem « plan »-Ablauf (`fahrzeug#2` « Autoversicherung prüfen ») kam
als « plan » zurück und stieg auf 3. Unter dem Schalter genügt **ein** Geld-Teil. Ebenso die « extra »-Abläufe mit
Geld-Einstufung (`rechnung_verfolgung`, `ust_bwa`, `steuer_finanzamt`, `ausschreibung_angebot`): der Richter sagt
« extra », die Einstufung sagt « geld » / « kunde » → ≤ 1.

Der Richter kennt keine weitere Geld-Klasse (paie, plan, person, signatur, kunde, geld, unumkehrbar / irreversibel,
extra, neu, frei). **Lohn** behält **seine** Regel (≤ 1 unter der Entscheidung vom 02.12, sonst 0) — der Schalter fasst
Lohn nicht an. « neu » bleibt ≤ 1. frei, plan, person, signatur, irreversibel, extra: unverändert (keine Entscheidung der
Eigentümerin dazu; siehe Fragen).

## AUS (Schlüssel fehlt, « aus », « AN », `true` — nur « an » schaltet)
Der Motor und die App von gestern **Byte für Byte**:
- `netz_motor_stufe` und `netz_zwilling_verlauf` haben den geltenden Körper (000520 bzw. 100000) plus Zeilen
  « -- lot T0 », die ohne Schlüssel nichts tun. Banc: `prosrc` ohne diese Zeilen = gestern (8 bzw. 1 Zeile mehr).
- md5 aller Stufen des Katalogs (275 Elemente der Prod-Einstufung + 195 Signale, je 4 Aktionen, mit und ohne
  `netz:echt_alles_1202`) = Basis; md5 eines Motorlaufs am Volumen (Vorgänge, Gesten, Vorschläge, Glocken) = Basis.
- Die Antwort von `netz_zwilling_verlauf` ist gestern (kein Feld `geld_stufe1`); der Zwilling rechnet wie gestern.

## AN (`read_from["netz:geld_stufe1_1204"] = "an"`)
- **`netz_motor_stufe`**: jede Geld-Geste ≤ 1, **ob `netz:echt_alles_1202` in Kraft ist oder nicht**; `darf_3` = false.
  Lohn, « neu », frei und die übrigen Klassen: unverändert. Der Schlüssel wird **einmal pro Anweisung** gelesen
  (Zwischenspeicher wie `netz_schutz_cache`); der ganze Katalog = 1 Lesung.
- **Gesten, die schon laufen**, folgen beim nächsten Lauf, ohne dass eine weitere Funktion neu definiert wird:
  - neue Geste der Stufe 1 → « vorgeschlagen » (`netz_motor_aktion_anlegen`);
  - eine schon « wartet »-Geste wird beim Ausführen neu beurteilt (`netz_motor_ausfuehren(…, 'motor')`: < 2 →
    « vorgeschlagen ») — **nichts Geld wird vom Motor ausgeführt**;
  - ein automatischer Start (ⓔ) verlangt ≥ 2: aus einem Geld-Vorschlag wird kein Start mehr;
  - offene Vorschläge (`netz_vorschlaege_folgen`, 20261202000900) lesen `netz_motor_stufe`: < 3 → « bleibt » (offen).
- **Cockpit** (« Wartet auf dich »): die Geld-Geste erscheint wie ein Lohn-Vorschlag mit « Ja, machen » / « Nein » und der
  Folge (`netz_leitung_lesen.offen` → `motorKarte`, Stufe « fragt »). Kein neuer Client-Code: der bestehende Weg trägt.
- **Zwilling / « Simulieren »**: `netz_zwilling_verlauf` liefert unter AN `geld_stufe1 = { an: true, geld: [...] }`
  (die Geld-Teile der Einstufung, Signale mit uuid pseudonymisiert wie `vorschlaege.quelle`); `reglerSimulation.stufeVon`
  deckelt dieselben Gesten auf 1 (`geldStufe1Von`, `geldGeste`); `reglerSimulationSchnell` nutzt `stufeVon`, also
  denselben Deckel. Der Zwilling übernimmt den Schlüsselzustand vom Server, er hat keinen eigenen Schalter.
  « Was wäre » rechnet ohne Stufen: nichts zu ändern.
- **Nicht angefasst**: Auslöser `netz_motor_stufen_schutz` und `netz_motor_stufe_setzen` (eine gespeicherte Zeile
  « Stufe 3 » auf einem Geld-Element bleibt stehen; die **wirksame** Stufe ist gedeckelt und kehrt mit AUS unverändert
  zurück); `netz_reglage_*`; `netz_motor_ticken`, `netz_motor_ausfuehren`, `netz_motor_aktion_anlegen`,
  `netz_vorschlaege_folgen`. Kein Lohn-Code, keine Lohn-Tabelle gelesen. Keine Tabelle, keine Daten, 0 DELETE.

### Gut zu wissen: gedeckelte Gesten im Lauf
Der Lauf wendet seine Mengengrenzen (`max_aktionen_pro_lauf`, `max_glocken_pro_lauf`, Glocken pro Empfänger und Tag)
**vor** dem Ausführen an. Eine schon « wartet »-Geld-Geste, die in einem Lauf über der Grenze liegt, bleibt « wartet »
(Anzeige « wartet, Einspruch möglich ») bis zu ihrem Lauf; dort wird sie neu beurteilt und wird « vorgeschlagen ».
Ausgeführt wird sie **nie**. Das zu ändern hieße `netz_motor_ticken` anfassen — nicht in diesem Los (siehe Fragen).

## Diese Elemente des Katalogs gehen von 3 auf 1
Berechnet vom Banc (② , Prod-Einstufung `ablaeufe-prod-20261128-schutz.json`, `netz:echt_alles_1202` in Kraft, je alle
vier Aktionen starten / erinnern / weitergeben / schliessen; Quelle « Richter » = `netz_motor_schutz` sagt geld / kunde, « Einstufung » = ein Teil ist geld / kunde):

**185 Elemente**: 16 Abläufe, 96 Schritte, 73 Signale. Angabe: Klasse des Richters; « → Einstufung » = der Richter
sagt eine andere Klasse (plan, extra, signatur, person), ein Teil ist als geld / kunde eingestuft.

| Ablauf | Ablauf selbst | Schritte 3 → 1 |
|---|---|---|
| `audit_probe` | kunde | #1 kunde |
| `baustellenende` | plan → Einstufung | #1 plan → Einstufung, #2 kunde, #3 kunde, #4 kunde |
| `eingangsrechnung` | kunde | #1 kunde, #2 kunde, #3 kunde |
| `einsatz_zur_rechnung` | plan → Einstufung | #1 plan → Einstufung, #2 plan → Einstufung, #3 plan → Einstufung, #4 kunde, #5 kunde, #6 kunde, #7 kunde, #8 kunde |
| `fahrgemeinschaft_ausfall` | — | #3 kunde |
| `fahrzeug` | kunde | #2 plan → Einstufung, #4 geld, #5 kunde, #6 geld |
| `fahrzeug_nehmen` | — | #2 geld, #4 kunde |
| `fahrzeug_rueckgabe` | — | #1 plan → Einstufung, #2 kunde |
| `jahresabschluss` | — | #4 extra → Einstufung |
| `ln_anforderung` | plan → Einstufung | #1 kunde, #2 signatur → Einstufung, #3 plan → Einstufung, #4 plan → Einstufung, #5 kunde |
| `material_qr` | geld | #1 geld, #2 geld, #3 geld |
| `materialbestellung` | kunde | #1 geld, #2 geld, #3 geld, #4 kunde, #5 kunde, #6 geld |
| `mietmaterial` | kunde | #1 geld, #2 geld, #3 geld, #4 geld, #5 kunde, #6 geld |
| `nachtrag` | kunde | #1 kunde, #2 kunde, #3 kunde, #4 kunde, #5 kunde, #6 kunde, #7 kunde |
| `neue_baustelle` | kunde | #1 kunde, #2 kunde, #3 kunde, #4 kunde, #5 kunde, #6 kunde |
| `nichtkonformitaet` | kunde | #1 kunde, #2 kunde, #3 kunde, #4 kunde |
| `rechnung_verfolgung` | extra → Einstufung | #1 extra → Einstufung, #2 extra → Einstufung, #3 extra → Einstufung, #4 extra → Einstufung |
| `sicherungsplan` | — | #1 signatur → Einstufung |
| `storno_ausgangsrechnung` | plan → Einstufung | #1 kunde, #2 kunde, #3 plan → Einstufung, #4 kunde, #5 kunde, #6 kunde |
| `tank_kontrolle` | — | #1 kunde, #2 geld, #3 kunde, #5 geld |
| `tankbeleg` | kunde | #1 kunde, #2 kunde, #3 kunde, #4 geld |
| `unterkunft` | — | #2 kunde, #3 kunde, #5 kunde, #7 kunde, #8 geld |
| `unterkunft_auszug` | — | #2 person → Einstufung, #4 person → Einstufung, #5 person → Einstufung |
| `unterkunft_einzug` | — | #1 kunde, #2 kunde |
| `ust_bwa` | extra → Einstufung | #1 extra → Einstufung, #2 extra → Einstufung, #3 extra → Einstufung, #4 extra → Einstufung |

Signale (Verbindungen) 3 → 1:
- **ende** (19): `audit_probe` kunde, `ausschreibung_angebot` kunde, `baustellenende` kunde, `eingangsrechnung` kunde, `einsatz_zur_rechnung` kunde, `ln_anforderung` kunde, `material_qr` geld, `materialbestellung` geld, `mietmaterial` geld, `nachtrag` kunde, `neue_baustelle` kunde, `nichtkonformitaet` kunde, `projekt_wochenstatus` kunde, `rechnung_verfolgung` kunde, `steuer_finanzamt` geld, `storno_ausgangsrechnung` kunde, `tank_kontrolle` geld, `tankbeleg` geld, `ust_bwa` geld
- **ereignis** (8): `fuhrpark:bussgeld` geld, `fuhrpark:rueckgabe_mangel` geld, `fuhrpark:versicherung_faellig` geld, `projektierung:geprueft` kunde, `rechnung:ausgang_ueberfaellig` kunde, `rechnung:bezahlt` kunde, `rechnung:eingang` kunde, `rechnung:storno` kunde
- **glocke** (28): `bautagebuch_behinderung` kunde, `fz_protokoll` geld, `kraftstoff_anfrage_abgelehnt` geld, `kraftstoff_rueckzahlung` geld, `kraftstoff_ueber_schaetzung` geld, `ln_abgelehnt` kunde, `ln_akzeptiert` kunde, `ln_angefordert` kunde, `ln_eingereicht` kunde, `ln_klaerung` kunde, `machbarkeit_angenommen` kunde, `material_rueckgabe_pruefung` geld, `material_uebergabe_fehlgeschlagen` geld, `material_verlust_ma` geld, `nachtrag_abrechenbar` kunde, `nachtrag_eingereicht` kunde, `nachtrag_entschieden` kunde, `projektierung_erinnerung` kunde, `rechnung_zugeordnet` kunde, `rechnung_zuordnung_vorschlag` kunde, `tankbeleg_doppelt` geld, `tankbeleg_eingereicht` geld, `tankbeleg_mahnung` kunde, `tankbeleg_verloren_gemeldet` geld, `unterkunft_kaution` geld, `unterkunft_leerstand_warnung` geld, `unterkunft_zahlung_ueberfaellig` geld, `verlust_nachtraeglich` kunde
- **kette** (4): `audit_probe` kunde, `baustellenende` kunde, `erneuerung_material` geld, `neuer_auftrag` kunde
- **regel** (6): `beleg_fehlt` geld, `bestand_niedrig` geld, `kraftstoff_offen` geld, `ln_fehlt` kunde, `lv_alarm` kunde, `rechnung_fehlt` kunde
- **schritt** (8): `baustellenende#2` geld, `material_verlust#5` geld, `nachtrag#5` kunde, `neue_baustelle#4` geld, `neueinstellung#3` person → Einstufung, `neueinstellung#5` person → Einstufung, `projekt_controlling#4` kunde, `unterkunft#2` geld

Nicht in der Liste: Elemente, die schon heute ≤ 1 sind (Lohn, « neu »), und Schritte eines Geld-Ablaufs, die selbst kein
Geld sind — laut Banc genau zwei, `fahrzeug#1` « Anmeldung, TÜV oder Wartung terminieren » und `fahrzeug#3`, beide
« plan »: sie bleiben auf 3 (siehe Fragen).

## Kontrolle nach dem Einschalten
Einschalten (nur M3, Staging, dann Prod):
```sql
update public.app_config set value = value || '{"netz:geld_stufe1_1204":"an"}'::jsonb where key = 'read_from';
```
Danach (nur lesen):
```sql
-- 1. ein Geld-Schritt liefert 1 und darf_3 = false
select public.netz_motor_stufe('erinnern', 'mietmaterial', 2, null, false);
select public.netz_motor_stufe('erinnern', 'fahrzeug', 6, null, false);
-- 2. Lohn unverändert (≤ 1), ein freier Schritt unverändert (3 unter netz:echt_alles_1202)
-- 3. nach dem nächsten Lauf (≥ 15 min): keine Geld-Geste vom Motor selbst ausgeführt seit dem Einschalten
select a.ablauf_id, a.nr, a.aktion, a.zustand, a.stufe, a.schutz from public.netz_motor_aktionen a
 where a.erledigt_am > now() - interval '1 hour' and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
   and (public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal, false) ->> 'stufe')::int <= 1;
-- erwartet: 0 Zeilen (eine Geste mit « Ja, machen » der Leitung hat erledigt_von = die Person, nicht 'motor')
-- 4. die Geld-Vorschläge, die auf die Leitung warten
select a.ablauf_id, a.nr, a.aktion, a.stufe, a.gewollt, a.schutz from public.netz_motor_aktionen a
 where a.zustand = 'vorgeschlagen' and a.erstellt_am > now() - interval '1 hour' order by a.erstellt_am desc limit 20;
```
Im Cockpit: « Wartet auf dich » zeigt die Geld-Vorschläge mit « Ja, machen » / « Nein ». In « Steuerung des Netzes »
zeigt « Simulieren » dieselben Geld-Schritte als Vorschlag.

## Rückweg
1. Sofort: Schlüssel AUS — der Motor von gestern (die Zeilen « -- lot T0 » tun nichts):
   ```sql
   update public.app_config set value = value - 'netz:geld_stufe1_1204' where key = 'read_from';
   ```
   Gesten, die unter AN « vorgeschlagen » wurden, bleiben Vorschläge (die Leitung entscheidet sie); die wirksame Stufe
   ist sofort wieder die von gestern.
2. Ganz zurück (nur M3, von Hand, nach Schritt 1): `supabase/rollback/20261204200000_netz_geld_stufe1_inverse.sql`.
   Verweigert (55000), solange der Schlüssel « an » ist. Stellt `netz_motor_stufe` (000520) und `netz_zwilling_verlauf`
   (100000) Byte für Byte wieder her und entfernt die vier neuen Funktionen. Gleiche Rechte. Keine Daten.

## Bancs
- `src/lib/zwilling/__tests__/netz-geld-stufe1-1204-pglite.test.js` (unter `lourd.lock`):
  ① AUS = gestern (md5 Katalog mit/ohne echt_alles, md5 Motorlauf am Volumen, « aus » / « AN » / `true` = AUS, `prosrc`
  ohne « -- lot T0 » = gestern); ② AN: Geld ≤ 1 mit echt_alles AN und AUS, Lohn, « neu », frei und übrige Klassen
  unverändert, Liste 3 → 1, Schlüssel 1 × gelesen; ③ offene Vorschläge bleiben, « wartet »-Gesten werden
  « vorgeschlagen »; ④ Motorlauf mit überfälligem Geld-Schritt: AUS ausgeführt (Glocke), AN vorgeschlagen, nicht
  ausgeführt; ⑤ Zwilling = Server (AN / AUS), `stand` gleich; ⑥ Cockpit (`netz_leitung_lesen` + `motorKarte`:
  « Ja, machen »); ⑦ Rechte; ⑧ Inverse (55000 unter AN, Körper = gestern, erneut anwendbar); ⑨ Zeit.

Messungen (Banc, Volumen: 5 545 Vorgänge, 15 266 Gesten, 3 020 Vorschläge, 20 015 Glocken; bester von 3, Last anderer
Fenster): Motorlauf Basis 669 ms · AUS 670 ms · AN 680 ms (< 1 s). Alle 1 880 Stufen des Katalogs in einer Anweisung:
AUS ≈ 6,1 s · AN ≈ 6,2 s (Kosten des Richters von gestern; der Schlüssel wird dabei 1 × gelesen).
md5 AUS = Basis: Stufen des Katalogs `08cda178…` (vor den Entscheidungen) und `24350a3c…` (nach); Motorlauf `8b2860f5…`
(vor) und `85168771…` (nach), je 15 291 Gesten, 6 666 Glocken.
- Wiedergespielt (04.12, je ein Banc unter `lourd.lock`), alle grün: netz-motor-1201 (10), -2 (11), -3 (9);
  netz-echt-alles-1202 (38), -woerter (12); netz-echt-anwenden-1202 (21); netz-schutz-erweitert-1202 (14);
  netz-vorschlaege-folgen-1202 (23), -57 (3); netz-perf-1202 (11; `netz_motor_ticken` am Volumen 376 ms);
  netz-zwilling-gleichlauf-1201 (23); netz-steuerung-1201 (7); netz-echt-schutz-1202 (7); netz-signal-schwelle-1204 (15);
  zwilling-signal-schwelle-1204-gleich (10); vertretung (24); netz-p6-paie-an (15), netz-paie-7 (33); audit-schirm-rendu
  (569); netz-cockpit-1202 (11) und -aus (3); netz-regler-simulation (15), netz-simulationsbericht (6), -echt (5);
  `npm run build`; `node scripts/db-manifest.mjs vergleich`: 0 Abweichung.
  netz-p4-paie-luecken: 11 / 12 — der rote Fall (④ « gehalt » im Code) liegt in `20261204100020_netz_reglage_schutz_3.sql`,
  schon auf der Basis Prod; die beiden Dateien dieses Loses bestehen dieselbe Garde.
- Angepasst (nur die Liste « welcher Fall setzt den Körper zuletzt », Muster der Lose davor): netz-motor-2, netz-steuerung-1201
  (20261204200000 setzt `netz_motor_stufe` zuletzt), netz-echt-alles / netz-echt-anwenden (Basis ohne 000520 → auch ohne
  20261204200000, die davon abhängt), zwilling-signal-schwelle-1204-gleich (Körper ohne die Zeile « -- lot T0 »),
  vertretung (Liste der Migrationen).

Messungen (Banc, Volumen: 5 545 Vorgänge, 15 266 Gesten, 3 020 Vorschläge, 20 015 Glocken; bester von 3, Last anderer
Fenster): Motorlauf Basis 669 ms · AUS 670 ms · AN 680 ms (< 1 s). Alle 1 880 Stufen des Katalogs in einer Anweisung:
AUS ≈ 6,1 s · AN ≈ 6,2 s (Kosten des Richters von gestern; der Schlüssel wird dabei 1 × gelesen).
md5 AUS = Basis: Stufen des Katalogs `08cda178…` (vor den Entscheidungen) und `24350a3c…` (nach); Motorlauf `8b2860f5…`
(vor) und `85168771…` (nach), je 15 291 Gesten, 6 666 Glocken.
- Wiedergespielt: siehe Bericht des Loses (netz-motor-1201/-2/-3, netz-echt-alles-1202, -woerter, netz-echt-anwenden,
  netz-schutz-erweitert, netz-vorschlaege-folgen-1202 und -57, netz-perf-1202 (Lauf < 1 s), netz-zwilling-gleichlauf,
  netz-steuerung-1201, netz-p4 / p6 / paie-7, audit-schirm-rendu, Cockpit, `npm run build`).

## Fragen an die Eigentümerin / M3
1. **« extra »** (`jahresabschluss`, `steuer_finanzamt`, `ust_bwa`, `rechnung_verfolgung`, `ausschreibung_angebot`): ist
   das Geld? Unter dem Schalter gehen nur die Teile auf 1, die die Einstufung als geld / kunde führt; was dort anders
   eingestuft ist (z. B. eine Unterschrift im Jahresabschluss), bleibt auf 3. **Nicht gedeckelt**, nur gefragt.
2. **Gemischte Wörter**: « Rechnung unterschreiben » ist für den Richter « signatur » (Unterschrift vor Geld in der
   Reihenfolge). Ohne Geld-Einstufung des Schritts bleibt er auf 3. Soll ein Geld-Wort immer Geld sein?
3. **« kunde » ohne Geld**: einige als « kunde » eingestufte Abläufe sind eher Kundenkontakt als Geld (z. B.
   `nichtkonformitaet`, `audit_probe`, `baustellenende`, `neue_baustelle`, das Signal `ende:projekt_wochenstatus`, siehe
   Liste). Sie gehen mit dem Schalter auf 1. Neu einstufen (person / plan / frei) oder so lassen?
4. **`netz_motor_stufe_setzen`** lässt eine Stufe > 1 auf einem Geld-Element weiter speichern (sie wirkt unter AN nicht).
   Soll der Setter sie unter AN mit 22023 verweigern wie bei Lohn? (Nicht in diesem Los: Setter und Auslöser unberührt.)
5. **Gedeckelte « wartet »-Gesten** bleiben bis zu ihrem Lauf « wartet, Einspruch möglich » (nie ausgeführt). Sofort
   umstellen hieße `netz_motor_ticken` ändern — gewünscht?
6. **Schritte eines Geld-Ablaufs, die selbst kein Geld sind** (`fahrzeug#1`, `fahrzeug#3`): der Richter beurteilt den
   Schritt, sie bleiben auf 3. Soll ein Geld-Ablauf **alle** seine Schritte auf 1 ziehen?
7. Weitere Geld-nahe Klassen (z. B. « unumkehrbar » bei Zahlungen, « plan » bei Versicherungen) bleiben auf 3, wenn kein
   Teil als geld / kunde eingestuft ist. Gibt es Abläufe, die die Eigentümerin trotzdem als Geld sieht?
