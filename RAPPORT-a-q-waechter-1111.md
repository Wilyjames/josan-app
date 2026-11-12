# A.q-waechter — dette s1-waechter (00 h–01 h Berlin) + bancs datés · rapport (11.11.2026)

Branche `a/q-waechter-1111` (depuis `claude/coord-trains-27-28-pamhni` @2a8b95bc09). Pas de PR. Aucune migration de ma main. Rien de posé, rien de déployé. `App.jsx`, `styles.js`, `roles.js`, `src/lib` : non touchés.

## WAGON 1 — s1-waechter entre 00 h et 01 h Berlin

### Verdict : (b) faute dans le CODE (SQL), pas dans le banc

- `dokumente_ablauf_pruefen()` (dernière définition : `supabase/migrations/20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql:60`, `v_tage := r.ablauf_am - current_date;`) compte au jour de la SESSION (UTC, cron et PostgREST). Le reste du tick (`waechter_uhr_ticken`, `dok_ablauf_ma_glocken`) compte au jour de Berlin. De 00:00 à 01:00 à Berlin l'hiver (00:00–02:00 l'été), le J-7 / J-30 du bureau tombe un jour trop tard.
- Le banc s1 a raison de poser ses pièces à « jour de Berlin + 7 » : c'est la règle de la maison (décision n°32 : « CORRIGER par migration neuve (jour de Berlin), lot H »). Je ne l'assouplis pas.
- La correction EXISTE : migration `20261111301000_sante_prod_ablauf_berliner_tag.sql` sur `a/lot-h-banc-rapide-1111` (M1.lot-h, non posée). Je ne la refais pas et je ne touche pas `s1-waechter-uhr-ticken-t23-pglite.test.js` (le lot H le touche : cas (f), heure tenue).

### Preuve (horloge du processus déplacée, session PGlite en UTC)

Outil : `src/__tests__/sante-prod/horloge/` (voir plus bas). `s1 s2 s3` = `src/__tests__/sante-prod` (3 fichiers).

