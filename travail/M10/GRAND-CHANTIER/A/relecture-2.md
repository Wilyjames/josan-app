# Relecture indépendante n° 2 — lots livrés pour l'intégration 6 · M40-R2 · 04.12.2026

Relecteur : M40-R2 (second compte, lancé par M40). Lecture seule : aucun code écrit, aucune branche de lot poussée.
Base de comparaison : prod `ecb654f141`. Têtes relues : T7 @d63dabb36c, T12 @fc01fd03f8, T15 @59dd2d6297,
T16 @d3f78dd6e8, G1-bis @0a43c1f225, T6a @6efe659f62, **T3 @710b83d430** (tête actuelle d'origin ; le rapport t3.md cite 7bfd91365e).

## 0. Méthode
- Sources lues : `A/relecture.md` (A15, en entier), `M3/ARBITRAGE-FUSION-M10-1204.md`, `DECISIONS-M10-1204.md` (1–78),
  `PORTE-VISUELLE-1204.md`, `M3/POSE-DEUX-COMPTES-1204.md`, et le rapport de chaque lot (`A/<lot>.md`).
- Une worktree par lot + une par base nue (ecb654f141, 0f97a0f99a, b65216a37e, 51589e0973), `node_modules` du dépôt en lien.
- **Delta propre** = base propre du lot → tête (T7 : 0f97a0f99a = prod+T9 ; T12 : b65216a37e = prod+T13 ; T15 : 37461f5b8e = prod+T4+T5 ;
  G1-bis : 51589e0973 = train13-g1-attente+prod ; T16, T6a, T3 : ecb654f141).
- **Balayage automatique** du delta propre : fichiers intouchables (`src/legacy/App.jsx`, `styles.js`, `roles.js`, `AuthGate.jsx`,
  `src/index.css`, `src/App.css`, Istzeit), lookbehind `(?<=`/`(?<!`, DELETE/TRUNCATE/DROP TABLE/DROP COLUMN en migration et inverse,
  motifs de secrets, `create or replace` (fonction neuve ou redéfinie ?), cron, bancs existants modifiés, fichiers existants
  modifiés, timers/abonnements, écritures client, mots de paie en migration, auteurs et lignes d'attribution des commits.
- **Numéros de migration** : collision cherchée sur TOUTES les branches `origin/m10/*` et `origin/m3/*` (blob par blob).
- **Paire AUS** : le banc AUS md5 du lot est rejoué sur la branche, puis copié (banc + aide + empreinte, et le seul module de clé
  quand le banc l'importe) sur la base nue : les cas « AUS = base » doivent passer, la contre-épreuve « AN change » doit échouer.
- Bancs : `TZ=UTC` puis `TZ=Europe/Berlin`, `--maxWorkers=1`, tous sous `flock /tmp/banc.lock` (un à la fois ; aucun autre banc
  sur la machine : conteneur propre à ce compte, donc toutes les mesures valent « --seul »). `banc.sh` n'existe pas dans ce conteneur :
  `npx vitest run` direct.
- Captures : `travail/M10/captures-visuel-1204/<lot>/` sur le bus, regardées à l'œil.

## 1. Tableau des verdicts

| lot | tête | verdict code | porte visuelle | points à traiter |
|---|---|---|---|---|
| T7 | d63dabb36c | **GO avec remarques** | **NON : aucune capture** (V5 en cours sur `m10/a-visuel-6-1204`) | ancien G1 via T9 (§3) |
| T12 | fc01fd03f8 | **GO avec remarques** | **NON : aucune capture** (V5 en cours) | ancien G1 via T13 ; libellés `lesbarerName` (§4) |
| T15 | 59dd2d6297 | **GO avec remarques** | sans objet (aucun écran) | **ancien G1 via T4+T5 — non signalé par A15** (§5) |
| T16 | d3f78dd6e8 | **GO avec remarques** | **NON** (ids translittérés ; 3 étapes de la décision 71 montrées transportables) | jamais posé sans 20261204201980 (décision 71, intégration 6) (§6) |
| G1-bis | 0a43c1f225 | **GO avec remarques** | **NON : aucune capture** (V5 en cours) | assertion « aucun Worker » remplacée ; banc AUS sans contre-épreuve AN (§7) |
| T6a | 6efe659f62 | **GO avec remarques** | **NON : aucune capture** (V5 en cours) | sans effet réel avant la décision 45 (§8) |
| T3 | 710b83d430 | **GO avec remarques** | **NON : captures périmées** (prises avant la décision 73, contredisent la tête) | index non `concurrently` : poser hors pointe (§9) |

**Synthèse** : tous les bancs rejoués sont VERTS en UTC et en Berlin, toutes les paires AUS tiennent (vertes sur la base nue, contre-épreuve
rouge là où le banc en a une). **Aucun NON de code.** Les NON sont tous ceux de la porte visuelle (règle de la propriétaire) : 4 lots
sans capture (T7, T12, G1-bis, T6a — V5 y travaille sur `m10/a-visuel-6-1204`), T16 (défaut d'écran), T3 (captures périmées).

## 2. Constats communs
- **Aucun fichier intouchable**, aucun lookbehind (0 occurrence ajoutée, même dans les bancs), aucun DELETE/TRUNCATE/DROP TABLE/DROP
  COLUMN dans les migrations ni les inverses, aucun motif de secret, aucun cron, sur les 7 deltas propres.
- **Aucune fonction existante redéfinie** par aucun des 7 lots : tous les `create or replace` portent sur des fonctions neuves
  (vérifié : leur nom n'apparaît dans aucune migration de la prod ecb654f141). Le contrôle « corps à l'octet » est donc sans objet.
- **Numéros** : 200500 (T16), 200600 (T3), 200700 (T6a), 200900 (T7), 201300 (T15) → minutes 05, 06, 07, 09, 13 : aucune dans {0,1,14}.
  Un seul fichier par numéro sur toutes les branches `m10/*` et `m3/*`, sauf 200500 : `zw-verteilung-1204` porte une autre version
  (blob 22f08c4ac0) — collision connue, réglée par l'arbitrage M3 (condition 1 : `zw-*` jamais posée) ; l'intégration 6 porte bien la
  version de T16 (blob a3ddf5f0a0, identique).
- **Inverses** : présents pour les 5 migrations ; chacun refuse 55000 sous la clé AN ; ils ne font que `drop function` / `drop trigger` /
  `drop index` ; les tables neuves restent (0 perte de données).
- **Commits** : auteurs `M10-A<n> <m10@bus>`, `M10`, `M3`, `M13` ; 0 ligne Co-Authored-By / Claude-Session / nom de modèle.
- **`vertretung-pglite.test.js`** : T7 ET T16 y ajoutent chacun `20261204300000` (rouge préexistant de la prod) en plus de leur
  numéro → l'intégrateur ne doit le garder qu'une fois (condition 7 de l'arbitrage M3).

## 3. T7 — `m10/a-t7-1204` @d63dabb36c (clé `zwilling:funktion_regler_1204`, migration 20261204200900) — **GO avec remarques ; porte visuelle NON (captures absentes)**
Delta propre (0f97a0f99a → tête) : 20 fichiers, +2 488/−1 ; 8 commits `M10-A8`. 2 tables neuves (RLS), 6 fonctions neuves (SECURITY DEFINER,
`search_path ''`), 0 fonction existante redéfinie ; existants touchés : `NetzCockpit.jsx` (+1 import +1 montage), `ETAT-CIBLE.*`,
`manifest-abweichungen.json`, banc `vertretung-pglite.test.js` (liste NACH : +200900 +300000, aucune assertion retirée). Écritures
client : 3 `.rpc` (lesen/anwenden/zurueck) dans `funktionRegler.js`, aucun timer.
- **Paire AUS rejouée** : banc `zwilling-funktion-regler-1204-aus` sur la branche 5/5 UTC, 5/5 Berlin ; copié sur la base nue 0f97a0f99a :
  les 4 cas AUS/« an sans dépendance »/calculs purs **verts**, la contre-épreuve AN **rouge** (`cockpit_steuerung` md5 2c899c8e… inchangé
  sans le lot) — l'empreinte est bien celle de la base et le banc voit la clé.
- **Bancs rejoués** : légers (aus, pur, carte, garde `hf-ios/garde-statique`, `hf-ios/regex-ohne-lookbehind`) **64/64 UTC, 64/64 Berlin** ;
  `netz-funktion-last-1204-pglite` **12/12, 12/12** ; `vertretung-pglite` **24/24, 24/24** ; `zwilling-funktion-regler-1204-browser`
  (Chromium) **1/1, 1/1**.
- **Remarques** : (1) **porte l'ancien G1** (`rejeuGlobal.js`, `rejeuGlobalRechner.js`, branche G1 dans `NetzRegelTest.jsx`) via T9
  @88189d7445 (train13) : à ne jamais poser seule ; l'intégration 6 (G1-bis) remplace ce code — vérifier à la fusion que les fichiers
  de G1-bis gagnent. (2) La Höchstlast écrite n'est lue par aucune fonction du moteur (`netz_funktion_last_wert` sans lecteur) :
  conforme à la décision 13 (T7-bis après l'intégration 5) ; `kapazitaet` dans mehr/ausfall/ereignisKomplett = décision 14, par A1.
  (3) Absences réelles non lues : conforme à la décision 15. (4) `vertretung-pglite` : doublon possible de 300000 avec T16 (§2).
- **Porte visuelle** : aucune capture dans `captures-visuel-1204/` pour T7 (ni `t7/`, ni `T7/`) ; le travail est en cours sur
  `m10/a-visuel-6-1204` (V5, commits 19:48–20:00 +0100, captures non déposées sur le bus). → NON tant qu'elles ne sont pas déposées et relues.

## 4. T12 — `m10/a-t12-1204` @fc01fd03f8 (clé client `zwilling:kette_fusion_1204`, 0 migration) — **GO avec remarques ; porte visuelle NON (captures absentes)**
Delta propre (b65216a37e → tête) : 15 fichiers, +1 306/−0 ; 6 commits `M10-A11`. 0 migration, 0 écriture, 0 timer ; `katalog.js` : 4 lignes
de commentaire seulement (vérifié) ; `NetzCockpit.jsx` +1/+1. Aucun banc existant modifié.
- **Paire AUS rejouée** : `zwilling-kette-fusion-1204-aus` sur la branche 41/41 (dans les 76) UTC et Berlin ; sur la base nue b65216a37e :
  **39 cas AUS verts**, 2 rouges attendus — la contre-épreuve AN (`k2811_rendu_lernen_cockpit` inchangé sans le lot) et le cas qui
  importe `../katalogFusion.js` (module neuf du lot, absent de la base).
- **Bancs rejoués** : légers (aus, pur, carte, gardes hf-ios) **76/76 UTC, 76/76 Berlin** ; `zwilling-kette-fusion-1204-browser`
  **2/2, 2/2**.
- **Remarques** : (1) **porte T13 et l'ancien G1** (via train13) : jamais seule. (2) Décisions 38–42 : renvoyées à T12-bis (38, 40, 41) ou à
  l'intégration (39 `serverKetten`) ; 42 accepté — le lot tel quel ne les contredit pas ; la carte affiche encore les libellés tirés de
  `lesbarerName` (« Erneuerung Tuev ») → à reprendre par T12-bis (décision 41) ou par la porte visuelle, c'est un défaut d'écran.
- **Porte visuelle** : aucune capture déposée (V5 en cours). → NON.

## 5. T15 — `m10/a-t15-1204` @59dd2d6297 (clé serveur `fuhrpark:fuehrerschein_d2_1204`, migration 20261204201300) — **GO avec remarques ; porte visuelle sans objet**
Delta propre (37461f5b8e → tête) : 10 fichiers, +855/−0 ; 4 commits `M10-A12`. 1 fonction NEUVE (`tagesbericht_netz_ereignisse_fuehrerschein`,
STABLE, SECURITY DEFINER, `search_path ''`, service_role seul) ; inverse 55000 puis `drop function`. Aucun banc existant modifié.
- **AUS** : pas de banc md5 client (lot serveur, `drahtT15.js` importé par aucun fichier de l'app : inerte) ; l'AUS serveur (« [] avant toute
  lecture ») est couvert par `t15-fuehrerschein-d2-pglite`.
- **Bancs rejoués** : `t15-draht` + gardes hf-ios **30/30 UTC, 30/30 Berlin** ; `t15-fuehrerschein-d2-pglite` **11/11, 11/11** ;
  `t15-adac-bis-spiegel-pglite` **8/8, 8/8**.
- **Remarques** : (1) **NOUVEAU (non signalé par A15 §24)** : la branche **porte aussi l'ancien G1** — sa base 37461f5b8e fusionne T4+T5
  @f21546d428, partie de train13 : `src/modules/tagesbericht/rejeuGlobal.js`, `rejeuReglage.js`, `zwillingRechner/rejeuGlobalRechner.js`
  et 9 bancs `zwilling-rejeu-global-1204-*` sont dans `git diff ecb654f141 37461f5b8e` (52 fichiers au total). Même traitement que T7/T12 :
  ne jamais poser seule ; l'intégration doit garder les versions de G1-bis. (2) Décision 60 (un seul dossier par permis, S54/S103) et
  décision 61 (accroches posées par A16) : hors lot, à vérifier dans l'intégration 6. (3) 10 règles non portées : décision 59 (T15-bis).

## 6. T16 Verteilung — `m10/a-t16-verteilung-1204` @d3f78dd6e8 (clés `netz:verteilung_1204` + `zwilling:verteilung_1204`, migration 20261204200500) — **GO avec remarques ; porte visuelle NON**
Delta propre (ecb654f141 → tête) : 22 fichiers, +4 946/−1 ; 34 commits `M10-A4`. 1 table neuve (RLS), 10 fonctions neuves ; aucune
existante redéfinie ; écriture réelle par l'Übernehmen de la Leitung seulement (portes existantes), 0 DELETE. `NetzCockpit.jsx` +1/+1 ;
banc `vertretung-pglite` : liste NACH +200500 +300000.
- **Paire AUS rejouée** : `zwilling-verteilung-1204-aus` sur la branche vert UTC et Berlin ; sur la base nue ecb654f141 (avec le seul module
  de clé `zwillingVerteilung.js` + `zwillingVerteilungNetz.js`, que le banc importe) : cas AUS **vert**, contre-épreuve AN **rouge**
  (`data-cockpit="verteilung"` absent sans le lot).
- **Bancs rejoués** : légers (aus, pur/carte, gardes hf-ios) **26/26 UTC, 26/26 Berlin** ; `netz-verteilung-1204-pglite` **12/12, 12/12** ;
  `vertretung-pglite` **24/24, 24/24** ; `zwilling-verteilung-1204-browser` **1/1, 1/1**.
- **Remarques** : (1) **Décision 71 non portée par le lot** : `20261204200500_netz_verteilung.sql:111,113,114` garde `fahrzeug_schaden#2`,
  `material_verlust#2` et `#5` dans la liste fermée ; elles ne sont refusées que si la classe enregistrée de l'ÉTAPE est « paie »
  (l. 192-193, 238). Scénario : en prod, si ces étapes sont classées autrement que « paie » au niveau de l'étape alors que leur Ablauf
  l'est, la Leitung peut les transporter. La décision dit « à corriger par l'intégrateur » : c'est fait sur l'intégration 6
  (325d31e43b, migration neuve 20261204201980, `netz_verteilung_zustand` = corps de 200500 + 1 ligne « décision M10 71 », minute 19) —
  **la branche du lot ne doit donc jamais être posée sans 201980**. (2) Décisions 29 et 69 : les Vertretungen Lohn ⇄ Verwaltung restent
  dans la liste (l. 143-144) mais sont refusées 22023 ; la carte les montre grisées : conforme. (3) Doublon 300000 dans `vertretung-pglite`
  avec T7 (§2).
- **Porte visuelle** (24 captures, `t16-verteilung/`, déposées 18:20 +0100 donc après 22866d36d7 ; regardées : `390px-hell-liste-offen`
  (haut, 1 300 px), `1280px-dunkel-durchgespielt` (haut)) : alignement, cases sur la ligne du libellé, accent à gauche, sombre lisible :
  conformes. **Défauts** : (a) noms d'Abläufe et de fonctions translittérés depuis les ids — « Fuhrpark Uebergabe », « Fuehrerschein
  Kontrolle », « Fahrzeug Rueckgabe », « Qm », « Material Verlust » (déjà relevé par A15 §13, toujours présent) ; (b) les 3 étapes de la
  décision 71 apparaissent cochées et transportables (« Fahrzeug Schaden · Schritt 2 », « Material Verlust · Schritt 2 / 5 ») : la capture
  ne montre pas le comportement décidé ; à refaire sur l'intégration 6 avec 201980 (elles doivent apparaître grisées « bleibt beim Lohn »).
  → **NON** tant que (a) n'est pas corrigé et (b) recapturé.

## 7. G1-bis — `m10/a-g1bis-1204` @0a43c1f225 (clé client `zwilling:rejeu_global_1204`, 0 migration) — **GO avec remarques ; porte visuelle NON (captures absentes)**
Delta propre (51589e0973 → tête) : 8 fichiers, +851/−348 ; 13 commits `M10-A2`. Worker dédié (`rejeuGlobalRechner.worker.js`), repli sur le
fil ; `setTimeout(r, 0)` et `MessageChannel` seulement pour céder la main (`rejeuGlobalRechner.js`), aucun abonnement laissé ouvert.
- **Paire AUS rejouée** : `zwilling-rejeu-global-1204-aus` (empreinte prise sur 3ae450df14) **2/2** sur la branche, **2/2** sur la base
  51589e0973, et **2/2 sur la prod nue ecb654f141** (copié) : AUS = prod à l'octet. Remarque : ce banc n'a PAS de contre-épreuve AN rouge
  (son second cas vérifie seulement que la clé AN ne monte rien quand le lot R est éteint) ; la preuve que la carte change sous AN est
  dans `-gleich` / `-rechner` / navigateur.
- **Bancs rejoués** : légers (`-rechner`, `-gleich`, gardes hf-ios ; 3 fichiers du delta) **26/26 UTC, 26/26 Berlin** ; banc ③ Chromium
  (CPU ×4, machine sans autre banc) **3/3 UTC** (frist 977 ms, stufe 280 ms, plus longue tâche 0 ms, 0 ≥ 50 ms) et **3/3 Berlin** (418 / 301 ms,
  0 ≥ 50 ms) ; Worker = fil à l'octet (5 744 caractères) ; témoin « boucle 150 ms » vu → l'observateur fonctionne. Borne 50 ms intacte :
  condition 6 de M3 et décision 43 remplies.
- **Remarques** : (1) banc existant `zwilling-rejeu-global-1204-browser.test.js` : l'assertion « aucun Worker » est remplacée (déjà dit
  par A15, changement de conception, banc pas encore en prod) → à acter par M3. (2) La branche porte toute train13-g1-attente : ne se
  pose que par l'intégration (fait : 1f6f4c97e4 / f6baed4133 sur l'intégration 6). (3) Décision 44 (greffe historie/summieren) : à
  l'intégration.
- **Porte visuelle** : aucune capture déposée (V5 en cours ; dernier commit V5 : « G1-bis AN : libellé Simulieren sans glyphe »). → NON.

## 8. T6a — `m10/a-t6a-1204` @6efe659f62 (clé `zwilling:signal_regler_1204`, migration 20261204200700) — **GO avec remarques ; porte visuelle NON (captures absentes)**
Delta propre : 16 fichiers, +2 067/−0 ; 10 commits `M10-A7`. 2 tables neuves (RLS), 9 fonctions neuves ; `SignalSchwelleTeil.jsx` +3 lignes
(2 imports + 1 montage sous la clé). Aucun banc existant modifié.
- **Paire AUS rejouée** : `zwilling-signal-regler-1204-aus` 3/3 sur la branche ; sur la base nue ecb654f141 (avec le seul module de clé
  `zwillingSignalRegler.js`) : 2 cas AUS **verts**, contre-épreuve AN **rouge** (md5 b53b654c… inchangé sans le lot).
- **Bancs rejoués** : légers **42/42 UTC, 42/42 Berlin** ; `netz-signal-regler-1204-pglite` **15/15, 15/15**.
- **Remarques** : (1) sans effet réel tant que les gardiens TÜV/Führerschein ne lisent pas `netz_signal_regler_tage/_prio` : décision 45
  (par A1/A16, lignes « -- lot T6a » sur les derniers corps T4+T5) — à vérifier à l'intégration, y compris décisions 62–63 (texte du palier
  calculé, gardien du navigateur sur les mêmes seuils). (2) lecture de `maDokumente` par le juge existant `_fz_fs_karte`, nombres de jours
  seulement : décision 48. (3) Beleg verrouillé : décision 46.
- **Porte visuelle** : aucune capture déposée (V5 en cours). → NON.

## 9. T3 — `m10/a-t3-1204` @710b83d430 (clé `netz:signal_einmal_1204` serveur + client, migration 20261204200600) — **GO avec remarques ; porte visuelle NON (captures périmées)**
Tête actuelle 710b83d430 (19:31 +0100), deux commits APRÈS la tête du rapport (7bfd91365e) : décision 73 (`fahrzeug_tuev` sort du regroupement,
client + serveur + index + bancs) et porte visuelle « 7 cloches → 5 lignes ». Delta propre : 15 fichiers, +1 584/−1 ; 8 commits `M10-A6`.
4 fonctions neuves, 1 index partiel neuf `notifications_netz_signal_einmal_idx`, 1 déclencheur neuf `trg_06_netz_signal_einmal` (before
insert or update on `notifications`) ; aucune fonction existante redéfinie. Seul existant touché : `src/modules/notifications/repository.js`
(1 ligne, « lot T3 », sur la ligne `};` existante).
- **Paire AUS rejouée** : `signal-einmal-1204-aus` (7 formes d'AUS, vrai dépôt) 3/3 sur la branche ; sur la base nue ecb654f141 : 2 cas AUS
  **verts** (md5 04f5f06f…), contre-épreuve AN **rouge** (sans la ligne d'accroche, la clé ne change rien).
- **Bancs rejoués** : légers (pur + -aus + gardes hf-ios) **55/55 UTC, 55/55 Berlin** ; `netz-signal-einmal-1204-pglite` **10/10, 10/10**
  (dont ⑥ temps AN − base < 1 s pour 2 000 cloches) ; `signal-einmal-1204-browser` **5/5, 5/5** ; **voisins non rejoués par l'agent après
  l'index, rejoués ici** : `w2-glocke-rueckzug-auch-in-der-tabelle` 9/9, 9/9 ; `ext04-ch1-netz-liest-nur-pglite` 2/2, 2/2 ;
  `ext04-realtime-kanaele-pglite` 9/9, 9/9 ; `team-dispo-server/dm-stumm-pglite` 8/8, 8/8 ; `m2-t12/t12-etat-cible-pglite` 6/6, 6/6 ;
  **`db-manifest vergleich` : 0 écart** (2 557 acceptés, index compris). La réserve « Non rejoué » de t3.md est levée.
- **Décisions 73–77** : 73 appliquée (`20261204200600_netz_signal_einmal.sql:9` ; `fahrzeug_tuev` absent de `netz_signal_einmal_von`, du déclencheur et de l'index ; banc navigateur « 7 → 5
  lignes, le refus de Tankanfrage à part ») ; 74, 75, 76 renvoyées à T3-bis (fiche) ; 77 écrite dans la fiche. Conforme.
- **Remarques** : (1) **Pose** : `create index` non `concurrently` sur `notifications` (verrou d'écriture pendant la construction, une
  évaluation de fonction par ligne des 9 types) — t3.md le dit ; compter d'abord en lecture seule, poser hors pointe. (2) Le déclencheur
  et l'index existent même clé AUS : coût AUS = un test `typ in (…)` par écriture sur `notifications`, plus l'entretien de l'index pour les
  9 types ; comportement AUS identique (prouvé par -aus et PGlite « AUS = base colonne par colonne »). (3) `push_ergebnis = 'einmal'`
  nouveau libellé (question n° 3 de l'agent à M3, encore ouverte). (4) La migration se dit « rejouable » mais l'index est `if not exists` :
  une évolution future de `netz_signal_einmal_von` ne reconstruit pas l'index (penser à `reindex` si le corps change).
- **Porte visuelle — NON (captures périmées)** : les 5 captures de `captures-visuel-1204/t3/` (déposées par 3642980cd9, 19:28 +0100, AVANT
  710b83d430) montrent `an-390-hell` et `an-1280-dunkel` avec « Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen … · Auch gemeldet:
  TÜV-Termin planen » : le refus de Tankanfrage y est REGROUPÉ avec le signal TÜV, ce que la décision 73 interdit et que la tête ne fait
  plus (banc navigateur : 5 lignes). Les captures ne montrent donc pas l'écran qui serait posé → à refaire sur 710b83d430 (390/1280, clair/
  sombre) et à relire. Pour le reste, sur ces captures : panneau aligné, bord coloré, bouton primaire unique, sombre lisible ; « · Auch
  gemeldet: … » collé au texte du corps (choix déclaré par l'agent, `NotificationCenter.jsx` hors périmètre) : acceptable.
