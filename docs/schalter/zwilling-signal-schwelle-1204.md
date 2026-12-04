# Schalter `zwilling:signal_schwelle_1204` — Die Schwelle eines Signals (Los S)

04.12.2026, M10 (Los S, Branche `m10/zw-signal-schwelle-1204`, auf Los R `m10/zw-rejeu-1203`). Migration
`20261204100000_netz_signal_schwelle.sql` (Bereich 20261204100000–20261204100090 bei M3 angefragt), Inverse
`supabase/rollback/20261204100000_netz_signal_schwelle_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`), zusätzlich zu `tagesbericht:netz`. Lebt in der Karte « 🧪 Einstellung testen »
von Los R: ohne `zwilling:rejeu_reglage_1203` AN wird nichts montiert.

## Die Schwelle — Definition und warum
**Schwelle = « Wartezeit » eines Signaltyps in Stunden (0–168; 0 = keine).** Das Netz startet einen Ablauf **von selbst**
(Stufe ≥ 2: Motor ⓔ; Stufe 3: `netz_vorschlaege_folgen` ⓓ) aus dem Vorschlag dieses Signals erst, wenn der Vorschlag
mindestens N Stunden alt ist **und das Signal noch da ist**. Verschwindet das Signal vorher, schließt der Motor den Vorschlag
wie heute (`schliessen`, Grund `signal_weg`) — **ein Fehlstart weniger**. Solange die Zeit fehlt, gibt die Pforte `null`
zurück: der Motor versucht es beim nächsten Lauf (alle 15 min), `netz_vorschlaege_folgen` zählt « bleibt » (bestehende
Rotation).

Warum so: das Netz hat keine Zahl je Signal, an der ein « Schwellenwert » hängen könnte (eine Glocke ist ein Ereignis, kein
Messwert). Was es gibt und was weh tut, sind **Fehlstarts**: eine Glocke klingelt, das Netz startet sofort einen Ablauf, und
eine Stunde später ist der Anlass weg (zurückgezogen, erledigt). Eine Wartezeit ist die einzige Schwelle, die (a) der Motor
heute schon prüfen kann (Alter des Vorschlags, Signal da / weg), (b) im Verlauf der letzten 4 Wochen nachspielbar ist
(Entstehung, Start, Schließen « signal weg » sind dort), (c) nie eine Stufe hebt.

Nicht berührt: das **Ja der Leitung** (manuell), Gesten der Stufe 1 (Vorschlag), Schließen, Weitergeben, Erinnern.
**Eine Schwelle hebt nie eine Stufe** — sie hält nur einen Start zurück. **Lohn / Geld: höchstens Stufe 1** (dort startet das
Netz nie von selbst; die Schwelle wirkt nicht — die Karte sagt es). Keine Zeile von `netz_motor_stufen` wird gelesen oder
geschrieben.

**Welche Signale:** nur `glocke:*` und `ereignis:*` (Fakten, die schnell verschwinden können). Abgelehnt (22023 am Server,
die Karte erklärt es): `kalender:*` (periodisch, verschwindet nicht von selbst), `schritt:*` / `ende:*` / `kette:*` (folgen
einem erledigten Schritt), `frist:*`, `regel:*`, und jedes pseudonymisierte Signal (`pt_…`, uuid). Die Schwelle gilt je
**Typ** (`glocke:krank_gemeldet`), wie `quelle` der Vorschläge.

## Was AN liefert — nur die Leitung
In der Karte « 🧪 Einstellung testen » (Los R) bietet « Was ändern? » zusätzlich **« Schwelle eines Signals »**; ein Entwurf
`signal_schwelle` (Vertrag `zwillingEntwurf.js`, z. B. aus Los L) öffnet die Karte direkt dort (statt « nicht verfügbar »).
1. **Signal** (Glocken / Ereignisse der letzten 4 Wochen und schon eingestellte) und **Wartezeit** in Stunden; « Gilt jetzt ».
   Die geltenden Schwellen werden beim **Montieren dieses Teils** gelesen (`netz_signal_schwellen_lesen`, 1 Aufruf) — nie beim
   Rendern des Cockpits.