| instant (UTC) | à Berlin | candidate train 30 @2a8b95bc09 | lot H @e6b35ddcb (avec 301000) |
|---|---|---|---|
| heure réelle (11.11, 04:45 Berlin) | — | code 0 · 23/23 | code 0 · 26/26 |
| 2026-11-20T12:00Z | midi | code 0 · 23/23 | — |
| 2026-11-20T23:30Z | 00:30 hiver | **code 1 · 3 rouges** (b) (d) (d') | code 0 · 26/26 |
| 2027-06-14T22:30Z | 00:30 été | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2027-06-14T23:30Z | 01:30 été | — | code 0 · 26/26 |
| 2027-03-27T23:30Z | 00:30, nuit du passage à l'heure d'été | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2027-03-28T00:30Z / 01:30Z | 01:30 CET / 03:30 CEST | — | code 0 / 0 · 26/26 |
| 2027-03-28T22:30Z | 00:30, lendemain | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2026-10-24T22:30Z | 00:30, nuit du retour à l'heure d'hiver | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2026-10-25T00:30Z / 01:30Z | 02:30 CEST / 02:30 CET | code 0 · 8/8 (s1 seul) / — | code 0 / 0 · 26/26 |
| 2026-10-25T23:30Z | 00:30, lendemain | — | code 0 · 26/26 |
| 2026-12-31T23:30Z | 01.01.2027 00:30 | — | code 0 · 26/26 |

Les changements d'heure n'ajoutent AUCUN rouge propre : la faute est la même heure (deux l'été), tous les jours.
Les trois rouges, mot pour mot : « (b) un document qui expire dans 7 jours… », « (d) ne double aucune cloche « Dokument läuft ab »… », « (d') ordre inverse… ».

### Ce qui reste, trouvé en rejouant

1. **F-S4 (SQL, hors 301000) — 13 fonctions du schéma public lisent encore `current_date`** après toutes les migrations du dépôt : `app_state_ma_nahe_sicht(text)`, `app_state_ma_nahe_wochen(text)`, `d5_schreib_zeile_gleich(text,text,text,text)`, `dokument_status_wert(date,integer[])`, `dokument_typ_gedeckt(uuid,uuid)`, `dokumente_ablauf_pruefen()` (→ 301000), `kosten_zuordnung_verbuchung()`, `kvs_verwaltung(text,text,bigint,text)`, `kvs_verwaltung_paritaet()`, `push_erreichbarkeit()`, `rechnung_zuordnung_erloes()`, `team_schulung_zuweisen(text,uuid,text,date,text)`, `uebernahme_verwaltung()`. Prouvé pour `dokument_status_wert` : à 00:30 Berlin, une pièce échue la veille rend `laeuft_ab` au lieu de `abgelaufen` (4 instants, dont les deux nuits de changement d'heure). Banc `.rouge` : `src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.rouge.mjs` (5 rouges voulus ; hors suite ; à renommer `.test.js` quand la migration existe). → RENDU « FAUTE s4-jour-de-berlin » à A (migration NEUVE à numéroter, plage 20261111400000–409999) ; je n'écris pas de SQL.
2. **F-S5 (banc s1, fichier du lot H) — bombe au 01.07.2027** : `20260717000003_event_log.sql:237` pose les partitions de `event_log` jusqu'à juin 2027 en dur. Un banc qui bâtit le schéma après le 30.06.2027 écrit ses lignes d'audit dans `event_log_default` ; `event_log_partitionen_vorbereiten(3)` jette alors « updated partition constraint for default partition "event_log_default" would be violated by some row » → `waechter_uhr_ticken()` rend `teilweise` → s1 : 7 rouges sur 8 (vu à 2027-10-20T12:00Z, 2027-10-30T22:30Z, 2028-02-29 ; vert à 2027-06-15). En prod le cron mensuel `event-log-partitionen` prépare 3 mois d'avance : à VÉRIFIER par A (lecture prod en comptage : le job existe-t-il et les partitions 2027 avancent-elles ?). → RENDU « FAUTE s1 bombe 07.2027 » à M1.lot-h (son fichier).
3. La faute P021-O1 reçue de M1.r15a (`scripts/r33/boot-bank/welt.mjs:99`) est DÉJÀ corrigée par le lot H (LOT H 2, 441107267, P013-F6) : rien à refaire, ack.

## L'OUTIL — l'horloge déplacée des bancs

- `src/__tests__/sante-prod/horloge/setup-horloge.mjs` : setup vitest ; avec `BANC_HORLOGE=<ISO>`, `Date` est décalé (il avance, il n'est pas gelé ; PGlite suit). Sans la variable : rien.
- `src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs` : la config de la maison + ce setup en premier. `vite.config.js` n'est PAS touché (le lot H le touche) : la suite normale ne change pas.
- `src/__tests__/sante-prod/horloge/horloge-deplacee.test.js` : sentinelle (4 tests).
- Rejeu : `BANC_HORLOGE=2026-11-20T23:30:00Z npx vitest run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs <fichiers>`.

## WAGON 2… — BANCS DATÉS (en cours)

Méthode : la suite ENTIÈRE (`src/__tests__ src/lib src/components src/modules`, 6 tranches, `--maxWorkers=4`) rejouée à l'horloge déplacée, TZ du conteneur (Europe/Berlin), à 5 instants : 2026-11-11T23:30Z (00:30 Berlin, hiver), 2026-12-31T23:30Z (31.12 UTC / 01.01 Berlin), 2026-11-15T12:00Z (dimanche), 2028-02-29T12:00Z, 2027-06-14T22:30Z (00:30 Berlin, été). Chaque rouge est rejoué SEUL au même instant puis SEUL à l'heure réelle : rouge déplacé + vert réel = banc daté. Résultats : à venir ici, par propriétaire.

## BANCS (codes nus)

| quoi | code | compte |
|---|---|---|
| `src/__tests__/sante-prod` (s1 s2 s3) à l'heure réelle, avant | 0 | 23 verts |
| s1 s2 s3 à 23:30Z hiver / 22:30Z été / 2 nuits de changement d'heure, candidate | 1 | 3 rouges (s1 (b) (d) (d')) — faute de code, corrigée par 301000 (lot H) |
| s1 s2 s3 sur lot H @e6b35ddcb, 15 instants | 0 ×13, 1 ×2 | 26 verts ; les 2 codes 1 = 2028-02-28/29 : F-S5 (bombe partitions) |
| `src/__tests__/sante-prod/horloge` (sentinelle), réel et à 2028-02-29T12:00Z | 0, 0 | 4 verts |
| `s4-jour-de-berlin-sql-pglite.rouge.mjs` (BANC_ROUGES=1), avant F-S4 | 1 | 5 rouges VOULUS |
| `s4-jour-de-berlin-sql-pglite.test.js` (renommé) SANS 400100 | 1 | 11 rouges |
| `s4-jour-de-berlin-sql-pglite.test.js` AVEC 400100 (AUS ×4 instants, EIN ×4, midi, current_date, droits) | 0 | 11 verts |
| `src/__tests__/sante-prod` après merge train 30 + 400100, heure réelle | 0 | 38 verts |
| idem à 2026-11-20T23:30Z (horloge déplacée) | 1 | 3 rouges = s1 (b)(d)(d'), attendus jusqu'à 301000 (lot H) |
| eslint sur mes fichiers | 0 | |

## MIGRATIONS

- `20261111400100_a_q_waechter_berliner_tag.sql` (numéro reçu de A, registre/jetons.md 11.11 04:05Z) — F-S4, NON posée (A pose). Nouvelle `public.server_heute()` + 12 fonctions en create or replace (corps = définitions en vigueur après 20261111400000, `current_date` → `public.server_heute()`), derrière l'interrupteur `app_config.read_from["berliner_tag"]` (AUS = absent = `current_date`, comportement d'aujourd'hui). Fiche : `docs/schalter/berliner-tag.md`.
- Tranché sans le propriétaire (Wortlaut / décision n°32 « le jour compté est celui de Berlin ») : `dokumente_ablauf_pruefen()` n'est PAS reprise (13e fonction) : elle appartient à `20261111301000` du lot H ; la reprendre en 400100 écraserait sa correction (numéro plus haut). Seule migration du lot H qui touche ces 13 fonctions : celle-là (vérifié sur `origin/a/lot-h-banc-rapide-1111`).

## WAGON 2 — état au 11.11 08:35Z (WIP, relève)

- Outils du rejeu, dans `src/__tests__/sante-prod/horloge/outils/` (poser `SCRATCH=<scratchpad>` avant) : `plein.sh <étiquette> <instant>` (suite entière en 6 tranches à l'horloge déplacée, reprend où il s'est arrêté : saute une tranche dont le json existe), `file.sh` (les 5 instants à la suite), `rejeu.sh <étiquette> <instant|reel> <TZ> <fichiers>` (un rejeu, code nu + rouges), `rouges.mjs <dossier>` (fichiers rouges d'un instant).
- Instant 1/5 (2026-11-11T23:30Z, TZ Europe/Berlin) : tranche 1/6 FAITE — code 1, 989 s, 9 302 tests, 9 297 verts, 4 rouges, 1 fichier : `src/__tests__/w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js`, rouge AUSSI seul à l'heure réelle (4 rouges) et déjà connu sur la base (A.l-f47 → A.chef-lib, bus 20261111T040843Z) : PAS un banc daté. Donc tranche 1 : 0 banc daté à 00:30 Berlin.
- Tranches 2–6 de l'instant 1 et instants 2–5 : NON FAITS (la machine a redémarré pendant la tranche 2 ; relancé puis arrêté sur ordre de relève). Les json partiels étaient dans le scratchpad de la session, pas dans le dépôt : à rejouer.
- Inventaire par lecture (indice seulement, la preuve est le rejeu) : fichiers de banc sans horloge tenue qui lisent `toISOString().slice(0,10)` / `getDay()` / `aktuelleKW` / `heuteIso` : modules/lohn 31, fuhrpark 15, unterkunft 7, fahrgemeinschaft 6, verwaltung 5, ln 4, einsatzsteuerung 4, maHeute 3, maDesign2 3, kraftstoff 3, chat 3, bestaetigung 3, __tests__/bugs947/l01 3, puis 1–2 par module. 593 fichiers de banc lisent l'horloge (new Date()/Date.now()/now()/current_date) sans la tenir.
- À savoir pour l'instant « 29.02.2028 » : tout banc qui bâtit le schéma t23 après le 30.06.2027 et joue `waechter_uhr_ticken` / les partitions de `event_log` rougit par F-S5 (pas par le 29.02) : le trier à part.
- Lot H (non fondu) a déjà tenu l'horloge de `einsatzsteuerung/hotfix-0611-rpc-woche` et `-rpc-relecture` : ne pas les recorriger.

## WAGON 2 — instant 1 (2026-11-11T23:30Z, 00:30 Berlin, TZ Europe/Berlin) : FAIT

- Suite entière, 6 tranches (arbre : train 30 puis 31 fondu en cours de route) : codes 0,1,1,1,1,1 · 59 719 tests · 59 690 verts · 15 rouges · 9 fichiers.
- Rejoués SEULS à l'instant : code 1, 11 rouges, 6 fichiers ; SEULS à l'heure réelle : code 1, 6 rouges, 4 fichiers.
- Verdict par fichier :
  - `sante-prod/s1-waechter-uhr-ticken-t23-pglite` : DATÉ, connu (dokumente_ablauf_pruefen, 301000 du lot H).
  - `lauf4/leser-anker-dossier` : rouge à l'instant, vert réel, MAIS faux rouge de l'OUTIL : le banc lance l'outil en processus enfant (`spawnSync`), qui tourne à l'heure réelle ; il compare son `erzeugtAm` au `Date.now()` déplacé. Pas une faute du banc ni du code. Limite de l'horloge déplacée notée (tout banc à processus enfant).
  - `audit-knopf-ohne-grund`, `audit-schirm-rendu`, `w2-datenschicht`, `bugs947/l15/josan-v2-001…` : rouges aussi à l'heure réelle sur l'arbre du train 31 → pas datés ; VERTS sur le train 31d (eadc4e6a1, express 31d) et sur ma branche après merge (code 0, 387 avec sante-prod + m02).
  - `koordination/mod-koordination-1111-10-anhang-glocke-ohne-qm`, `bugs947/l14/JOSAN-V2-F10`, `smart/smart-j-erfahrung-lage-band` : rouges dans la suite pleine seulement, verts seuls à l'instant ET réels → charge / arbre changé pendant la tranche, pas datés.
- Bilan instant 1 : 0 banc daté nouveau.

## WAGON 2 — instant 2 (2026-12-31T23:30Z), tranches 1–3/6

Preuve (codes nus, TZ Europe/Berlin, horloge déplacée, fichiers rejoués SEULS) : à l'instant code 1 (32 rouges, 15 fichiers) ; à l'heure réelle code 0 (240 tests, 0 rouge) ; à 2027-01-15T12:00Z code 1 (21 rouges, 8 fichiers) ; à 2026-11-30T23:30Z (01.12 00:30 Berlin) code 1 (12 rouges, 8 fichiers).
Rejeu : SCRATCH=<scratch> bash src/__tests__/sante-prod/horloge/outils/rejeu.sh <étiquette> <instant ISO|reel> Europe/Berlin <fichiers>

FAMILLE 1 — BOMBE AU 01.01.2027 (rouges TOUT janvier, donc la suite du train rougira dans 7 semaines) : dates 2026 en dur ou « année courante » lue à l'horloge.
 - src/modules/abwesenheit/__tests__/r32-abwesenheit-eine-wirkung.test.js (9 rouges) : urlaub 2026-11-02..04 en dur, le compte lu est celui de l'année courante (2027) → genommen 0 au lieu de 3.
 - src/modules/abwesenheit/__tests__/agenten-szenario-s36-die-tuer-liest-vor-dem-schreiben.test.js (2) : même forme (décompte 0 au lieu de 5).
 - src/modules/verwaltung/__tests__/agenten-r04-konto-spur-und-uebertrag.test.js (4) : « le droit 2026 ne porte que ses quatre jours de décembre » : 6 au lieu de 4.
 - src/modules/verwaltung/__tests__/agenten-nachspiel-sain-r04-uebertrag-und-freigaben.test.js (1) : année du compte 2027 attendue 2026.
 - src/__tests__/rappels-push/push-abdeckung-pglite.test.js (1), src/__tests__/s2/s2-aufbewahrung-pglite.test.js (1 : « keine Partition älter als 6 Monate »), src/modules/koordination/__tests__/p016-f4-radar-karte-person.test.jsx (2 : la carte « Nachweis läuft … ab » ne porte plus la personne), src/__tests__/audit-g3b/aud-d08-416-versionen-zeit-pglite.test.js (1, aussi la 1re heure du mois) : non lus en détail, même verdict au rejeu.
 Correction proposée : TENIR l'horloge du banc dans l'année de ses données (vi.useFakeTimers({ now: new Date("2026-11-20T11:00:00Z"), toFake: ["Date"] }) — PGlite suit) ou dériver les dates de l'horloge. Ne pas toucher le code (paie : l'année du compte = année courante, c'est la règle).

FAMILLE 2 — PREMIÈRE HEURE DU MOIS (00:00–01:00 Berlin, 02:00 l'été, CHAQUE mois) : le banc prend le mois UTC, le code le mois de Berlin (le code a raison, règle n°32).
 - src/modules/kraftstoff/__tests__/agenten-bau7-rueckwege-kraftstoff.test.js:42, agenten-bauB-monatsschloss-und-tankbeleg-papierkorb.test.js:39, agenten-szenario-s52-abzug-im-geschlossenen-monat.test.js:33 : `const MONAT = new Date().toISOString().slice(0, 7)`.
 - src/modules/fuhrpark/__tests__/agenten-bauB-das-protokoll-widerruft-sich.test.js:140 : idem (« Monat 2026-12 » attendu, le code dit 2027-01).
 - src/__tests__/bugs947/l07/S151-S153-kraftstoff.test.js:188 : compare le mois UTC de `createdAt` (instant ISO) au mois de Berlin.
 - src/modules/verwaltung/__tests__/agenten-bau7-die-vier-rueckwege-der-verwaltung.test.js:160, agenten-szenario-s39-medizinisch-loeschbar.test.js:192 : refus « mois clos » attendu, résolu : même famille au rejeu (non lus en détail).
 Correction proposée : le mois du banc = berlinTag(new Date()).slice(0, 7) (comme S151 ligne 189), ou horloge tenue à midi.
POINT D'ARRÊT : instant 2 tranches 4–6 et instants 3–5 en cours (rejeu en arrière-plan).

→ RENDU « FAUTE bancs datés » à A.chef-lib (15 fichiers, 2 familles).

## LOT « 15 bancs datés » (cédés par M1 et A, ordre de A.chef-lib 14:58Z) : FAIT

- Branche a/q-waechter-1111, tête 709db930b7. Sur origin/coord/train-ecrans-5 : devant 7, derrière 0 ; merge-tree --write-tree propre.
- Commits : 243fa57e76 (famille 2), 0fef63dbd0 (famille 1). Seuls des fichiers de banc ; aucun code, aucune migration, aucune borne montée, aucune assertion retirée.
- Famille 2 (1re heure du mois ; le mois du banc pris en UTC) → mois par berlinTag (src/lib/dates.js) : kraftstoff agenten-bau7-rueckwege, agenten-bauB-monatsschloss…, agenten-szenario-s52 (MONAT) ; fuhrpark agenten-bauB-das-protokoll… (monat) ; bugs947/l07/S151-S153 (mois de createdAt) ; verwaltung agenten-bau7-die-vier-rueckwege, agenten-szenario-s39 (mois de deletedAt).
- Famille 1 (données datées 2026, bombe au 01.01.2027) → horloge TENUE au 2026-11-11T11:00Z (vi.useFakeTimers, toFake ["Date"], restaurée en afterAll ; PGlite suit) : abwesenheit r32 + agenten-szenario-s36 ; verwaltung agenten-r04-konto-spur + agenten-nachspiel-sain-r04 ; rappels-push/push-abdeckung-pglite ; s2/s2-aufbewahrung-pglite ; audit-g3b/aud-d08-416 ; koordination p016-f4 (tenue dès le chargement : le monde démo se calcule à la collecte).
- Codes nus, 15 fichiers rejoués ensemble (TZ Europe/Berlin, horloge déplacée), AVANT (9e4a9b0db9) → APRÈS :
  31.12.2026 23:30 Berlin (22:30Z) : 1 (5 rouges, 4 fichiers : aud-d08, push-abdeckung, s2-aufbewahrung, p016-f4) → 0 (219/219)
  01.01.2027 00:30 Berlin (31.12 23:30Z) : 1 (32 rouges, 15 fichiers) → 0 (219/219)
  01.12.2026 00:30 Berlin (30.11 23:30Z) : 1 (12 rouges, 8 fichiers) → 0 (219/219)
  heure réelle : 0 (219) → 0 (219)
  (en plus : famille 1 à 2027-01-15T12:00Z avant 1 (21 rouges) → après 0 ; après merge du dernier train : réel 0, 01.01 00:30 0.)
- Réserve de M1 respectée : seules les lignes de ma liste touchées dans kraftstoff ; aucun conflit au merge.
- eslint des 15 fichiers : 0. Build : non concerné (bancs seuls).
- POINT D'ARRÊT : lot des 15 fini. Le rejeu daté continue (instant 2 tranche 6, puis instants 3–5).


## WAGON 2 — instant 2, tranches 4–6 (2e lot de bancs datés)

Preuve : fichiers rejoués SEULS (TZ Europe/Berlin, horloge déplacée), rouges à l'instant et verts à l'heure réelle ; date de la bombe trouvée par des rejeux supplémentaires.

URGENT — rouges BIENTÔT, sur toute la journée :
 - src/modules/maTeamB1/__tests__/team-senden-p0.test.js : DÉJÀ rouge au 25.11.2026 11:00Z (① « Baustelle : le message arrive dans le fil de la ligne » : false). Bombe dans ≤ 14 jours.
 - Rouges dès le 01.12.2026 (midi compris) : lauf4/t10-gs-notifications-die-vierzehn-glocken (« une cloche au collègue nommé » : []), dokumentation/statistik-w2-buch-liest-was-das-magazin-schreibt (④), fuhrpark/agenten-szenario-s11-die-tuer-die-nichts-sagte (« TÜV abgelaufen »), maDesign2/mq2-nurlesen-schreiben (② « BS-014 · Nordring » absent), w2/m02-manifest-rekonstruktion-pglite (écart "policy:event_log_2027_07.event_log_select" : le banc bâtit les partitions de event_log selon la date du jour → famille F-S5, M1.lot-h ; à nommer dans manifest-abweichungen ou à rendre indépendant de la date).

Rouges dès le 01.01.2027 (mi-janvier compris) : lib/n321-der-name-als-schluessel (puce GEBUCHT 2026-08-25…), fix-lib-3-1111/tl-radar-sperre, koordination/p016-f2-tl-radar-ablauf (« aucune échéance » : monde de banc daté), anschlaege/agenten-szenario-s62 (bouton « verstanden »), bestaetigung/agenten-axe-r09-… (« retour plus récent »).

1re heure du mois seulement (mois UTC contre mois de Berlin) : fuhrpark/agenten-axe-r12-a3-a10 (« Bis muss nach Von liegen »), fuhrpark/agenten-r12-periode-spur, kraftstoff/agenten-bau-anfrage-revision (mois clos), kraftstoff/inhaber-2710-1-mit-lohn-aufgerechnet, kraftstoff/n248-… (« 2027-01 » contre « 2026-12 »), material/agenten-bauB-das-geld-korrigiert-sich (« Monat 2026-12 »).

Pas daté : lauf4/leser-anker-dossier (limite de l'outil : processus enfant à l'heure réelle).

AUTRE CONSTAT (pas daté, pas de moi) : 27 bancs sont ROUGES À L'HEURE RÉELLE sur la tête du train c074bf6fbd, avec la config normale, dans un worktree propre : ext-domaenen/f2-dateien, f2-lohn-16, f2-statistik-qm-16, ext-f1/f1-monatsabschluss-16, ext-f2/f2-unterkunft-16, rechte/zurueck-auf-27-10 (×3), lauf4/heritage, kontrollen, befunde-03, gs0-d2, lot-c/eigen-lesen-schnell, lot-f-lesen-1111/eigen-viele-eintraege, m2-s-chantier/ln-appelants, ln-rpc-garde-idempotenz, pd-spiegel-policy-perf, m2-s-index/s-index-04, parcours-088/doku-ohne-netz, r3638/pult-antwort-empfaenger, serveur-rapide-1011/glocke-meldungen-paritaet, k4/quelle-fehlt-recht, audit-knopf-ohne-grund, lib/verwaltung-persistenz-…, lib/wortlaut-477-notifikationen, maHeute/rev-1111-fg-doppeltipp, verwaltung/sim5-t6u-cascade-16. Réserve : le worktree n'avait pas de dist/ refait (la session signale 3 faux rouges sans dist/) ; à confirmer par la porte du train.
POINT D'ARRÊT : instant 3 (dimanche) rejoué, à juger ; instants 4–5 restent.

→ RENDU « FAUTE » à A.chef-lib.

## WAGON 2 — instant 3 (2026-11-15T12:00Z, dimanche) : FAIT

- Suite entière : 62 490 tests, 93 rouges, 61 fichiers. 30 déjà jugés aux instants 1–2 ; les 31 autres rejoués seuls : à l'instant code 1 (38 rouges, 30 fichiers) = à l'heure réelle code 1 (mêmes 38 rouges, 30 fichiers). 0 banc daté.
- Les 30 rouges À L'HEURE RÉELLE (même constat que les 27 de l'instant 2, remonté à A.chef-train, pas à moi) : ce sont de vrais écarts de code ou d'état, pas un dist/ périmé (policies `ALL` en trop dans k3-wiedervorlage, e-domaenen-16, f2-legacy ; collision n340 ; plan de spiegel-lesen-einmal-perf ; select natif dans UnterkunftBuchhaltung pour wortlaut-459 ; etc.) : m2-s-chantier/spiegel-lesen-einmal-perf-pglite.test.js agenten-datumfeld.test.jsx k3-wiedervorlage-geteilt-pglite.test.js n340-zwei-fragen-eine-nummer.test.js wortlaut-459-keine-nativen-listen.test.js n339-die-tote-sitzung-log-weiter.test.js anrufen/anrufen-glocke-server-pglite.test.js ext-domaenen/e-domaenen-16-pglite.test.js ext-domaenen/f2-legacy-pglite.test.js ext-domaenen/f2-planung-kanaele-pglite.test.js k4/quelle-fehlt-lesematrix.test.jsx l-supakv-1111/s-index-16-migration-pglite.test.js lauf4/sceaux-morts-aucun-de-plus.test.js mod-rev-ma-design-1111/checkin-nachtschicht.test.jsx parcours-059-1111/p059-6-stundenlohn-wartet-app.rouge.test.js rev-koordination-1111/poseur-team-aufgabe.test.js rev-smart-1111/r5-p001-2-kein-heute-frei.test.jsx s1/s1-rls-fermer-pglite.test.js u-prep1-1111/p021-f4-3-bestaetigen-zu.rouge.test.js u-prep1-1111/p026-1.rouge.test.js u-prep1-1111/p026-4.rouge.test.js u-prep1-1111/p037-f3.rouge.test.js umzug/d9-pglite.test.js praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js agenten-responsive-planung.test.jsx hotfix-0611-rpc-woche-pglite.test.js agenten-r02-schirm-panne-und-tastenschlag.test.js audit-1111-fg-problem-text.test.jsx mod-todo-1111.test.jsx k1676-aktionen-sprechen-sechs-sprachen.test.js 

## Lot 2 cédé (src/lib) : n321-der-name-als-schluessel, fix-lib-3-1111/tl-radar-sperre — FAIT (16adb0fa85)

Horloge tenue dès le chargement. Codes nus, avant → après : 25.11 0 → 0 ; 01.12 00:30 Berlin 0 → 0 ; 01.01.2027 00:30 Berlin 1 (3 rouges) → 0 (30) ; réel 0 → 0. En attente des cessions de M1 (team-senden-p0 d'abord) et de A (t10-gs, m02).

## LOT 2 des bancs datés (17 fichiers cédés) : FAIT

- Branche a/q-waechter-1111, tête 8d9ee63b29. Sur origin/coord/train-ecrans-5 @c074bf6fbd : devant 14, derrière 0 ; merge-tree --write-tree propre. (Les 15 du 32b sont aussi dans cette tête.)
- Commits du lot 2 : 16adb0fa85 (src/lib), 5b5a55e58d, plus la retouche r12-periode-spur. Seuls des fichiers de banc ; aucun code, aucune migration, aucune borne montée, aucune assertion retirée, rien de nommé dans manifest-abweichungen.
- Horloge figée au 11.11.2026 dès le chargement, et rendue à la fin : maTeamB1/team-senden-p0, lauf4/t10-gs-notifications-die-vierzehn-glocken, dokumentation/statistik-w2-buch…, fuhrpark/agenten-szenario-s11, maDesign2/mq2-nurlesen-schreiben, anschlaege/agenten-szenario-s62, bestaetigung/agenten-axe-r09…, lib/n321-der-name-als-schluessel. Pour koordination/p016-f2-tl-radar-ablauf et fix-lib-3-1111/tl-radar-sperre, l'horloge est figée sur leur propre JETZT avant demoData(), qui se calcule à la collecte.
- Mois et jour pris à l'heure de Berlin (berlinTag, berlinTagPlus de src/lib/dates.js) : kraftstoff/agenten-bau-anfrage-revision, inhaber-2710-1, n248 (MONAT) ; material/agenten-bauB-das-geld-korrigiert-sich (monat) ; fuhrpark/agenten-axe-r12-a3-a10 (tag(t)), agenten-r12-periode-spur (von).
- w2/m02-manifest-rekonstruktion : le dépôt est rebâti au jour où la Production a été lue (gelesen_am de manifest-produktion.json, vérifié non vide). Il ne dépend donc plus de la date du jour, et aucun écart n'est nommé.
- Codes nus, 17 fichiers rejoués ensemble (TZ Europe/Berlin, horloge déplacée), AVANT (66a4ceaeb3) → APRÈS :
  25.11.2026 11:00Z : 1 (1 rouge : team-senden-p0) → 0 (194/194)
  01.12.2026 00:30 Berlin : 1 (26 rouges, 12 fichiers) → 0 (194/194)
  01.01.2027 00:30 Berlin : 1 (37 rouges, 17 fichiers) → 0 (194/194)
  heure réelle : 0 (194) → 0 (194)
  Après le merge du train : heure réelle 0, 01.01 00:30 Berlin 0.
  Les codes « après » des trois instants ont été mesurés avant la retouche de r12-periode-spur (un acteur avalé par un commentaire, rouge même à l'heure réelle) ; ce fichier, rejoué seul après la retouche, donne 0 aux 4 instants (8/8).
- eslint des 17 fichiers : 0.
- POINT D'ARRÊT : lot 2 fini. L'instant 4 (29.02.2028) tourne ; l'instant 5 reste à faire.


## POINT D'ARRÊT

11.11 (reprise après changement de modèle) : train 30 fondu (merge 86606cb1c). F-S4 FAIT : 400100 + fiche + banc vert, RENDU à A.chef-lib. Train 31d fondu. Wagon 2 : instant 1 FAIT (voir plus haut) ; instant 2 tranches 1–3 jugées ; les 15 bancs datés CORRIGÉS (RENDU à A.chef-train pour le 32b, tête 709db930b7) ; instant 2 FINI (2e lot : 17 bancs datés, FAUTE à A.chef-lib) ; instant 3 FAIT (0 banc daté) ; lot 2 (17 bancs) FAIT, RENDU à A.chef-train ; instant 4 (29.02.2028) en cours ; instant 5 à faire ; train 31g/32a fondu. Historique : instant 1 rejoué ENTIER (6 tranches : le merge du train 30 a ajouté des fichiers, le découpage des tranches a bougé, l'ancienne tranche 1 ne vaut plus comme tranche), lancé 11:12Z. Suite (`SCRATCH=… bash src/__tests__/sante-prod/horloge/outils/plein.sh i1 2026-11-11T23:30:00Z`), puis instants 2–5, tranche par tranche ; chaque rouge rejoué seul (instant puis `reel`).

## Instant 4 — 29.02.2028 12:00Z (18:36Z)

- Plein : 62560 tests, 123 rouges, 75 fichiers. Hors déjà jugés : 16 fichiers ; seuls : 14 rouges à l'instant, 0 à l'heure réelle → 14 bancs datés (bombes de date : TÜV, ADAC, échéances, semaines 2026). Aucune trace de partition event_log (pas F-S5).
- Non cédés : FAUTE à A.chef-lib (bus …-3oc3), liste dans le message. Rien touché.

POINT D'ARRÊT : instant 4 jugé ; instant 5 (14.06.2027 22:30Z) en cours.

## Instant 5 — 14.06.2027 22:30Z (19:30Z)

- Plein : 63113 tests, 78 rouges, 55 fichiers. Hors déjà jugés : 6 ; seuls : 3 rouges à l'instant, 0 à l'heure réelle → 3 bancs datés (droits-fuites b4/b5, fuhrpark repository). Pas F-S5. FAUTE à A.chef-lib. Train 32b fusionné (59df7dbdb8) ; s4 11/11 vert.

POINT D'ARRÊT : en pause, instant 4 en attente de cession (14 bancs, + 3 de l'instant 5). Rejeu daté instants 1–5 FINI.

## Wagon instants 4 et 5 — 17 bancs cédés (branche a/q-waechter-3-1111, partie de coord/train-ecrans-5 @c15b37dde, 21:40Z)

- Branche ouverte depuis la prod (32i), a/q-waechter-1111 fusionnée (merge, sans rebase).
- Codes nus, avant → après (16 fichiers corrigés) : 29.02.2028 12:00Z 1 (25 rouges, 14 fichiers) → 0 (392/392) ; 14.06.2027 22:30Z (00:30 Berlin l'été) 1 (25 rouges, 11 fichiers) → 0 ; réel 0 → 0 ; suite normale (vite.config) 16/16, 392/392.
- Horloge figée au 11.11.2026 11:00Z (niveau module), 12 fichiers : interaktion.fahrgemeinschaft-fahrzeug, szenario.15, szenario.27b-P14, szenario.27b-P15, audit-g6/g6-warnlisten-pflege, k4/duplikat-suche, ma-heute-srv/ks-beleg-mahnung, ma-heute-srv/uk-bedarf, einsatzsteuerung/mod-1111-schirme, unterkunft/k17-storniert-stift, verwaltung/repository, et einsatzsteuerung/hotfix-0611-schicht-sichtbarkeit (horloge qui avance, shouldAdvanceTime, car le banc compare deux horodatages à 5 ms).
- vt10f-g5-c2 : sa propre date (25.09.2026) est posée dès le beforeAll qui construit le monde, et plus seulement au beforeEach.
- Jour de Berlin, 3 fichiers : droits-fuites/b4 et b5 (échéance J+30 posée au jour de Berlin comme dokumente_ablauf_pruefen de la 301000, au lieu de current_date UTC) ; fuhrpark/repository (von = berlinTag, comme zuordnen).
- rev-fuhrpark-1111/p029-fz-adac-abgelaufen NON corrigé : faux rouge de l'outil. Le banc pilote un navigateur, et le rejeu ne déplace que l'horloge de Node, pas celle du navigateur. Une horloge figée côté Node casse Playwright (STACK_TRACE_ERROR). Fichier laissé intact.
- Aucune borne montée, aucune assertion retirée, aucun skip. Code de prod intact. Aucune FAUTE de code.

POINT D'ARRÊT : fini. Rejeu daté instants 1–5 FAIT ; tous les bancs datés cédés sont corrigés (15 + 17 + 16) ; p029 classé comme faux rouge de l'outil. RENDU à A.chef-lib.
