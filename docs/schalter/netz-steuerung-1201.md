# `netz:steuerung_1201` — Schalter `netz:steuerung_1201` — die Steuerung des Netzes (Schritt 6, Konzept §8)

01.12.2026, M9 (Los E). Migrationen `20261201003100_netz_steuerung.sql` und `20261201003200_netz_steuerung_tor.sql`
(nach `20261201003000`), Inversen in `supabase/rollback/`. Standard AUS. Die Steuerung **ruft** die RPC des Motors
(`netz_motor_einstellungen_setzen`, `netz_motor_stufe_setzen`) auf, mit allen ihren Prüfungen (Schutz §7 → 22023, PT409,
globaler Standard höchstens 1). 003200 definiert genau diese zwei RPC aus ihrem Körper von `20261201001300`
(netz-motor-2) neu, Byte für Byte gleich bis auf **eine** Garde-Zeile.
Bildschirm: Schalter **nur am Client** `zwilling:steuerung_1201` (nicht in ETAT-CIBLE), Block „Steuerung des Netzes“ in
„Vorschläge des Netzes“ (Abläufe), nur Leitung.

## Warum
Konzept §8: jede Einstellung ist **versioniert** (wer, wann, warum), **vorher simuliert** (der Zwilling spielt vier echte
Wochen nach) und **mit einem Klick umkehrbar**.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: die vier RPC antworten 55000, sonst wird nichts gelesen. Alles wie gestern.
- **AN** (Leitung: Konto `leitung` UND `netz:motor_1201`, sonst 42501):
  - `netz_steuerung_simulation_melden(werte, stufen, version, ergebnis)`: meldet eine Simulation (Zusammenfassung in Zahlen);
    → `simulation_id`, gültig 30 Minuten.
  - `netz_steuerung_anwenden(werte, stufen, grund, version, simulation)`: übernimmt — **Regel „keine Übernahme ohne
    Simulation“** (sonst 55000): Simulation derselben Person, **derselben** Änderung (md5 von Werten und Stufen), auf dem
    **aktuellen** Stand (gleiche Version, gleiche Stufen wie bei der Simulation), höchstens **30 Minuten** alt, **einmal**
    verwendbar. Grund Pflicht (3–300 Zeichen, sonst 22023). Eine neue Version (`netz_steuerung_versionen`: Werte, Stufen,
    wer, wann, warum, Simulation und ihr Ergebnis). Ein Schutz-Element über seiner Grenze: 22023, **alles** zurückgerollt.
  - `netz_steuerung_zurueck(version, grund)`: stellt eine frühere Version wieder her, **als neue Version** (nie Umschreiben
    der Geschichte); ohne Simulation (ein Klick), Grund Pflicht. `schutz_extra` wird nie kleiner (Vereinigung); eine Stufe
    über einer seither gewachsenen Schutzgrenze wird gedeckelt (Lohn 0, sonst 1); eine **später angelegte** Stufenzeile
    kann nicht gelöscht werden (kein DELETE) und wird auf den sicheren Wert gesetzt (1, Lohn 0) — in der Antwort
    `nicht_exakt` genannt.
  - `netz_steuerung_versionen()`: die letzten 50 Versionen (von: „ich“ oder die Rolle, nie ein Name).
- **Kein Umweg (003200)**: bei AN verweigern `netz_motor_einstellungen_setzen` und `netz_motor_stufe_setzen` jeden direkten
  Aufruf (55000); nur `netz_steuerung_anwenden` / `netz_steuerung_zurueck` setzen für ihre eigene Transaktion die lokale
  Einstellung `josan.netz_steuerung` = 'an' (set_config, transaktionslokal; `pg_catalog` ist über die API nicht erreichbar).
  AUS: genau das Verhalten von netz-motor-2. Eine Änderung von **vor** dem Einschalten wird beim ersten Schritt als
  „Ausgangslage“ festgehalten.

## Einschalten (M3)
```sql
update public.app_config set value = value || '{"netz:steuerung_1201": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:steuerung_1201": "an"}'::jsonb where key = 'read_from';
```
Voraussetzung: `netz:motor_1201` an.

