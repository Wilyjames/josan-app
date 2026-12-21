# `netz:signal_kanal_1204` — Schalter `netz:signal_kanal_1204` — Kanal und Ruhezeiten eines Signals (Los t6b)

04.12.2026, M10-A14 (Grand chantier, Los t6b, Branche `m10/a-t6b-1204`, Basis Prod `ecb654f141`). Lücke **T6** des Konzepts
(§8 « Steuerung », Zeile « Signal » : *Kanal (Glocke / Digest / still), Ruhezeiten*). Schwellen in Tagen und Priorität: Los t6a
(A7), nicht hier. Migration `20261204200800_netz_signal_kanal.sql` (Bereich 20261204200800–200890), Inverse
`supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql` (nie automatisch). **Standard AUS** (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`, derselbe Name), zusätzlich zu `tagesbericht:netz`.

## AUS (Schlüssel fehlt, « aus », « AN », « true », « »)
- Die drei RPC (`netz_signal_kanal_lesen`, `_anwenden`, `_zurueck`) antworten **55000 vor jedem Lesen** (auch Mitarbeitern:
  der Schlüssel vor dem Recht); `netz_signal_kanal_ticken()` gibt `{lauf:'aus'}` zurück, liest und schreibt nichts.
- `netz_motor_ausfuehren` = Körper von **20261202000400 Byte für Byte** + die Zeilen « `-- lot t6b` »; die erste neue Prüfung
  ist `p_wer = 'motor' and aktion in (starten, weitergeben, erinnern) and netz_signal_kanal_an()` — unter AUS wird nichts
  weiter gelesen. Bank: md5 des prosrc ohne diese Zeilen = gestern; ein ganzer Lauf des Motors beim Volumen mit Einstellungen
  **in der Tabelle** (still, Digest, Ruhezeit) = Lauf der Basis (Inverse in zurückgerollter Transaktion).
- Cockpit (Leitung gelesen / nicht gelesen; Einsatzleitung) und Reiter Abläufe = **md5 der Basis ecb654f141** unter der
  Prod-Karte (alle Zwilling-Schlüssel an), Fixture `src/modules/tagesbericht/__tests__/fixtures/netz-signal-kanal-1204-aus.json`
  (vor jeder Änderung des Loses genommen, Commit 89a3b6a848).

## AN — nur die Leitung
**Was der Kanal tut** — nur für Gesten, die das Netz **selbst** ausführt (`p_wer = 'motor'`) und die läuten (starten,
weitergeben, erinnern). Das « Ja » der Leitung läutet wie gestern, zu jeder Stunde. Stufe < 2 (Vorschlag, Lohn/Geld ≤ 1):
der Motor führt nichts selbst aus, der Kanal wirkt dort nie. Testmodus: nichts.
- **glocke** — wie gestern: eine Glocke je Empfänger, sofort.
- **digest** (« Sammelmeldung ») — der Geste wird ausgeführt (Schritt geöffnet, weitergegeben, Erinnerung gezählt), aber **keine**
  Glocke: eine Zeile je Empfänger in `netz_signal_kanal_zustellung`; `netz_signal_kanal_ticken()` (pg_cron, **von M3 anzulegen**,
  z. B. Minuten 7,22,37,52, Job-Name `netz-signal-digest`) legt **eine** Glocke « Übersicht des Netzes · N Hinweise » je Person
  und Berliner Tag an (ab 7 Uhr, nicht in der Ruhezeit von « * »). Eine Zeile, deren Schritt inzwischen geschlossen ist, wird
  nicht mehr gemeldet (`entfallen`, nie gelöscht). **Im Zweifel läuten:** Digest gilt nur, wenn der Zustell-Lauf läuft (Takt
  < 2 h in `netz_signal_kanal_uhr`); sonst läutet der Motor wie gestern, und « Übernehmen » eines Digest wird verweigert (55000).
- **still** — ausgeführt, keine Glocke, nie; eine Spur (wer hätte geläutet).
- **Ruhezeit** (volle Berliner Stunden, von → bis, auch über Mitternacht): eine Geste, die **läuten würde** (Kanal glocke), wird in
  der Fenster nicht ausgeführt: `faellig_ab` = Ende der Fenster, Zustand bleibt `wartet`, sonst wird nichts geschrieben; beim
  ersten Lauf danach geht sie durch den **ganzen** Motor von gestern (Fakt noch da? Stufe? Grenzen?). Ein Typ kann « * » folgen,
  eine eigene Fenster haben oder **keine** (läutet auch nachts — z. B. ein Unfall).
- Ein Typ ohne Zeile (oder « wie alle Signale ») folgt « * »; ohne Zeile « * »: glocke, keine Ruhezeit.
- **Entscheidungen M10 (04.12, DECISIONS-M10-1204 Punkte 20–24):** (20) still / Sammelmeldung gelten **nicht** für Eskalationen an
  Leitung / Geschäftsführung (erinnern, Stufe der Eskalation ≥ 3): sie läuten immer (Kanal glocke; die Ruhezeit gilt für sie wie für
  jede Glocke). (21) Uhrzeit der Sammelmeldung: 7 Uhr (Berlin) Standard, **einstellbar** auf « * » (`digest_stunde` 0–23).
  (22) Ruhezeit: die ganze Geste wartet (angenommen); **ruhige Tage** « Wochenende » (Samstag und Sonntag in Berlin, ganzer Tag →
  Montag 0 Uhr), einstellbar auf « * », **standardmäßig aus**; ein Typ, der der Ruhezeit von « * » folgt, folgt auch dem
  Wochenende, ein Typ « keine » oder mit eigener Fenster nicht. (23) Eine stille / gesammelte Geste belegt ihren Platz in den
  Grenzen (angenommen). (24) Zwilling als eigenes Nachspielen außerhalb von reglerSimulation / verlauf: **Abweichung vom Konzept,
  angenommen** (siehe unten).

**Die Grenzen bewegen sich nicht.** `netz_motor_ticken` wird **nicht** umdefiniert; `max_glocken_pro_empfaenger_tag` (3) und
`max_glocken_pro_lauf` (10) werden dort VOR `netz_motor_ausfuehren` gezählt, über `empfaenger` / `glocken_tag` — die dieses Los
genau wie gestern schreibt, **welcher Kanal auch immer**. Ein Hinweis in der Sammelmeldung oder still belegt seinen Platz wie
eine Glocke: nie mehr Meldungen je Person und Tag als gestern, oft weniger Glocken. (Der Zähler `glocken` des Laufs zählt
weiterhin Meldungen, nicht nur Glocken.) Eine in der Ruhezeit zurückgehaltene Geste zählt als ausgeführte Geste des Laufs
(`max_aktionen_pro_lauf`), nicht als Glocke.

**Die Karte** « Kanal und Ruhezeiten » (zugeklappt im Cockpit, unter « Einstellung testen »; Leitung = derselbe Richter wie
Los R, `rejeuReglageDarf`; montiert nur unter AN): Lesen (Einstellungen + 4 Wochen `netz_zwilling_verlauf(28)`) **erst beim
Öffnen**, nie beim Rendern des Cockpits; « nicht gelesen », nie « in Ordnung ».
1. **Signal** (« Alle Signale » oder ein Typ, der in 4 Wochen geläutet hat / schon eingestellt ist), **Kanal**, **Ruhezeit** (keine /
   von–bis / wie alle Signale); « Gilt jetzt »; die Grenzen (gelesen, nie hier geändert).
2. **Simulieren** — im Browser (`src/modules/tagesbericht/signalKanal.js`, rein, **kein Aufruf**): jede Geste des Netzes, die in
   4 Wochen geläutet hat (vom Motor ausgeführt, ≥ 1 Empfänger), zum echten Zeitpunkt, unter der geltenden (alt) und der neuen
   Einstellung: Glocken sofort, Glocken nach der Ruhezeit (Median der Wartezeit, Schritte später geöffnet), in der
   Sammelmeldung, still. Annahme: der Zeitpunkt der Ausführung ist der Zeitpunkt, zu dem die Geste bereit war.
3. **Übernehmen** — der einzige schreibende Geste: `netz_signal_kanal_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)`, 1 Aufruf;
   `p_entwurf = { art: "signal_kanal", signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde?, wochenende? }` (die beiden letzten nur für « * ») (geschlossene Form, 22023); `p_stand` = gelesene
   Version (PT409); ohne Simulation 55000; Grund 3–300 Zeichen. Schreibt `netz_signal_kanaele` und eine Version in
   `netz_signal_kanal_versionen` (vorher, nachher, Grund, Zusammenfassung, wer, wann).
4. **Verwerfen** — nichts wird gesendet. 5. **Zurücksetzen** — ein Klick auf die geltende Version: `netz_signal_kanal_zurueck`,
   eine **neue** Version (PT409, wenn sie nicht mehr gilt).

## Server (20261204200800)
- Tabellen (RLS an, keine Policy, alles entzogen, `service_role` allein; Klasse « system »; nie gelöscht):
  `netz_signal_kanaele` (gilt), `netz_signal_kanal_versionen` (Verlauf), `netz_signal_kanal_zustellung` (nur uuid, kein Text),
  `netz_signal_kanal_uhr` (eine Zeile: Takt).
- Intern (`service_role`): `_an`, `_leitung` (55000 vor 42501), `_zeile`, `_digest_bereit`, `_ruhe_ende`, `_ruhe_bis`, `_von`, `_ablegen`,
  `_zustellen`, `_form`; `_ticken()` (pg_cron) und `_nachliefern()` (von Hand: stellt ALLES zu, Schlüssel an oder aus).
- RPC (authenticated + service_role, nie anon): `netz_signal_kanal_lesen()`, `_anwenden(jsonb, text, int, jsonb)`,
  `_zurueck(int, text)`. Alle `security definer`, `search_path = ''`. 0 DELETE.
- **Umdefiniert: genau eine Funktion**, `netz_motor_ausfuehren(uuid, text)` — Ausgangskörper **20261202000400**.

## Zwilling (Gleichlauf)
`signalKanal.js` ist die Regel des Servers im Browser (`ruheEnde`, `kanalVon`, `kanalGeste`, `kanalForm`). Bank
`src/lib/zwilling/__tests__/zwilling-signal-kanal-1204-gleich-pglite.test.js`: `netz_signal_kanal_ruhe_ende` = `ruheEnde` auf
die Millisekunde (90 Fenster × halbe Stunden über 10 Tage, beide Zeitumstellungen 2026); `netz_signal_kanal_ruhe_bis` = `ruheBis`
(Wochenende, 3 Einstellungen × 15 Tage); `netz_signal_kanal_von` = `kanalVon`
(« * » × Typ × Takt); ein Lauf des Motors beim Volumen unter AN: für **jede** läutende Geste sagt der Zwilling das Schicksal
genau voraus (sofort / warten bis faellig_ab / Sammelmeldung / still). **Erklärte Abweichung vom Konzept (Entscheidung M10 Punkt 24):** der Zwilling dieses Loses
ist ein eigenes Nachspielen (`signalKanal.js`), nicht `reglerSimulation*.js` (Exklusivität Los A13) und nicht
`netz_zwilling_verlauf` (Exklusivität A1). Die Modelle `reglerSimulation*.js` kennen den Kanal daher nicht: dort ändert er nichts an
Gesten und Grenzen (Digest/still belegen ihren Platz wie eine Glocke) — nur die Ruhezeit (und das Wochenende) verschiebt einen
Schritt; das zeigt allein die Karte dieses Loses.

## Zurück
Schlüssel AUS (sofort: der Motor prüft ihn bei jeder Geste; Digest-Zeilen bleiben stehen — dann
`select public.netz_signal_kanal_nachliefern();`). Inverse: verweigert 55000 unter dem Schlüssel, solange ein Hinweis wartet
oder ein Cron-Job `netz_signal_kanal_ticken` aufruft (`cron.unschedule('netz-signal-digest')` zuerst); setzt
`netz_motor_ausfuehren` auf 20261202000400 Byte für Byte, entfernt 15 Funktionen; die 4 Tabellen bleiben. 0 DELETE.

## Kontrolle nach dem Einschalten (M3)
1. pg_cron `netz-signal-digest` → `select public.netz_signal_kanal_ticken()`; `netz_signal_kanal_lesen().digest.bereit` = true.
2. Karte sichtbar Leitung allein; Büro → 42501; « Simulieren » = 0 Schreiben; ein Übernehmen (z. B. « * » Ruhezeit 22–6) und
   Zurücksetzen → 2 Versionen.
3. `cmp` Lohn vorher / nachher (keine Lohntabelle wird gelesen).

## Bänke
- `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-pglite.test.js` — AUS, AN (still, digest, Zustellung, Ruhezeit,
  « keine », Ja der Leitung), Rechte, Übernehmen / Zurücksetzen, Objekte, Inverse, Zeit.
- `src/lib/zwilling/__tests__/zwilling-signal-kanal-1204-gleich-pglite.test.js` — Gleichlauf (oben).
- `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204.test.js` — Regel und Nachspielen (rein).
- `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-karte.test.jsx` — Karte, Dépôt, Schlüssel.
- `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-aus.test.jsx` — AUS Byte für Byte (md5 der Basis).
- `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-browser.test.js` — Porte visuelle in Chromium (390 / 1280 px, hell / dunkel,
  zu / offen / simuliert; Prod-Schlüssel): kein Querscrollen, Ziele ≥ 44 px, Kontrast AA, ≤ 2 Schriftstärken (600 / 800), kein Emoji.

## Signalnamen auf der Karte (Porte visuelle, M40-V6B, 05.12 ; D9, D33)
- Ein Signal erscheint nie mit seiner Kennung, sondern mit seinem Namen. Die Quellen gelten in dieser Reihenfolge :
  `GLOCKE_TEXT` (« glocke:* »), `EREIGNIS_TEXT` (« ereignis:<Gruppe>:<Fakt> »), `lesbarerName`.
  Gilt für die Auswahl « Signal », den Satz der Simulation und die Versionen.
- Liefert keine Quelle einen lesbaren Namen, bleibt die Kennung stehen (nichts wird erfunden). Die Option trägt dann `data-kanal-roh`.
- An den Server geht weiter die Kennung.
- **Bekannte Grenze** : zwei Signale verschiedener Art mit demselben Typ (z. B. `frist:x` und `ereignis:x`) bekämen denselben Namen.
  Der Fall ist nicht aufgetreten. Unterscheidende Zusätze werden nicht erfunden (D33, Q2).
