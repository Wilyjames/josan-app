# `netz:motor_1201` — Schalter `netz:motor_1201` — der Netz-Motor am Server (Schritt 5, Q-A)

01.12.2026, M9. Migrationen `20261201001000_netz_motor_grund.sql`, `20261201001100_netz_motor_lauf.sql`,
`20261201001200_netz_motor_vorschlaege_lesen.sql` (nach `20261130235200`), Inversen in `supabase/rollback/`. Standard AUS.

## Warum
Stufe 1 (Netz 1c) schlägt vor, ein Mensch klickt. Konzept §6: der Motor **beobachtet** das Ende eines Schritts, gibt an den
**Träger des Tages** der nächsten Funktion weiter und **eskaliert** (Erinnerung → Vertretung → Leitung → GF). Entscheidung Q-A
(30.11): Stufe 3 = Erinnerungen und beobachtete Abschlüsse, Stufe 2 = Start eines Ablaufs und Weitergabe, Rest Stufe 1;
Schutzbereiche §7 immer höchstens Stufe 1.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: `netz_motor_ticken()` liest nur den Schlüssel und gibt `{lauf:'aus'}` zurück — keine Zeile
  gelesen oder geschrieben. `tagesbericht_netz_vorschlaege_lesen()` liefert die Liste von gestern, Byte für Byte.
  Die Leitungs-RPC (`netz_motor_lesen`, `_entscheiden`, `_stufe_setzen`, `_einstellungen_setzen`) antworten 42501.
- **AN**: jeder Lauf (pg_cron, alle 15 min)
  1. beobachtet laufende `funktion_folge`-Dossiers (state:ketten) und verfolgt ihren offenen Schritt (`netz_motor_vorgaenge`,
     Träger des Tages über `tagesbericht_traeger_am`, Frist in Werktagen RP);
  2. **schließt beobachtet**: Schritt im Dossier erledigt / Dossier abgebrochen / konfigurierte Endbedingung
     (`schritt_ende`) / auslösendes Signal verschwunden; ein offener Vorschlag, dessen Fakt verschwunden ist. Spur:
     `geschlossen_von = 'motor'`, `geschlossen_am`, `grund`. Nie DELETE; nie Schließen auf einem nicht beurteilbaren Fakt;
  3. **Weitergabe** nach einem beobachteten Ende: Träger des Tages der nächsten Funktion, eine Glocke;
  4. **Start** eines vorgeschlagenen Ablaufs (nur ab Stufe 2);
  5. **Eskalation** in Werktagen nach der Frist (Standard 1/2/3/5): Träger → Vertretung → Träger von `leitung_funktion`
     (Standard `einsatzleitung`) → Geschäftsführung; eine Glocke pro Stufe, einmal (`netz_motor_aktionen.schluessel`
     eindeutig, `quelle_id` `netz:motor:<id>`), höchstens eine Eskalationsstufe pro Schritt und Tag.
  Glocken nur über `public.notification_upsert` (unverändert), typ `netz_motor`.
- **Immer simuliert**, solange die Einstellung `testmodus` wahr ist (Standard!) oder `netz:testmodus_1201` an ist.
- **Stufen**: ohne `netz:stufen_1201` wird jede Aktion Stufe 1 (`vorgeschlagen`, ein Mensch bestätigt).

## Kein Schwall beim Einschalten (Startpunkt)
`netz_motor_uhr.an_seit` / `echt_seit` = erster Lauf (bzw. erster echter Lauf); mehr als 2 h ohne Lauf = neuer Start.
Vorschläge von vor dem Start werden nie geschlossen oder gestartet; Eskalation zählt ab max(Frist, Starttag), also frühestens
1 Werktag nach dem Einschalten; Schritte von vor dem echten Start werden ohne Weitergabe geschlossen; pro Lauf höchstens
`max_aktionen_pro_lauf` (25) Aktionen und `max_glocken_pro_lauf` (10) Glocken. Bank: 12 überfällige Altfälle → 0 Glocken
im ersten Lauf, danach ≤ 10.

## Einschalten (M3)
```sql
select cron.schedule('netz-motor', '*/15 * * * *', $$select public.netz_motor_ticken()$$);
update public.app_config set value = value || '{"netz:motor_1201": "an"}'::jsonb where key = 'read_from';
```
Vier Wochen simuliert (Journal `netz_motor_aktionen`, `simuliert = true`), dann Leitung: `netz_motor_einstellungen_setzen
('{"testmodus": false}', 'Grund', <version>)` → Stufe 1 echt. Stufen 2/3: `netz:stufen_1201` (eigene Karte).