## Rücksprung
`value - 'netz:steuerung_1201'` (und `- 'zwilling:steuerung_1201'` für den Bildschirm): sofort AUS. Inverse (nie
automatisch): 003200 zuerst (verweigert 55000, solange der Schlüssel an ist; gibt die Körper von 001300 Byte für Byte
zurück), dann 003100 (verweigert 55000, solange der Schlüssel an ist oder Versionen/Simulationen da sind; Tabellen bleiben).

## Bänke
`src/lib/zwilling/__tests__/netz-steuerung-1201-pglite.test.js`, `src/modules/tagesbericht/__tests__/netz-steuerung.test.jsx`,
`netz-steuerung-aus.test.jsx` (UTC und Berlin).

## Nachbesserung 4 (Los „netz-steuerung-4“, 01.12, M9)

Migration `20261201003400_netz_steuerung_4.sql` (003100 / 003200 bleiben unverändert), Inverse in `supabase/rollback/`.
Kein neuer Schlüssel; **`netz:zwilling_verlauf_1201` ist jetzt Pflicht** für Melden, Übernehmen und ein Zurücksetzen, das
anhebt (sonst 55000).
- **(2) Simulation am Server — gewählter Weg: Fingerabdruck des Eingangszustands** (schwächer als eine Neuberechnung):
  `netz_steuerung_simulation_melden` verlangt `p_ergebnis.verlauf_stand` (+ `verlauf_tage`), den `stand` aus
  `netz_zwilling_verlauf`, und rechnet ihn am Server neu (anders: PT409); `netz_steuerung_anwenden` rechnet ihn **noch
  einmal** neu (anders: PT409 „Stand des Netzes … geändert“), dazu wie bisher: gleiche Person, gleiche Änderung, gleiche
  Version und Stufen, 30 Minuten, einmal. Bewiesen ist: simuliert wurde auf dem exakten Stand des Servers, und der hat sich
  bis zum Übernehmen nicht bewegt. **Nicht** bewiesen: dass die gemeldeten Zahlen die des Zwillings sind (der Server spielt
  nicht nach; der Simulator ist JavaScript, ~700 Zeilen, Lauf für Lauf — ein plpgsql-Doppel wäre schwer und liefe
  auseinander). Entscheidung bei M3.
- **(3) Zurücksetzen**: `netz_steuerung_zurueck(version, grund)` → `netz_steuerung_zurueck(version, grund, simulation)` (neu).
  Ein **Abstieg** (keine Stufe über ihrem jetzigen Wert, Einstellungen nicht weniger sicher: `netz_steuerung_hoeher`) bleibt
  ein Klick. Alles, was **anhebt** (Stufe höher, testmodus aus, stufe_max/Plafonds/stufen_standard höher,
  einspruch_stunden/paliers niedriger, andere Werte geändert), verlangt eine Simulation der Zielversion (Hash über deren
  `werte`/`stufen`, gleiche Regel wie Übernehmen), sonst 55000 „Zurücksetzen hebt …“. Eine Zeile, die NACH der Zielversion
  entstand, wird nie angehoben (`least(jetzt, sicher)`; vorher: auf 1 gesetzt, auch von 0). Bildschirm: nach der Ablehnung
  erscheint « Zurücksetzen simulieren », danach « Zurücksetzen » mit der Simulation.
- **(6) Garde mit Einmal-Freigabe statt `set_config`**: Tabelle `netz_steuerung_freigaben` (RLS ohne Policy, nichts für
  public/anon/authenticated/service_role). Übernehmen/Zurücksetzen legen je Setter-Aufruf eine Freigabe in IHRER Transaktion
  an (`netz_steuerung_freigabe_geben`), der Setter verbraucht sie (`netz_steuerung_freigabe_nehmen`, `verbraucht_am`, nie
  gelöscht). `set_config('josan.netz_steuerung', …)` in rohem SQL öffnet nichts mehr. Die beiden Setter sind aus ihrem
  Körper von 003200 neu gesetzt, nur die Garde-Zeile ist anders; weiterhin 28 Funktionen `netz_motor_%`.
  **service_role bleibt Admin**: der Dienstschlüssel schreibt die Motortabellen direkt (Tabellenrechte), außerhalb jeder
  RPC — die Garde gilt den Konten der App (authenticated), nie dem Dienstschlüssel.