2. **Simulieren** — beim Klick, im Browser (`src/modules/tagesbericht/signalSchwelle.js`, rein): jeder Vorschlag « starten »
   dieses Signals der letzten 4 Wochen (`netz_zwilling_verlauf(28)`) — bereit = echter Start des Motors (sonst der nächste
   Lauf nach seiner Entstehung); mit N Stunden = max(bereit, erster Lauf ≥ Entstehung + N h); er findet statt, wenn das Signal
   dann noch da ist, die Leitung nicht vorher entschieden hat und es im Fenster liegt. Verglichen: geltende Schwelle (alt) gegen
   neue (neu). **Kein Aufruf, nichts geschrieben.** Ein Durchlauf über die Gesten + eine Sortierung der Vorschläge des
   Signals; kein Worker nötig: schlimmster Fall des Verlaufs (5 000 Vorschläge eines Signals, 5 000 Gesten — die Obergrenze je
   Liste des Servers) in Chromium **17 ms, CPU ×4 51 ms** (< 100 ms, Bank `…-browser`); kein « new Worker( » in tagesbericht.
   Gezeigt:
   - automatische Starts (= geöffnete Schritte) alt → neu;
   - **weniger ausgelöst** (Signal vorher verschwunden — Fehlstart vermieden), **mehr ausgelöst** (Schwelle gesenkt);
   - später / früher gestartet (Anzahl, Median in Stunden), vorher von Hand entschieden, am Stichtag noch in der Wartezeit;
   - **Belastung je Funktion** (Funktion des Schritts 1 des gestarteten Ablaufs): Starts alt → neu;
   - « Wirkt hier nicht » wenn das Netz bei diesem Signal nicht von selbst startet (Stufe 0 / 1, Lohn);
   - « nicht gelesen » wenn der Verlauf oder die Schwellen fehlen — nie « in Ordnung ».
3. **Übernehmen** — der einzige schreibende Geste: `netz_signal_schwelle_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)`,
   **1 Aufruf**. `p_entwurf = { art: "signal_schwelle", signal, wert, quelle? }` (geschlossene Form); `p_stand` = die beim
   Simulieren gelesene Version des Signals (0 = nie eingestellt; inzwischen geändert → **PT409**, « bitte erneut simulieren »);
   ohne Simulation (`p_ergebnis` mit `art = signal_schwelle`, `von`, `stichtag`, ≤ 4 000 Zeichen) → **55000** (dieselbe Wache
   wie `netz_reglage_anwenden`); Grund 3–300 Zeichen. Schreibt `netz_signal_schwellen` (gilt) und eine Version in
   `netz_signal_schwelle_versionen` (vorher, nachher, Grund, Quelle lernen / entlastung / hand, Zusammenfassung, wer, wann).
4. **Verwerfen** — nichts wird gesendet (der Entwurf wird geleert).
5. **Zurücksetzen** — ein Klick auf die Version, die für ihr Signal gilt: `netz_signal_schwelle_zurueck(p_version, p_grund)`
   stellt « vorher » wieder her, als **neue** Version (PT409, wenn sie nicht mehr gilt).

## Warum eigene Tabellen (nicht `netz_reglage_versionen`)
`netz_reglage_versionen` (Los R) hat `feld check (feld in ('frist','traeger'))`, `ablauf_id` und `nr` **NOT NULL**, und seine
Funktionen `netz_reglage_zurueck` / `netz_reglage_versionen` lesen einen Ablaufschritt. Eine Signal-Schwelle hat weder Ablauf
noch Schritt. Wiederverwenden hieße Los R umzudefinieren (gerade in Prüfung / Korrektur) — nicht ohne Los R zu brechen. Daher
zwei kleine Tabellen mit denselben Regeln (RLS an, keine Policy, alles entzogen, nur `service_role`; Klasse « system »; nie
gelöscht: Zurücksetzen fügt eine Version hinzu).

## Server (20261204100000)
- `netz_signal_schwellen` (signal pk, stunden 0–168, version, geaendert_am) — `service_role`: select, insert, update.
- `netz_signal_schwelle_versionen` (version pk, art anwenden / zurueck, signal, alt, neu, zurueck_auf, quelle, ergebnis, grund
  3–300, geaendert_am, geaendert_von) — `service_role`: select, insert.
- `netz_signal_schwelle_an()`, `netz_signal_schwelle_leitung()` (55000 vor 42501), `netz_signal_schwelle_von(text)` (die
  Pforte liest sie; `service_role`).
- RPC (authenticated + service_role, nie anon): `netz_signal_schwellen_lesen()`, `netz_signal_schwelle_anwenden(jsonb, text,
  int, jsonb)`, `netz_signal_schwelle_zurueck(int, text)`. Alle `security definer`, `search_path = ''`. 0 DELETE.
- **Umdefiniert: genau eine Funktion des Motors**, `netz_motor_aktion_anlegen` — Körper **in Kraft** (20261202000400) Byte für
  Byte, plus eine Deklaration `v_sw int` und **ein Block** gleich nach `if v_stufe = 0 then return null; end if;`:
  ```sql
  if p_aktion = 'starten' and p_vorschlag is not null and p_signal is not null and v_stufe >= 2 then
    if public.netz_signal_schwelle_an() then
      v_sw := public.netz_signal_schwelle_von(p_signal);
      if v_sw > 0 and exists (select 1 from public.tagesbericht_netz_vorschlaege x where x.id = p_vorschlag
                               and x.erstellt_am > public.netz_perf_jetzt() - make_interval(hours => v_sw)) then
        return null;
      end if;
    end if;
  end if;
  ```
  Unter AUS: dieselben Gesten, dieselbe Rückgabe (Bank: md5 des prosrc ohne den Block = Körper von gestern; ein ganzer
  Lauf des Motors beim Volumen und `netz_vorschlaege_folgen` = Lauf der Basis, Schwellen in der Tabelle gesetzt). Die drei
  Aufrufer (Motor ⓓ/ⓔ, `netz_vorschlaege_folgen`, Ausführen) sind **nicht** umdefiniert. Im Testmodus (`p_test`) gilt die
  Schwelle genauso (die Simulation zeigt, was der Echtbetrieb täte).

## AUS
Die drei RPC antworten 55000 vor jedem Lesen (auch für Mitarbeiter: der Schlüssel vor dem Recht); nichts wird geschrieben.
Die Pforte des Motors tut, was sie gestern tat. Die Karte von Los R ist Byte für Byte die von 46bdc677da (Los R nach der Prüfung M3) (zugeklappt, offen,
Entwurf `signal_schwelle` → « nicht verfügbar »); Cockpit und Steuerung Byte für Byte 35e5c3b641.

## Zurück
Schlüssel AUS (sofort: die Pforte prüft ihn bei jedem Start). Inverse: verweigert 55000 unter dem Schlüssel; setzt
`netz_motor_aktion_anlegen` auf den Körper von 20261202000400 zurück (Byte für Byte), entfernt die 6 Funktionen; die beiden
Tabellen bleiben (Verlauf « wer, wann, warum »; ohne den Block wirken sie nicht). 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-signal-schwelle-1204-pglite.test.js` — Volumen der Bänke netz-perf (500 Dossiers,
  13 Abläufe, 3 Monate, 20 000 Glocken): AUS 55000 und nichts schreibt; md5 der Pforte; Lauf des Motors und
  `netz_vorschlaege_folgen` AUS = Basis (Inverse in zurückgerollter Transaktion); AN: nur zu junge Starts fehlen, der Rest des
  Laufs gleich; Alter erreicht → Start; Signal weg → geschlossen, nie gestartet; Stufe 1 / Schließen unberührt; folgen « bleibt »
  dann gestartet; Rechte; Übernehmen (55000, PT409, 22023), Versionen, Zurücksetzen, « gilt »; Objekte; Inverse hin / zurück /
  wieder hin; Zeit.
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204.test.js` — das Nachspielen (rein, erfundene Daten).
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-karte.test.jsx` — die Karte (AUS: 4 Wahlen von gestern,
  « nicht verfügbar », 0 Aufrufe; AN: 1 Lesen, Simulieren 0, Übernehmen 1, Verwerfen 0, Zurücksetzen 1, 42501, PT409).
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-aus.test.jsx` — AUS Byte für Byte (md5 der Basen).
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-browser.test.js` — Chromium 390 / 1280 × hell / dunkel; Nachspielen im schlimmsten Fall unter CPU ×4 < 100 ms (CDP `Emulation.setCPUThrottlingRate`).

## S-2 — Der Zwilling kennt die Schwelle (M10, 04.12)
Die offene Frage von Los S (der Zwilling der Steuerung kannte die Schwelle nicht) ist geschlossen — **im selben Schlüssel**,
in derselben (noch nicht gesetzten) Migration 20261204100000, an Ort und Stelle ergänzt (⑦).

**Server (⑦).** `netz_zwilling_verlauf` = der geltende Körper von 20261202000310 + die mit « lot S-2 » markierten Zeilen:
unter `zwilling:signal_schwelle_1204` = an kommt ein Schlüssel `schwellen` { Signal: Stunden } dazu (nur Zeilen > 0; das Signal
nach derselben Regel und mit **demselben Salz** pseudonymisiert wie `vorschlaege.quelle` — dem `p_signal` der Pforte ⑥ —, sonst
fände der Zwilling seine Schwelle nicht). AUS: die Antwort von gestern **Byte für Byte** (das Salz wird wie gestern einmal
gezogen, nur benannt). `stand` (Fingerabdruck von roh) unverändert. `search_path ''`, SECURITY DEFINER, Rechte unverändert
(authenticated + service_role, nie anon; Mitarbeiter 42501 wie gestern); nichts wird geschrieben. Die Inverse setzt den Körper
von 20261202000310 Byte für Byte zurück (vor dem Entfernen von `netz_signal_schwelle_an`).

**Zwilling.** `reglerSimulation.js` (Modell) und `reglerSimulationSchnell.js` (Los P) wenden dieselbe Pforte an, **ein** Code:
`schwellenVon(verlauf)` / `schwelleHaelt(schwellen, p, T)` im Modell, vom schnellen importiert. Im Schritt ⓔ (Start, Stufe ≥ 2),
nach der Kappung (`max_aktionen_pro_lauf`, wie im Motor vor `netz_motor_aktion_anlegen`): ein Start wird zurückgehalten, wenn die
Schwelle N des Signals (`p.quelle`) > 0 ist und `erstellt_am > T − N h` (streng, auf die Mikrosekunde genau — PostgreSQL-
Zeitstempel; T = die Uhr des Passes, `netz_perf_jetzt()`); nichts wird gezählt, der nächste Pass versucht es wieder. **Ohne
`verlauf.schwellen`** (Schlüssel AUS, jede Antwort von gestern, alle Fixtures): `schwellenVon` → null, kein Code-Pfad ändert sich —
die Ausgaben von gestern Byte für Byte (Bänke von Los P und der Gleichheits-Shim grün). `{}` = keine Schwelle.

**Bank** `src/lib/zwilling/__tests__/zwilling-signal-schwelle-1204-gleich-pglite.test.js` (PGlite, alle Migrationen; ein Pass pro
Stunde, drei Tage; die Uhr des Passes = die gespielte Stunde, wie der Zwilling):
- AN: Motor = alter Zwilling = schneller Zwilling — dieselben Starts zu denselben Stunden (Schwelle 3 h / 2 h; eine halbe
  Millisekunde nach dem Pass geboren → eine Stunde später; zwischen zwei Pässen geboren; ohne Zeile / Zeile 0 → sofort; zu jung bis
  zum Ende → nie); Glocke während des Wartens weg → Schließen (signal_weg) vorgeschlagen, nie gestartet; alle Gesten gleich;
  alt = schnell Byte für Byte (Takt 60 und 15, Testmodus einstellung / aus); ohne `schwellen` startet der Zwilling sofort.
- Server: Schlüssel fehlt / « aus » / « AN »: md5(Antwort) = md5(Antwort des Körpers von gestern) auf demselben Satz (Zufallssalz
  auf beiden Seiten neutralisiert, in einer zurückgerollten Transaktion), kein `schwellen`, obwohl Schwellen in der Tabelle
  stehen; AN: Antwort ohne `schwellen` = gestern; Körper = 000310 + nur die « lot S-2 »-Zeilen; Rechte; nichts geschrieben.
- Schlüssel fehlt, derselbe Ablauf: sofortige Starts auf beiden Seiten; alt = schnell.
- `netz-signal-schwelle-1204-pglite`: die Inverse setzt auch den Verlauf auf 000310 zurück; der Wiederhinweg setzt ⑦.

**Offene Frage an M3 (älter als S-2, nicht geändert).** Unter AUS: ein Vorschlag wird gestartet, danach verschwindet sein Signal —
der Motor (ⓓ) schlägt dann noch « Vorschlag schließen (signal_weg) » vor (der Vorschlag bleibt `offen`), der Zwilling nicht (für
ihn ist der Vorschlag mit dem Start erledigt). Das ist ein Unterschied von gestern; ihn im Zwilling nachzubauen hieße, die
Ausgaben ohne Schwelle zu ändern (gegen « AUS = gestern »). Die Bank spielt diesen Fall deshalb nur unter AN (dort wird nicht
gestartet). Soll der Motor gestartete Vorschläge in ⓓ überspringen, oder der Zwilling den Vorschlag nachbilden?

**Antwort (Los G3, M10 04.12):** der Motor macht die Regel — der Zwilling wird nachgebildet, unter dem eigenen Client-Schlüssel
`zwilling:gleichlauf_signal_weg_1204` (AUS = gestern Byte für Byte). Fiche: `docs/schalter/zwilling-gleichlauf-signal-weg-1204.md`.