## Rücksprung
`value - 'netz:motor_1201'` (nie DELETE): sofort AUS, Liste wie gestern. Vollständig (nie automatisch): Cron entfernen
(`select cron.unschedule('netz-motor')`), dann Inversen 001200 → 001100 → 001000; sie verweigern (55000), solange der
Schlüssel an ist oder Daten des Motors da sind (das Journal geht nicht verloren). Die Inverse 001200 gibt den Körper von
`tagesbericht_netz_vorschlaege_lesen` aus 20261128900300 Byte für Byte zurück.

## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` (UTC und Berlin).

## Nachbesserung nach den Vorbehalten von M3 (Los „netz-motor-2“, 01.12.2026)
Migrationen `20261201001300_netz_motor_schutz_stufen.sql`, `20261201001400_netz_motor_lauf_reserven.sql` (nach 001200),
Inversen `supabase/rollback/…001300…_inverse.sql`, `…001400…_inverse.sql` (NIE automatisch; verweigern 55000, solange ein
Schlüssel `netz:*` an ist; geben die Körper von B Byte für Byte zurück; zuerst 001400, dann 001300). **Kein neuer Schlüssel**:
alles wirkt nur unter `netz:motor_1201` (AUS = wie gestern). B bleibt unverändert, die Funktionen werden per
`create or replace` (gleiche Signatur, gleiche Rechte) ersetzt; eine neue Spalte `netz_motor_uhr.stufen_seit`.
- **R2 Testmodus**: ein verfolgter Schritt wird *blind* geschlossen (die Aktion `sim:schliessen:…`, Zustand `simuliert`, IST der
  simulierte Zustand; der echte Schritt bleibt `offen`); Weitergabe simuliert (`sim:weitergeben:…` mit berechneten Empfängern,
  keine Glocke); der nächste Schritt eines Dossiers wird beobachtet und seine Eskalation simuliert (`simuliert`, Empfänger berechnet).
- **R3a** Echter Start (erstmals oder nach Testmodus/Pause): die Eskalation beginnt bei null ab `echt_seit`; wartende/vorgeschlagene
  Glocken-Aktionen von davor → `hinfaellig` (motor); eine *simulierte* Schließung bremst die echte Eskalation nicht.
- **R3b** Die nächste Stufe zählt nur wirklich ausgeführte Erinnerungen (`ausgefuehrt`; `kein_empfaenger` = niemand auf dieser
  Stufe → weiter); eine offene Erinnerung (vorgeschlagen/wartet) blockiert den Aufstieg.
- **R3c** `netz:stufen_1201` geht AN: `stufen_seit` = jetzt, die Leiter beginnt wieder bei Stufe 1 (offene Erinnerungen → hinfaellig).
- **R3d** Einspruch/Ablehnung einer Erinnerung beendet die Leiter dieses Schritts.
- **R3e** `max_glocken_pro_lauf` zählt **Empfänger** (Stufe 4 = ganze GF), vor dem Läuten gezählt; was nicht passt, wartet.
  Hinweis: ist die GF größer als `max_glocken_pro_lauf`, läutet Stufe 4 nie (Wert entsprechend setzen).
- **Kleinere**: Glocke, die die Tür `notification_upsert` nicht gesetzt hat → `kein_empfaenger`, grund `ohne_glocke` (nicht gezählt);
  „nein“ der Leitung auf das Schließen eines Schritts → Schritt geschlossen, grund `abgelehnt` (Stufe 1) / `eingespruch` (Stufe 2),
  `geschlossen_von` = Leitung; der Motor verfolgt ihn nicht weiter.
- **Kopf-Korrektur** (B, „keine Funktion der Abwesenheit wird gelesen“): Stufe 2 (Vertretung) RUFT `tagesbericht_abwesend_am`
  (Regel D1 des Tagesberichts: Profil inaktiv, Abwesenheitsfenster, Tagesstatus urlaub/krank/frei in `tagesbericht_tage`) — ein
  Ja/Nein der Anwesenheit; keine Lohn-/Urlaubs-/Abwesenheits-/Zeitbefund-/Stundenzettel-Tabelle wird gelesen.
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (rot auf B allein, grün mit 001300/001400; UTC und Berlin).