- **(4) Inverse**: das Inverse von 003100 verweigert jetzt (geprüft in `pg_proc`), solange ein Setter `netz_steuerung_an()`
  aufruft (Garde von 003200/003400) oder 003400 steht; das Inverse von 003200 verweigert, solange 003400 steht.
  Reihenfolge des Rücksprungs: Inverse 003400 → 003300 → 003200 → 003100 → 003000.
- Inverse 003400 (nie automatisch): verweigert 55000 unter dem Schlüssel oder bei unverbrauchter Freigabe; gibt die Körper
  von 003100/003200 Byte für Byte zurück; Tabelle `netz_steuerung_freigaben` und Spalten `verlauf_stand`/`verlauf_tage`
  bleiben.
- Bänke: `netz-steuerung-4-1201-pglite.test.js` (2)(3)(4)(6), `netz-steuerung-1201-pglite.test.js`, `netz-steuerung.test.jsx`.

## Nachbesserung 5 (Los „netz-steuerung-5“, 01.12, M9) — conditions de M3 pour la voie par empreinte

M3 a accepté la voie par empreinte (le serveur vérifie le md5 de l'état d'entrée ; les nombres viennent du jumeau JS du
navigateur) à quatre conditions. Migration `20261201003700_netz_steuerung_5.sql` (003100 / 003400 inchangées), inverse
dans `supabase/rollback/`. Aucune clé neuve.
- **(a) Journalisés ENSEMBLE, tels que reçus, dans la ligne de version** : déjà gardés avant — dans la simulation : le
  résultat annoncé complet (`ergebnis`), l'empreinte vérifiée (`verlauf_stand`, `verlauf_tage`), le md5 du réglage ;
  dans la version : `simulation_id` et `ergebnis` (où l'écran met aussi l'empreinte), `werte`/`stufen` = l'état EFFECTIF
  après coup. Manquait : le réglage simulé tel qu'envoyé (seul son md5) et l'empreinte vérifiée dans la version elle-même.
  Ajouté (`add column if not exists`, rien effacé) : `netz_steuerung_simulationen.simuliert_werte/simuliert_stufen`
  (écrits par `netz_steuerung_simulation_melden`) ; `netz_steuerung_versionen.verlauf_stand/verlauf_tage/simuliert_werte/
  simuliert_stufen`, copiés de la simulation CONSOMMÉE par `netz_steuerung_anwenden` et par un `netz_steuerung_zurueck`
  simulé (une descente sans simulation : null). `netz_steuerung_versionen()` les rend, avec `zahlen_von: "zwilling_browser"` ;
  aucun uuid de personne de plus (« ich » / rôle comme avant). Mêmes signatures, mêmes droits ; 17 fonctions `netz_steuerung_%`.
- **(b)** **Les nombres de la simulation sont calculés par le jumeau dans le navigateur, pas par le serveur** : le serveur vérifie seulement l'empreinte de l'état d'entrée (`verlauf_stand`) ; il ne recalcule pas les nombres annoncés. L'écran le dit sous la clé client `zwilling:steuerung_1201` : « Berechnet vom Zwilling im Browser, nicht vom Server ».
- **(c) Banc obligatoire** : `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` est OBLIGATOIRE
  (UTC et Europe/Berlin) pour tout lot qui touche `netz_motor_ticken` (migration) ou `src/lib/zwilling/reglerSimulation.js`
  (le jumeau) ; **un rouge bloque la pose**.
- **(d) Clés AUS** : `netz:steuerung_1201`, `netz:zwilling_verlauf_1201` et les clés client (`zwilling:steuerung_1201`)
  restent AUS ; le réglage **`testmodus=false` est interdit** jusqu'à une décision écrite de la propriétaire.
- **Inverse 003700** (jamais joué d'office) : refuse 55000 sous `netz:steuerung_1201` ; rend les corps de 003400
  (melden, anwenden, zurueck(int, text, uuid)) et de 003100 (`netz_steuerung_versionen()`) à l'octet ; colonnes et données
  restent. L'inverse de 003400 refuse désormais tant que 003700 est posée. Ordre : 003700 → 003400 → 003300 → 003200 → 003100.
- Bancs : `netz-steuerung-5-1201-pglite.test.js` (a), `netz-steuerung.test.jsx` / `netz-steuerung-aus.test.jsx` (b),
  voisins `netz-steuerung-4-1201-pglite.test.js`, `netz-steuerung-1201-pglite.test.js`.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9) — réserves de la relecture M3