## Nachbesserung 3 (Los „netz-motor-3“, 01.12.2026)
Migrationen `20261201001500_netz_motor_schutz_einstellungen_3.sql`, `20261201001600_netz_motor_lauf_reserven_3.sql` (nach 001400),
Inversen `supabase/rollback/…001500…_inverse.sql`, `…001600…_inverse.sql` (NIE automatisch; 55000 solange ein Schlüssel `netz:*` an
ist; geben die Körper von motor-2 Byte für Byte zurück; zuerst 001600, dann 001500; die Spalten bleiben). **Kein neuer Schlüssel**,
weiterhin 28 Funktionen `netz_motor_%`. Neu: Spalten `netz_motor_aktionen.glocken_tag` (date) und `.fakt_weg_am` (timestamptz),
Einstellung `max_glocken_pro_empfaenger_tag` (Standard 3). `netz_motor_stufe_setzen` und `netz_motor_einstellungen_setzen` werden
**nicht** neu definiert (Los E, 003200, definiert sie danach); die Einstellung geht durch die bestehende RPC, weil der Schlüssel in
`netz_motor_standard()` steht; `netz_motor_ticken` begrenzt den Wert (Zahl → ganze Zahl 1…50, sonst 3).
- **A Einspruch auf ein Schließen**: „nein“ auf das Schließen eines Schritts → der Schritt **bleibt offen** und verfolgt
  (Erinnerungen, Eskalation). Neu vorgeschlagen wird das Schließen nur bei einer **neuen Tatsache**: (1) ein anderer
  Schließgrund als die bereits abgelehnten, oder (2) derselbe Grund, nachdem er seit dem „nein“ mindestens einmal **beobachtet
  fehlte** (Dossier-Schritt wieder offen und dann wieder erledigt; Glocke zurück und wieder weg; D2-Fakt / `schritt_ende` weg und
  wieder da). „Beobachtet fehlt“ = beurteilt, nie bei nicht beurteilbarem Fakt; Spur `fakt_weg_am` an der abgelehnten Aktion.
  Schlüssel `schliessen:vorgang:<id>`, dann `:<n>`. **Verfolgung beenden** nur ausdrücklich: `netz_motor_entscheiden(id,
  'nicht_mehr_verfolgen')` (gleiche Signatur, ein Wert mehr; auf jede Aktion eines Schritts, in jedem Zustand): Schritt
  geschlossen, grund `nicht_verfolgt`, `geschlossen_von` = Leitung; wartende Aktionen → `hinfaellig`; eine Journalzeile
  (`halt:vorgang:…`, schliessen, `nicht_verfolgt`, ausgefuehrt). Die Beobachtung der Dossiers öffnet einen beendeten Schritt nie
  wieder; ein Start oder eine Weitergabe öffnet **dieselbe Zeile** wieder (grund `wieder_offen`, neue Episode: Eskalation,
  Schließen, Weitergabe neu) — kein Konflikt mit der Eindeutigkeit (ablauf_id, anlass, nr).
- **B Unterbrechung**: mehr als 2 h ohne Lauf setzt **nichts** zurück (an_seit, echt_seit, Leiter, Einsprüche, Weitergaben,
  Schlüssel und damit `quelle_id` bleiben; keine Wiederauferstehung einer zurückgezogenen Glocke). Nur der allererste Lauf, der
  echte Start (testmodus → false, R3a) und `netz:stufen_1201` AN (R3c) setzen einen Start. R3a lässt wartende **Weitergaben**
  stehen; Einspruch/Ablehnung einer Erinnerung gilt für den ganzen Schritt, über jeden Start hinweg; ein Schritt `herkunft motor`
  (aus Start/Weitergabe, nur im echten Betrieb entstanden) gibt auch weiter, wenn er vor einem wieder aufgenommenen echten Start
  entstand.
- **C Glocken pro Empfänger**: höchstens `max_glocken_pro_empfaenger_tag` (3) Motor-Glocken je Person und Berliner Tag
  (`glocken_tag`); die Aktion wartet an ihrem Platz. Stufe 4 (ganze GF) zählt in `max_glocken_pro_lauf` als **eine** Einheit
  (wartet nicht mehr endlos, wenn die GF größer ist). **Glättung**: ein Rückstandsschritt (Frist vor Beginn der Leiter) beginnt
  bei Beginn + floor(Rang / N) Werktagen (Rang nach Frist, dann id): N Schritte starten pro Werktag statt alle zugleich. Die
  Simulation wendet dieselbe Grenze an. Bank (30 Rückstandsschritte, GF 2 und 5, 6 Tage à 6 Läufe): je Person und Tag max. 3;
  VW 3/3/3/3/3/3, VT ab Tag 2, EL ab Tag 3, jede GF-Person ab Tag 5 je 3; Stufe 4 läutet auch bei GF 5 > Plafond 4 (motor-2: VW
  10–30 am ersten Tag, GF 5 nie).
- **F**: die simulierte Weitergabe zählt nicht mehr in `neu` (im echten Betrieb entsteht sie in der Ausführung).
- **G**: eine Erinnerung, deren Glocke die Tür nicht gesetzt hat (`kein_empfaenger`/`ohne_glocke`), gilt nicht als erledigt:
  dieselbe Stufe startet beim nächsten Lauf neu (Schlüssel `:<n>`), sobald die Tür da ist; ohne Tür wird keine Erinnerung angelegt.
- **H**: in der Simulation blockiert eine simulierte Erinnerung der **Stufe 1** („würde vorgeschlagen“) den Aufstieg wie im echten
  Betrieb; nur Stufe ≥ 2 („würde läuten“) zählt als erledigt. Neue Zähler im Bericht und `letzte_zaehler`: `vorgeschlagen`
  (Stufe-1-Aktionen) und `wuerde_laeuten` (Simulation: Empfänger, die geläutet würden); `glocken` bleibt die echt gesetzten.
- **Für den Leitungs-Bildschirm (anderes Los)**: `netz_motor_lesen` listet nur `vorgeschlagen`/`wartet`; für „nicht mehr
  verfolgen“ braucht er die offenen Schritte (`netz_motor_vorgaenge` offen) mit abgelehnten Schließungen (`zustand` abgelehnt /
  eingespruch, `fakt_weg_am`), und die neuen Zähler.
Bank: `src/lib/zwilling/__tests__/netz-motor-3-1201-pglite.test.js` (rot auf motor-2, grün mit 001500/001600; UTC und Berlin).

## Nachbesserung 4 (Los „netz-steuerung-4“, 01.12, M9)

Kein neuer Schlüssel; 001500 / 001600 bleiben unverändert. Weiterhin 28 Funktionen `netz_motor_%`.
- **(7) `20261201003500_netz_motor_schutz_4.sql`**: `netz_motor_schutz` (aus 001500, eine Zeile): « HU-AU », « HU+AU »,
  « HU - AU », « HU + AU » sind wie « HU/AU » TÜV des Fuhrparks, kein Lohn; « AU » allein, AU-Bescheinigung,
  Arbeitsunfähig… bleiben Lohn. Bank: Tabelle der Bezeichnungen in `netz-steuerung-4-1201-pglite.test.js`.
- **(8) `20261201003600_netz_motor_lauf_4.sql`**: `netz_motor_ticken` (aus 001600): (a) die Weitergabe der Stufe 1, die
  `netz_motor_ausfuehren` in ⓖ beim Schließen anlegt, zählt in `vorgeschlagen`; (b) `gekappt` zählt eine zurückgehaltene
  Geste einmal je Lauf (vorher je Runde, also doppelt); (c) bei Gleichstand (gleicher Lauf) folgt ⓖ der Reihenfolge von ⓕ:
  Frist des Schritts, dann seine Id, dann die Gesten-Id (vorher: Gesten-Id, Zufall). Der Zwilling folgt (siehe
  `netz-zwilling-verlauf-1201.md`).
- **(5) Inverse von 001500 und 001600** verweigern jetzt (55000) zusätzlich, solange ein Schritt nach „nein“ auf sein
  Schließen offen ist, ein Stopp `nicht_mehr_verfolgen` existiert (grund `nicht_verfolgt`, Zeile `halt:…`), ein Fakt als
  abwesend gesehen wurde (`fakt_weg_am`) oder ein Schritt wieder geöffnet wurde (`wieder_offen`): motor-2 kann sie nicht
  lesen. Dann vorwärts korrigieren, nicht zurück. Inverse von 003600/003500 vorher spielen (Körper von 001600/001500 Byte für
  Byte; verweigern unter einem Schlüssel netz:*).

## Nachbesserung 5 (Los „netz-steuerung-5“, 01.12, M9) — conditions de M3