Migrations `20261201003900_netz_steuerung_6.sql` (Steuerung / verlauf) et `20261201004000_netz_motor_lauf_6.sql` (moteur,
voir `netz-motor-1201.md`), inverses dans `supabase/rollback/`. **Clé neuve** : `netz:echtbetrieb_freigabe` (AUS ; fiche
`netz-echtbetrieb-freigabe-1201.md`). Les autres clés ne bougent pas et restent AUS.
- **(1) Les valeurs du réglage sans uuid en clair — les deux verrous.** À l'écriture, `netz_motor_einstellungen_setzen`
  refuse (22023 « keine Kennung (uuid) in den Einstellungen ») toute valeur dont le texte porte une forme d'uuid (8-4-4-4-12
  ou 32 hex) : `schutz_extra`, `schritt_ende` (clé et `quelle`), `leitung_funktion`, toute chaîne — un réglage se fait par
  Ablauf, étape, type de signal, jamais par personne ni par ligne. À la lecture, `netz_zwilling_verlauf_roh` rend
  `einstellungen.werte` par `netz_zwilling_pseudo_werte` (neuve) : chaque chaîne et chaque clé d'objet passe par
  `netz_zwilling_pseudo(…, sel)` — le MÊME sel que quelle / signal / anlass de la même réponse, donc un `schutz_extra`
  écrit avant ce lot reste égal au jeton du signal (le jumeau juge « extra » à l'identique). Sel null = valeurs inchangées :
  l'empreinte `stand` = md5(roh(tage, null)) **garde exactement sa définition** (003400 (2) inchangé, jumeau inchangé).
  Raison des deux : le refus protège ce qui sera écrit ; la pseudonymisation ce qui l'a été avant, et une écriture directe
  de la clé de service (qui reste admin). `netz_steuerung_versionen()` rend toujours les valeurs telles qu'écrites (lecture
  de la Leitung, hors verlauf) : depuis 003900 elles ne peuvent plus porter d'uuid.
- **(2) Condition 2(d) tenue au serveur.** `netz_motor_einstellungen_setzen` refuse `{ "testmodus": false }` (55000
  « Echtbetrieb nicht freigegeben … ») tant que `netz:echtbetrieb_freigabe` n'est pas « an » — donc aussi
  `netz_steuerung_anwenden` et `netz_steuerung_zurueck` (qui l'appellent). `testmodus: true` reste libre (descente).
- **(4) L'empreinte bouge à chaque passage du moteur.** `stand` est le md5 de TOUT l'état d'entrée (journal des gestes,
  étapes, propositions, réglages, niveaux, dossiers, jour). Sous testmodus, chaque passage de `netz_motor_ticken` (toutes
  les 15 minutes) qui écrit un geste simulé, ferme une étape à blanc ou en observe une nouvelle change ce journal, donc
  l'empreinte ; le changement de jour aussi. Une simulation annoncée avant un passage et appliquée après est refusée :
  **PT409 « Stand des Netzes … geändert »** (à l'annonce comme à l'application). C'est voulu (la simulation porte sur
  l'état exact) ; conduite : simuler et appliquer dans la même fenêtre de 15 minutes, et sur PT409 recharger, re-simuler.
- **Inverse 003900** (jamais joué d'office) : refuse 55000 tant qu'une clé `netz:*` est « an » ; rend `netz_zwilling_verlauf_roh`
  (003300) et `netz_motor_einstellungen_setzen` (003400) à l'octet, `netz_zwilling_pseudo_werte` tombe. Les inverses de
  003400 et 003300 refusent désormais tant que 003900 est posée. **Ordre complet du retour** : 004000 → 003900 → 003700 →
  003600 → 003500 → 003400 → 003300 → 003200 → 003100 → 003000 (avant 003500 / 003600 : moteur et testmodus éteints, voir
  `netz-motor-1201.md`, « Nachbesserung 6 »).
- Bancs : `src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (rouge sans 003900 / 004000 et sans le jumeau de
  ce lot, vert avec) ; voisins `netz-steuerung-4/5-1201-pglite`, `netz-steuerung-1201-pglite`, `netz-zwilling-gleichlauf-1201-pglite`.