Aucune migration du moteur dans ce lot (la Steuerung seule : `20261201003700`, voir `netz-steuerung-1201.md`).
- **(c) Banc obligatoire** : `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` est OBLIGATOIRE
  (UTC et Europe/Berlin) pour tout lot qui touche `netz_motor_ticken` (migration) ou `src/lib/zwilling/reglerSimulation.js`
  (le jumeau) ; **un rouge bloque la pose**.
- **(d) Clés AUS** : `netz:steuerung_1201`, `netz:zwilling_verlauf_1201` et les clés client (`zwilling:steuerung_1201`)
  restent AUS ; le réglage **`testmodus=false` est interdit** jusqu'à une décision écrite de la propriétaire.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9) — réserves de la relecture M3

- **(3) `20261201004000_netz_motor_lauf_6.sql` — le dernier départage sans uuid (8c).** `netz_motor_ticken` (corps de 003600,
  quatre lignes `order by`) : à égalité de temps (lignes nées du même passage : `now()`), ⓒ, ⓓ, ⓕ et ⓖ départagent par
  Ablauf, étape (`nr`), `anlass` (et `quelle` en ⓓ) **sans leurs uuid** (`regexp_replace` des formes 8-4-4-4-12 / 32 hex
  et des jetons `pt_…`), puis en ⓖ `aktion` et `palier` — au lieu de l'uuid de l'étape puis du geste (hier : le geste qui
  passait sous le plafond était choisi par un uuid tiré au hasard). Le jumeau (`reglerSimulation.js`, `ohneKennung` /
  `ohneUuid`) applique le même ordre : il voit l'anlass pseudonymisé, le serveur en clair, les deux comparent la même chaîne
  (`collate "C"` = l'ordre de `<` en JavaScript sur ces caractères ASCII). **Ce qui reste un uuid, et pourquoi** : en tout
  dernier l'id (ⓒ ⓓ ⓕ), ou `vorgang_id` puis l'id du geste (ⓖ), pour un ordre total ; il ne départage plus que deux lignes
  qui ne diffèrent QUE par un uuid (même Ablauf, même étape, même anlass à un uuid près) — aucune autre donnée ne les
  distingue, et ces tables n'ont aucune colonne de création ordonnée (séquence, horloge par ligne) ; en ajouter une
  toucherait des tables posées. Le jumeau y garde l'ordre de création. Weiterhin 28 Funktionen `netz_motor_%`.
- **(2) Echter Betrieb** : `netz_motor_einstellungen_setzen('{"testmodus": false}', …)` (étape « Einschalten » plus haut)
  exige désormais `netz:echtbetrieb_freigabe` = « an » (décision écrite de la propriétaire ; sinon 55000). Fiche
  `netz-echtbetrieb-freigabe-1201.md`.
- **(5) Retour arrière : éteindre le moteur ET le testmodus AVANT les inverses de 003500 / 003600** (et de 004000) :
  1. Cron arrêté (`select cron.unschedule('netz-motor')`) puis **toutes** les clés `netz:*` AUS (`netz:motor_1201`,
     `netz:testmodus_1201`, `netz:stufen_1201`, `netz:echtbetrieb_freigabe`, …) — les inverses 003500 / 003600 / 004000
     refusent (55000) sinon ;
  2. le **réglage** `testmodus` remis à `true` (par la Steuerung : une descente, libre, versionnée) — aucun réel en cours
     quand le corps d'avant revient ; un rallumage ultérieur repart en test ;
  2 bis. **inverse 004100 en premier** — il rend la sémantique de 001000 : un `testmodus=false` stocké redevient effectif
     dès que `netz:testmodus_1201` est AUS. D'où l'étape 2 AVANT lui (vérifier `werte -> 'testmodus'` = `true`) ;
  3. ensuite seulement : inverse 004100 → 004000 → 003900 → 003600 → 003500 → (001600 → 001500, voir « Nachbesserung 4 » (5)). L'inverse de
     003600 refuse tant que 004000 est posée. Après l'inverse 004000, revenir aussi au jumeau d'avant (git) — sinon le banc
     gleichlauf peut diverger à égalité.
- Bancs : `src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (3)(4), `netz-zwilling-gleichlauf-1201-pglite.test.js`
  (OBLIGATOIRE, vert UTC et Berlin), `netz-motor-1201/3-1201-pglite.test.js`, `netz-steuerung-4-1201-pglite.test.js`.
