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

**MISE À JOUR (deuxième passe, §10–13)** — porte visuelle : **T7 GO, G1-bis GO, T6a GO (avec 201960), T3 GO** ; **T12 NON** (ids translittérés, comme T16) ;
**T16 NON** (inchangé) ; T15 sans objet. Ces GO de porte valent pour une pose par l'intégration 6 qui contient visuel-6 (T3 : sa propre branche).
Lot ajouté : **T6b @e52bfed0d3 — code GO avec remarques, porte NON** ; condition d'intégration : 201950 (T17) à régénérer sur le corps de 200800, sinon les
18 lignes t6b du moteur sont effacées (§12). **En attente** (pas livrés) : T8, T17, T14 (§13).

**MISE À JOUR (troisième passe, §15, 22:40Z)** — **T17 @0a38d4d27a : code GO avec remarques, porte NON** (police Times, simulation sans différence) ;
R1 : l'inverse de 201320 efface les corps A1/A1b de `ketten` si on retire T17 seul dans l'intégration 6 → à corriger par A16b avant la pose.

**Synthèse (première passe)** : tous les bancs rejoués sont VERTS en UTC et en Berlin, toutes les paires AUS tiennent (vertes sur la base nue, contre-épreuve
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

---
# Deuxième passe (mission M40 du 04.12 ~19:44Z) — portes visuelles mises à jour, T6b, lots en attente

## 10. Porte visuelle 6 — `m10/a-visuel-6-1204` @83a565627b (V5 : T7, T12, G1-bis, T6a ; rapport `A/visuel-6.md` ; décisions 79–81)
La porte est faite sur la branche visuelle (base intégration 6 @60d434c469 + visuel-5), PAS sur les branches des lots : **les verdicts GO ci-dessous
ne valent que pour une pose par l'intégration 6 qui contient visuel-6** (fusionnée par A16b : 10706ec03a). Les branches de lot seules gardent l'écran d'avant.
- **Balayage du delta 60d434c469 → 83a565627b** (35 fichiers, +1 130/−247) : présentation seulement — 10 composants du jumeau, aucun fichier
  intouchable (CSS commun, App.jsx, styles.js, roles.js, AuthGate.jsx), 0 migration, 0 écriture, 0 timer, 0 lookbehind.
- **Bancs existants modifiés** (4) : `zwilling-funktion-regler-1204-aus` (décision 80 : empreintes AN `cockpit_t9` 4f102d6c…, `cockpit_alles` 08a660b2… —
  formes où les clés d'AUTRES lots sont AN, T7 éteint ; les formes AUS `cockpit`, `cockpit_steuerung`, `tab`, `rein` restent la fixture à l'octet, fixture
  non touchée) ; `zwilling-rejeu-global-1204-browser` ③ (décision 79 : « Simulieren » sans ▶ sous AN ; `toEqual` strict ; AUS 1203 intact) ;
  `zwilling-lernen-komplett-1204-aus` et `zwilling-was-waere-komplett-1204-aus` (porte 5, décision 65, déjà relus par A15). Lus ligne à ligne : aucune
  assertion AUS affaiblie, aucune borne relevée.
- **Rejoué sur 83a565627b** : bancs AUS/carte de T7, T12, G1-bis, T6a + gardes hf-ios (10 fichiers) **113/113 UTC, 113/113 Berlin** ;
  `visuel-6-browser` **4/4, 4/4** ; `zwilling-rejeu-global-1204-browser` ③ **3/3, 3/3** (0 tâche ≥ 50 ms ; frist 452/937 ms) ; `zwilling-rejeu-reglage-1203-browser`
  (AUS : « ▶ Simulieren » intact) **2/2, 2/2** ; `funktion-regler-1204-browser` **1/1, 1/1** ; `kette-fusion-1204-browser` **2/2, 2/2**.
- **Captures regardées** (16 par lot, « nachher ») :
  - **T7** `funktion-ergebnis-nachher-390-hell`, `-1280-dunkel` : en-tête icône au trait dans une pastille, formulaire aligné (champs nombres à droite), un seul
    bouton primaire, 2 graisses, filets entre lignes, sombre lisible, aucun débordement. **Conforme → porte GO.** Mineur : la phrase de résumé (« Laufende
    Abläufe: … ») est entièrement en gras sur 4–5 lignes en 390 (même remarque qu'A15 pour T9).
  - **G1-bis** `global-ergebnis-nachher-390-hell` : en-tête premium (icône, chevron), boutons à icônes au trait, listes lisibles. **Conforme → porte GO.**
    Mineur : le champ « Grund » prérempli est rendu dans une taille plus grande que le reste de la carte (texte coupé « …Messung: Media ») ; une puce
    commence par « · Erinnern ».
  - **T6a** `regler-simuliert-nachher-390-dunkel` : en-tête repliable, champs 8rem, boutons --tap avec icônes, 2 graisses, sombre AA. **Conforme → porte
    GO**, à une condition : le texte « Die Server-Wächter für TÜV und Führerschein warnen mit dieser Einstellung » n'est VRAI qu'avec
    `20261204201960_fuhrpark_signal_regler_waechter.sql` de l'intégration 6 (vérifié : lignes « -- lot T6a » l. 57, 151, 224, 285) → ne jamais poser
    SignalReglerTeil premium sans 201960.
  - **T12** `fusion-ergebnis-nachher-390-dunkel`, `-1280-hell` : mise en page conforme (cartes de lignes, filet d'accent, 2 graisses, grille 4 colonnes en 1280).
    **Défaut — porte NON** : les noms affichés sont des ids translittérés, exactement le défaut qui tient T16 en NON : « Erneuerung Tuev », « Erneuerung
    Fuehrerschein », « Fuehrerschein Kontrolle », « Fahrzeug Rueckgabe », « Ln Anforderung », « Material Qr », « Nichtkonformitaet », « Tank Beleg Fehlt ».
    Scénario : la Leitung ouvre la carte et lit « Tuev »/« Qr » au lieu de « TÜV »/« QR ». Le protocole V5 (0 défaut) ne mesure pas les libellés. La décision 41
    renvoie les libellés des CHAÎNES à T12-bis, mais les noms d'Abläufe (« Fuehrerschein Kontrolle ») sont aussi touchés : à M10 de trancher, et de
    trancher pareil pour T12 et T16 (accepter jusqu'à T12-bis/T16-bis, ou corriger `lesbarerName` / prendre les noms du Stamm).
  - Remarque d'outil (T7 1280 sombre, T12 1280 clair) : le fond change net vers y ≈ 820–880 px (hauteur de la fenêtre de capture) — vraisemblablement le fond
    fixe de la scène hors fenêtre, pas un défaut de la carte ; à confirmer par V5 (capture `fullPage` d'un élément plus haut que la fenêtre).
- `SignalReglerTeil.jsx:50` : erreur eslint `no-useless-assignment` (variable `l`) signalée par V5 comme « préexistante sur la base int-6 » — elle vient en
  fait du lot T6a lui-même (fichier neuf du lot ; eslint rejoué sur la tête du lot @6efe659f62 : 1 erreur, l. 50) : à corriger dans l'intégration (sans effet
  de comportement).

## 11. Portes visuelles mises à jour : T3 et T16
- **T3 @710b83d430 — porte GO.** Captures refaites (bus 39d8eb3555) : `an-390-hell`, `an-1280-dunkel` regardées : « Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen »
  est désormais SEUL (plus de « Auch gemeldet: TÜV-Termin planen ») et « TÜV-Termin planen » a sa propre ligne : conforme à la décision 73 et au banc
  navigateur (7 → 5 lignes) ; Tankbeleg 7 + 3 jours regroupés ; alignement, bouton primaire unique, sombre lisible. Le §9 est levé pour la porte.
- **T16 @d3f78dd6e8 — porte toujours NON.** Aucun commit depuis 18:02 +0100 sur la branche, aucune capture neuve sur le bus (dernières : 14471234c9) :
  les ids translittérés restent. Décision 71 : corrigée côté serveur dans l'intégration 6 (20261204201980), mais aucune capture ne montre les 3 étapes
  grisées « bleibt beim Lohn » → à recapturer sur l'intégration 6.

## 12. T6b — `m10/a-t6b-1204` @e52bfed0d3 (clé `netz:signal_kanal_1204` serveur + client, migration 20261204200800) — **code GO avec remarques (1 condition d'intégration) ; porte visuelle NON**
Delta propre (ecb654f141 → tête) : 37 commits `M10-A14`, 0 attribution. 4 tables neuves (RLS, service_role seul), 15 fonctions neuves ; **une fonction existante
redéfinie : `netz_motor_ausfuehren(uuid,text)`**. Aucun fichier intouchable, 0 lookbehind, 0 DELETE/DROP TABLE, 0 secret, 0 `cron.schedule` dans la migration
(le job `netz-signal-digest` est à poser par M3 : minutes 7, 22, 37, 52 → %15 = 7, hors {0,1,14}). Numéro 200800 : minute 08, unique sur toutes les branches.
- **Corps à l'octet (vérifié)** : `netz_motor_ausfuehren` de 200800 sans ses 18 lignes « -- lot t6b » = corps de `20261202000400_netz_perf_lauf.sql` (dernier corps
  de la prod ecb654f141) : md5 `a0155bda…` identiques. L'inverse remet ce même corps (md5 `a0155bda…`), refuse 55000 sous la clé AN, s'il reste des Hinweis
  de Sammelmeldung non livrés, ou si un job pg_cron appelle encore `netz_signal_kanal_ticken` ; il ne fait que des `drop function`.
- **Lignes du moteur** (l. 21-23, 41-51, 112, 124-126 du corps) : lues seulement si `p_wer = 'motor'`, geste qui sonne, clé AN ; AUS : rien de plus n'est lu ;
  heures calmes = `faellig_ab` reporté (le geste repasse par tout le moteur, plafonds compris) ; digest/still = `netz_signal_kanal_ablegen` au lieu de la cloche.
- **Paire AUS rejouée** : `netz-signal-kanal-1204-aus` vert sur la branche ; copié sur la base nue ecb654f141 (avec le seul module de clé `zwillingSignalKanal.js`) :
  **6 cas AUS verts**, contre-épreuve AN **rouge** (carte absente sans le lot).
- **Bancs rejoués** : légers (pur, carte, aus, gardes hf-ios) **41/41 UTC, 41/41 Berlin** ; `netz-signal-kanal-1204-pglite` **19/19, 19/19** ;
  `zwilling-signal-kanal-1204-gleich-pglite` **4/4, 4/4** ; voisins `netz-motor-2-1201-pglite` **11/11, 11/11**, `netz-motor-3-1201-pglite` **9/9, 9/9** ;
  `netz-signal-kanal-1204-browser` **1/1, 1/1** ; `db-manifest vergleich` **0 écart** (2 662 acceptés). `vertretung-pglite` **ROUGE UTC et Berlin** (206 ≠ 205) —
  voir remarque 3.
- **Remarques** :
  1. **CONDITION D'INTÉGRATION (bloquante pour l'intégration 6, pas pour le lot)** : l'intégration 6 porte `20261204201950_netz_verantwortung_motor.sql` (T17), qui
     redéfinit AUSSI `netz_motor_ausfuehren` = corps 000400 + 1 ligne « -- lot T17 » (vérifié : md5 sans la ligne = `a0155bda…`, 0 ligne t6b). Scénario : T6b
     fusionné tel quel → 200800 posé, puis 201950 posé APRÈS (numéro plus grand) → les 18 lignes t6b sont effacées ; la clé AN ne fait plus rien côté moteur
     (heures calmes et Sammelmeldung muettes) alors que la carte dit le contraire. Et l'inverse de 200800, joué après 201950, effacerait à son tour la ligne T17.
     → A16b doit régénérer 201950 sur le corps de 200800 (000400 + 18 lignes t6b + 1 ligne T17, banc qui grep les deux marqueurs dans la définition lue en
     base après la chaîne entière, comme la condition 4 de M3 pour le verlauf), et l'inverse de 201950 doit rendre le corps de 200800.
  2. **Décision 20** (« les escalades vers Leitung/GF sonnent toujours ») : le canal est bien forcé à `glocke` (l. 43), mais l'escalade ATTEND quand même la fin
     des heures calmes (l. 44-49). Scénario : Ruhezeit 22:00–06:00, escalade palier 3 vers la GF à 23:00 → la cloche part à 06:00. L'agent pose la question
     (n° 1) ; la décision 22 (« le geste entier attend ») peut se lire dans les deux sens → à M10 de trancher avant d'allumer.
  3. **`vertretung-pglite` rouge** : la liste NACH reçoit 200800 mais PAS `20261204300000_ln_mail_adressen_ok_revoke.sql`. Le rapport t6b.md dit ce fichier « absent du
     dépôt » : c'est faux, il est dans la prod ecb654f141 (`supabase/migrations/20261204300000_ln_mail_adressen_ok_revoke.sql`) ; T7 et T16 l'ajoutent. Rouge
     préexistant de la prod, à régler une fois dans l'intégration (condition 7 de M3).
  4. Le compteur `glocken` du passage compte aussi les Sammelmeldungen et Hinweis still (écart déclaré, décision 23).
- **Porte visuelle — NON** (12 captures `t6b/`, regardées : `390px-hell-simuliert`, `1280px-dunkel-offen`) :
  (a) **police à empattements** (Times) sur toutes les captures : la scène `__tests__/browser/signal-kanal.jsx` n'est pas sous `.app-bg` (T16 a dû faire la même
  correction, 080a152112) → les captures ne montrent pas l'écran réel ; (b) en-tête repliable en pilule avec le glyphe texte « ▾/▸ »
  (`SignalKanalKarte.jsx:136`) au lieu de l'icône chevron du design system ; (c) boutons-pilules hauts (« Simulieren » pleine largeur, « Zurücksetzen »), le
  défaut même que V5 a corrigé dans T6a, la carte voisine du même Cockpit → incohérence visible ; (d) paragraphes entiers et lignes de versions en gras
  (graisse « stark » partout : 2 graisses respectées mais aucune hiérarchie). Scénario : en 390, T6a (premium) et T6b se suivent dans le Cockpit avec deux
  styles de boutons et d'en-tête différents. → à refaire (scène sous `.app-bg`, puis alignement sur la norme de visuel-6) et à recapturer.

## 13. En attente (non marqués « livrés » dans `travail/M10/ETAT.md` au moment de la relecture)
- **T8** `m10/a-t8-1204` : tête d'origin 5b7e3c8de2 (était 921d3ba3d0) ; ETAT.md : code livré @ef4faf6f4a, porte visuelle d'A9 en WIP ; contre-épreuve AN de
  `schritt-steuerung-1204-aus` rouge connue (décision 81). → en attente de la livraison d'A9.
- **T17** `m10/a-t17-eskalation-1204` : tête 857ccafce2 « WIP … porte visuelle » (code relu par A15 @78e0c249ff, §18 de relecture.md). → en attente.
- **T14** : livré à 20:15Z (ETAT.md : « T14 A3 @aad2f945c4 (fusion avec l'ancien conteneur → M40-T14F) ») → relu au §14.
- (20:31Z) T8 tête 3925dc7f30, T17 tête 2d8f4f00ef : toujours « en cours » dans ETAT.md (A9, A13) → en attente.

## 14. T14 — `m10/a-t14-1204` @aad2f945c4 (clés `netz:paie_schritt_1204`, `netz:kunde_stufe3_1204`, `netz:stufe3_vorschlag_1204` ; migrations 20261204200300, 200310, 200320) — **code GO avec remarques, NON posable tel quel (fusion M40-T14F obligatoire) ; porte visuelle NON**
Base f83366bb95 = prod ecb654f141 + T0 @2266dff1fe. Delta propre (f83366bb95 → tête) : 11 commits `M10-A3`, 0 attribution. Aucun fichier intouchable,
0 lookbehind, 0 DELETE/DROP TABLE, 0 secret, 0 cron, 0 table neuve. Minutes 03 (200300/310/320) : hors {0,1,14}. Lot sous contrôle renforcé (condition 5 de M3).
- **Corps à l'octet (vérifiés, md5 du corps sans les lignes « -- lot T14 » = corps de départ)** :
  `netz_motor_schutz` (200300) = 20261202000520 (dernier corps de la prod) + 7 lignes (`d62174de…`) ;
  `netz_motor_stufe` (200310) = 20261204200000 (T0) + 1 ligne (`e64e5cc9…`) ; `netz_geld_stufe1_verlauf` (200310) = 20261204200000 + 5 lignes (`175432f9…`).
  Inverses : 55000 sous leur clé, ordre 200320 → 200310 → 200300 → T0.
- **Paie** : aucune table de paie lue ni écrite, aucun calcul de paie changé ; ce qui change est le CLASSEMENT des étapes (paie par Ablauf → paie par étape) pour le
  NIVEAU du moteur. Sans la clé T0 AN, 200300 n'a aucun effet (garde ajoutée par A3). Étapes Lohn gardées ≤ 1 : les 31 de l'analyse Verteilung + `material_verlust#5` ;
  **décision 30 respectée** (`neueinstellung#1/#3` et `material_verlust#5` restent paie : `netz-paie-schritt-1204-pglite.test.js:52-55, 180-183`). Le « Zurücksetzen »
  ne passe plus par `netz_steuerung_zurueck` (qui remettrait Lohn à 0 et le défaut global à 1) : bonne correction, banc ⑤ à garder.
- **Paire AUS rejouée** : `netz-stufe3-vorschlag-1204-aus` vert sur la branche ; copié sur la prod nue ecb654f141 (avec le module de clé `stufe3Vorschlag.js`) :
  les 8 rendus AUS × 4 formes d'AUS et « an sans tagesbericht:netz » **verts** (md5 de la prod), la contre-épreuve AN **rouge** (carte absente). Remarque : tout tient
  dans UN seul `it` (AUS et contre-épreuve mêlés), et la dernière assertion compare seulement une LONGUEUR après retrait de la carte
  (`netz-stufe3-vorschlag-1204-aus.test.jsx:27`), pas un md5 : à durcir (md5) — même force que les autres lots.
- **Bancs rejoués** : légers (carte, aus, netz-p4/p6/paie-7/l5b, gardes hf-ios ; 8 fichiers) **105/105 UTC, 105/105 Berlin** ; `netz-paie-schritt-1204-pglite` **11/11, 11/11** ;
  `netz-stufe3-vorschlag-1204-pglite` **9/9, 9/9** ; `netz-stufe3-vorschlag-1204-browser` **1/1, 1/1** ; **les 13 voisins que l'agent n'avait PAS joués en UTC, rejoués ici en UTC
  ET Berlin, tous verts** : netz-geld-stufe1 17, netz-echt-alles 38, -anwenden 21, -fortsetzen 13, netz-motor-1201 10, -2 11, -3 9, netz-reglage-schutz 11,
  netz-schutz-erweitert 14, netz-steuerung-1201 7, -4 10, netz-zwilling-gleichlauf-1201 23, zwilling-signal-schwelle-gleich 10 ; vertretung-pglite 24/24 (liste avec 300000) ;
  t12-etat-cible 6/6 ; `db-manifest vergleich` **0 écart** (2 587 acceptés). La réserve « voisins UTC non joués » du rapport t14.md est levée.
- **Remarques bloquantes pour la POSE (pas pour le code)** :
  1. **Collision 200300** : `zw-paie-schritt-stufe3-1204` porte un AUTRE `20261204200300_netz_paie_schritt.sql` (blob d499a90086 ≠ 5a40e27c28 ici). Condition 1 de l'arbitrage
     M3 (« un numéro = un fichier ») : la branche du lot ne part jamais en pose ; seule la fusion M40-T14F part.
  2. **200310 contredit l'arbitrage et la décision 25** : M3 (condition 2) et M10 (décision 25) libèrent `kunde` par T0-bis SUR PLACE dans 200000 et RETIRENT 200310 ;
     le lot la porte encore (kunde à part, clé `netz:kunde_stufe3_1204`). Et 200320 appelle `netz_kunde_stufe3_tx/_geld` (dans `netz_stufe3_grund`) : greffé sans 200310,
     il lève 42883 à l'appel. Scénario : M40-T14F retire 200310 mais oublie ces deux lignes → « Vorschlag laden » tombe en erreur dès la clé AN. A3 le dit lui-même
     (t14.md § Fusion) : à vérifier sur la branche fusionnée.
  3. **T0-bis absent partout** : 200000 a le même blob (f4b9034200) sur T0, T14, intégration 5 et intégration 6 → T0-bis n'est pas encore fait ; si 200000 est modifiée sur
     place après coup, le corps de `netz_motor_stufe` de 200310 (s'il survivait) effacerait T0-bis (même mécanisme que G2/T0).
  4. Question n° 2 de l'agent (jumeau plus strict que le moteur pour `kunde` : `reglerSimulation.js` plafonne encore kunde) : à faire avec T0-bis, sinon divergence
     jumeau/moteur quand kunde est libéré.
- **Porte visuelle — NON** (8 captures `t14/`, bus db04112ae1 ; regardée : `apres-stufe3-vorschlag-390-hell`) : (a) **police à empattements** (Times) : la scène n'est pas
  sous `.app-bg`, les captures ne montrent pas l'écran réel (même défaut que T6b) ; (b) **ids techniques bruts à l'écran** : « problem_baustelle · alle Gesten »,
  « abwesenheit_ersatz · Schritt 2 », « fahrzeug_schaden », « mietmaterial », « vorschuss », « Signal glocke:fz_protokoll_sehr_lang_damit_der_umbruch_geprueft_wird »
  (id de test) — pire que les translittérations de T12/T16. Scénario : la Leitung lit « abwesenheit_ersatz · Schritt 2 : Stufe 1 → 3 » sans savoir de quelle étape il
  s'agit, sur un écran qui décide des niveaux de 4 lignes d'un coup. → noms lisibles (nom de l'Ablauf, titre de l'étape) puis recapture.

## 15. T17 @0a38d4d27a — `m10/a-t17-eskalation-1204` (clé `zwilling:eskalation_verantwortung_1204`, migration 20261204201320 ; 201950 dans l'intégration 6) — **code GO avec remarques (1 condition pour la pose de l'intégration 6) ; porte visuelle NON**

Relu le 04.12, 22:00–22:40Z, par M40-R2 (mission 9). Base 4138fecc75 (prod ecb654f141 + G2), ancêtre de la tête. 3 commits relus depuis 857ccafce2 (12 au total
depuis la base, tous signés M10-A13, sans ligne d'attribution). Rapport `A/t17-eskalation.md` lu en entier ; 20 captures `captures-visuel-1204/t17-eskalation/`.

- **Balayage du delta (21 fichiers, +2 258 / −15)** : rien d'interdit (aucun fichier intouchable, pas de CSS commun, rien sur l'Istzeit) ; 0 lookbehind ; 0 DELETE ni
  TRUNCATE dans la migration (les `drop function if exists` ne sont que dans l'inverse) ; 0 secret ; pas de cron ; aucun banc existant modifié ; aucune personne, aucune
  donnée de paie (le mot « Lohn » n'apparaît qu'en classe d'Ablauf protégée). Écritures client : 3 RPC seulement (`netz_verantwortung_lesen/_anwenden/_zurueck`).
  Fichiers existants modifiés : NetzCockpit.jsx (+1 import, +1 ligne de montage, gardée par la clé), reglerSimulation.js et reglerSimulationSchnell.js (lignes
  « lot T17 » ; `verantwortungVon` rend `null` quand `@verantwortung` est absent : le jumeau d'hier), ETAT-CIBLE.json/.md, manifest-abweichungen.json. eslint : 0.
- **Numéro 201320** (décision 16) : minute 13, %15 = 13 (permis) ; un seul fichier sur ce numéro par branche ; **deux blobs différents sur origin** : 356e7614f9
  (T17, intégration 6, T15-bis) et **6ac2176eca (t1-greffe @0fa2cc880a, visuel-6 @83a565627b)** = l'ancien 201320 (avant 2d8f4f00ef, la double lecture de
  `netz_verantwortung_schalter`). Rien à faire si ces deux branches ne partent jamais en pose. Sinon, M40-T1G doit reprendre le blob 356e7614f9 à la
  fusion. Le numéro reste à confirmer par M3.
- **Corps à l'octet** : `netz_eskalation_ketten()` de 201320 sans sa ligne « -- lot T17 » = corps de 100050 (md5 91064225…, 37 lignes) ; l'inverse le rend à l'octet
  (même md5). Les 11 autres fonctions sont neuves. **201950 (intégration 6 @d79c49f6e2, blob 4c0cd85309)** : chaque corps sans ses lignes « -- lot T17 » = le dernier
  corps en vigueur dans l'ordre de pose, à l'octet : `netz_motor_ticken` = 20261204200400 (05ab7cf6…), `netz_motor_ausfuehren` = 20261202000400 (a0155bda…),
  `netz_eskalation_ketten` = **201910** (afe9a108…) ; l'inverse 201950 rend les trois mêmes md5. Les 3 lignes moteur sont **identiques à l'octet** au texte
  `MOTOR_ZEILEN` (`_verantwortung-motor.js`), aux ancres prévues ; la ligne `verantwortung_marken` de `ketten` est la même que dans 201320.
- **Décision 96** : 200800 (T6b) n'est encore que sur `m10/a-t6b-1204`. Dans l'intégration 6, 201950 est donc posé sur le corps de 20261202000400 pour `ausfuehren`, ce qui
  est juste aujourd'hui. **À la fusion de T6b, A16b doit régénérer 201950 sur le corps de 200800** (18 lignes t6b + 1 ligne T17), sinon les 18 lignes t6b sont
  effacées (§12). Le banc grep des deux marques reste à faire à ce moment-là.
- **Décision 101** : `audit-knopf-ohne-grund` sur la tête : **seuls les 3 rouges hérités** (EskalationKetteTeil.jsx:214, :238 → A1b ; NetzRegelTest.jsx:306 → A16c) ;
  **aucun dans EskalationVerantwortungKarte.jsx** (les l.189/213 signalées par M10 à 21:10Z sont corrigées par edf67546fb). Dans l'intégration 6, l'audit est vert (M10).
- **Paire AUS (rejouée)** : `zwilling-verantwortung-1204-aus` **3/3** sur la branche (UTC et Berlin). Test et fixture copiés sur la **base nue 4138fecc75** (aide
  `_eskalation-aus-render.js` identique, `cmp`) : les 2 tests AUS (4 scènes × 5 formes d'AUS, md5 et longueur) sont **verts** ; la contre-épreuve « an » est **rouge**
  (carte absente) en UTC et en Berlin. Le rouge AVANT est prouvé ici. Garde hf-ios (garde-statique + regex-ohne-lookbehind) : verte.
- **Bancs rejoués (UTC et Berlin, `--maxWorkers=1`, sous flock)** : légers (17 fichiers : aus, karte, 3 netz-cockpit-1202, 5 zwilling-*-1203,
  netz-vorschlaege-folgen-client, netz-regler-simulation, 2 netz-simulationsbericht, 2 gardes hf-ios, audit-knopf) **193/194 ×2** (le rouge = audit-knopf, hérité,
  voir ci-dessus) ; PGlite (8 fichiers : verantwortung-gleich, netz-verantwortung, netz-eskalation-1204, zwilling-eskalation-gleich, netz-zwilling-gleichlauf-1201,
  netz-motor-1201, netz-perf-1202, t12-etat-cible) **94/95 ×2** (le rouge = t12 « ETAT-CIBLE couvre chaque garde » : il manque `read_from|zwilling:eskalation_1204`,
  la clé de G2, héritée de la base ; la clé de T17 est bien listée) ; Chromium `zwilling-verantwortung-1204-browser` **4/4 ×2** ; `vite build` : **140** fichiers
  (MAX_ASSETS 140, au plafond) ; `db-manifest vergleich` **0 écart**.
- **R1 — à corriger avant la pose de l'intégration 6 (pas dans le lot)** : l'inverse de 201320 remet `netz_eskalation_ketten()` au corps de **100050** sans condition.
  Dans la chaîne de l'intégration 6, 201900 (A1, plafond `netz_eskalation_deckel`) et 201910 (A1b, « juger une fois par Ablauf ») redéfinissent `ketten` APRÈS 201320.
  Scénario : on retire T17 seul (la clé est AUS) en jouant l'inverse de 201950 (`ketten` = corps 201910), puis celui de 201320, comme le dit l'en-tête de 201950. Résultat :
  `ketten` = corps 100050, **le plafond A1 et le juge une fois par Ablauf de A1b disparaissent sans bruit**. Or ce plafond tient la limite de 1 s exigée par M3
  (pire cas mesuré 980 ms sans plafond). L'ordre inverse strict (201950 → 201910 → 201900 → 201320) est juste ; seul le retrait sélectif de T17 casse.
  Correction proposée (A16b, dans l'intégration 6) : l'inverse de 201320 ne réécrit `ketten` que si son corps courant porte encore la ligne `netz_verantwortung_marken` ;
  sinon, il la laisse telle quelle. Autre solution : refuser 55000 si le corps courant n'est ni celui de 201320 ni celui de 100050. Banc : rejeu PGlite de la chaîne
  int6 → inverse 201950 → inverse 201320 → `ketten` = corps 201910 à l'octet. Sur la base seule du lot (4138fecc75), l'inverse est juste.
- Remarques héritées (A15 §18) : porte l'ancien G1 via G2/train13 ; liste blanche non rejugée à la lecture (décision 17).

**Verdict code : GO avec remarques.** Pose : seulement par l'intégration 6, avec R1 corrigée et 201950 régénérée sur 200800 si T6b y entre (décision 96).

**Porte visuelle : NON** (20 captures regardées : 390-hell-1-zu, 390-hell-3-simuliert, 1280-dunkel-2-offen, 1280-hell-4-uebernommen, 390-dunkel-5-kette) :
- (a) **police à empattements (Times) partout** : la scène `__tests__/browser/zwilling-verantwortung.{html,jsx}` (et `_zwilling-jumeau-szene.jsx`) n'importe aucune
  feuille de style et ne pose pas `.app-bg`. Les captures ne montrent donc pas l'écran réel. C'est le même défaut qui a valu un NON à T6b et T14 : même règle ici.
- (b) **la simulation ne montre aucune différence** : sur 3-simuliert, « Gesten … 0 », « Überfällig 0 → 0 (±0) », « Glocken 0 → 0 (±0) ». La capture ne prouve pas que
  l'écran sait montrer un changement de destinataire, ce qui est sa raison d'être. → données de scène avec au moins une étape au palier Leitung, puis recapture.
- (c) hérité G2 (A1b), même carte, 5-kette : cases à cocher grises non stylées et éloignées de leur libellé, « nach … Werktagen » sur une ligne à part, « ▶ Simulieren »
  en pilule pleine largeur à côté de la pilule compacte de T17. A13 le signale lui-même ; à corriger par A1b, puis recapture des deux parties ensemble.
- Ce qui va : en-tête ►/▼, pilules à la même hauteur, sombre lisible, « Übernehmen » désactivé avec son motif (« Bitte gib einen Grund an »), « Verwerfen »/« Zurücksetzen »
  présents, version et « Gilt jetzt » à jour après Übernehmen, aucun id technique à l'écran (noms d'Ablauf et de fonction lisibles), ni emoji dans la partie T17.

## 16. T1-greffe @57a18d38b0 — `m10/a-t1-greffe-1204` (M40-T1G ; clés `netz:schritt_ende_1204` serveur (celle d'A5) + `zwilling:schritt_ende_1204` client ; migration 20261204201990) — **code GO avec remarques ; porte visuelle GO avec remarques**

Relu le 04.12, 22:30–22:55Z, par M40-R2 (mission D22 n° 1). Base int6 @974bb13f1b, ancêtre de la tête et contenue dans l'int6 actuelle (@ac3b2d06cb).
9 commits, tous signés M40-T1G, sans ligne d'attribution. Rapport `A/t1-greffe.md` lu ; 20 captures `captures-visuel-1204/T1-greffe/`.

- **Balayage (32 fichiers, +2 837 / −17)** : rien d'interdit ; 0 lookbehind ; 0 DELETE ni TRUNCATE ; 0 secret ; pas de cron ; aucune table de paie lue. Écritures client :
  3 RPC seulement (`netz_schritt_ende_lesen`, `netz_schritt_erledigt`, `netz_schritt_ende_meine`). **8 bancs existants modifiés** : seulement des listes de migrations
  (201990 en tête des « derniers corps », ou dans `ohne` des mondes qui s'arrêtent avant 201950). **Aucune assertion affaiblie** (diff relu ligne par ligne). eslint 0.
- **Numéro 201990** : minute 19, %15 = 4 (permis) ; un seul blob sur origin (le lot). Il reste à confirmer par M3.
- **Corps à l'octet (vérifiés ici)** : sans leurs lignes « -- lot T1-greffe », `netz_motor_ticken` = corps de 201950 (e87f9e93…, +4 lignes),
  `netz_motor_fakt_da` = corps de 200230 (ad1a4f52…, +3), `netz_motor_aktion_anlegen` = corps de 20261204100000 (5b57d0a5…, +1). L'inverse rend les trois mêmes md5.
  Ces trois corps sont les derniers en vigueur dans l'int6 actuelle (blobs 201950/200230/100000 identiques entre 974bb13f1b et ac3b2d06cb). Aucune branche ne les
  redéfinit après 201990 (seule exception : l'ancien conteneur `zw-schritt-ende-1204`, 200410, jamais posé). T6b (200800) ne touche que `ausfuehren` : pas de conflit.
  La garde de pose refuse si A5 ou les lignes « -- lot T17 » manquent.
- **E1–E3 (D21)** : **E1** pas de redéfinition de `tagesbericht_netz_lage` : juste, une seule vérité (A5) ; `_fertig/_fertig_da` lisent `netz_schritt_ende_ketten` d'A5.
  **E2** la décision 2 est dans `netz_motor_aktion_anlegen` : vérifié, c'est la porte commune au relais réel (via `ausfuehren`) et simulé (ticken) ; la ligne
  ne joue que sous `netz_schritt_ende_an()` et seulement pour `weitergeben` vers une étape absente. **E3** `netz_schritt_ende_meine()` (authenticated) :
  `where x.traeger = auth.uid()`, ni personne, ni Anlass, 42501 sans uid. Les trois écarts sont acceptables, à confirmer par M10/A16c à la fusion.
- **Droits de `netz_schritt_erledigt`** : 55000 (clé, moteur éteint, mode test), 42501 si ni porteur ni compte `leitung`, 22023 si étape inconnue. Il ferme par la porte
  existante `netz_motor_ausfuehren`, avec une ligne de journal propre. **Remarque** : le message (serveur et client) dit « oder die Geschäftsführung » alors que le test
  est `tagesbericht_ablauf_konto() = 'leitung'`. Les deux mots doivent nommer le même compte ; à aligner sur le libellé de la maison (D9/M10).
- **Ancien blob 201320** : la branche porte 6ac2176eca (celui de sa base 974bb13f1b) et ne le modifie pas. `git merge-tree` dans l'int6 actuelle : **sans conflit**,
  201320 = **356e7614f9** (le bon). → Sans danger SI seule la fusion dans l'int6 part en pose. La branche seule ne doit jamais partir. Corollaire : le rouge t12 de la
  branche (Q1 : `…verantwortung_1204` invisible à la regex dans l'ancien blob) disparaît après la fusion ; il reste celui de la clé G2 (déjà connu).
- **R2 — même mécanisme que R1 (§15), pour A16b avant la pose de l'int6** : l'inverse de **201950** remet `netz_motor_ticken` au corps de 200400 sans regarder si
  201990 est posé. Scénario : T1-greffe posé, on retire T17 seul (inverse 201950). Résultat : les 4 lignes « -- lot T1-greffe » de ticken disparaissent sans bruit, alors que
  la clé `netz:schritt_ende_1204` peut être AN. Le catalogue n'est plus lu, les étapes nées du moteur ne se ferment plus que par « Erledigt ». Correction : l'inverse
  de 201950 refuse (55000) tant que ticken porte une ligne « -- lot T1-greffe ». C'est cohérent avec la garde de pose de 201990, qui exige 201950.
- **Paires AUS (rejouées)** : client `schritt-ende-greffe-1204-aus` vert sur la branche. Sur la **base nue 974bb13f1b** : AUS **vert**, contre-épreuve AN **rouge**
  (UTC et Berlin). Moteur `netz-schritt-ende-greffe-1204-aus-pglite` : AUS vert sur la branche et sur la base. **Remarque** : sa contre-épreuve « an » est **VERTE sur la
  base aussi**, car la clé serveur est celle d'A5 et l'allumer change déjà le moteur sans la greffe. Elle prouve que la clé commande A5, pas la greffe. La preuve propre
  à la greffe est le ⓪ du PGlite du lot (rouge sur la base, selon le rapport). Rejoint Q3 : une clé serveur propre à la greffe rendrait la contre-épreuve probante.
- **Bancs rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : légers (10 fichiers : aus client, schalter, gardes hf-ios, audit-knopf, regler-simulation,
  2 simulationsbericht, verantwortung-aus, vorschlaege-folgen-client) **63/64 ×2**. Le rouge est audit-knopf, avec 8 boutons tous hérités de la base 974bb13f1b
  (EskalationKetteTeil, EskalationVerantwortungKarte avant edf67546fb, FunktionReglerKarte, VerteilungKarte), **aucun dans NetzSchrittErledigt.jsx** ; l'int6 actuelle est
  verte (décision 101). PGlite (14 fichiers : greffe, greffe-aus, schritt-ende-gleich, a16-verantwortung-motor, motor-2/3, schritt-ende A5, verantwortung-gleich,
  eskalation-ablauf, netz-verantwortung, vertretung, gleichlauf-1201, signal-weg, t12) **164/165 ×2** (le rouge est t12, Q1, voir ci-dessus). Chromium
  `schritt-ende-greffe-1204-browser` **3/3 ×2**. Build **140** (au plafond). `db-manifest vergleich` **0 écart** (3 019 acceptés).

**Verdict code : GO avec remarques.** Pose : par la fusion dans l'int6 seulement. R2 doit être corrigée par A16b. Le libellé « Geschäftsführung »/`leitung` est à aligner.

**Porte visuelle : GO avec remarques** (20 captures ; regardées : an-390-hell, an-refus-1280-dunkel, an-erledigt-390-dunkel, an-nicht-gelesen-390-hell).
La scène est sous `.app-bg` avec la vraie feuille : police de la maison, clair et sombre lisibles. Le bloc « Vom Netz gestartete Schritte » reprend les classes existantes
(tb-ablauf). Le refus est dit en mots dans un bandeau d'erreur, au-dessus de la liste. « Als erledigt eingetragen. » s'affiche et l'étape quitte la liste. « Nicht gelesen. »
n'est jamais présenté comme « rien à faire ».
- (a) `fahrgemeinschaft_ausfall · Schritt 3 von 3` : un identifiant technique à l'écran. C'est **permis par D9** (pas de nom dans le Stamm → l'id tel quel, signalé :
  Q2), donc pas de NON ici, contrairement à T12/T14 qui étaient antérieurs à D9. Mais la scène l'a VOULU (`name: "fahrgemeinschaft_ausfall"`). Il faut que M3 dise si
  cet Ablauf a vraiment un nom vide en prod ; sinon, ce cas n'arrive pas.
- (b) Deux boutons voisins : « Erledigt melden » (contour, étapes de « Meine Ablauf-Schritte ») et « Erledigt » (or plein, étapes du Netz). Leurs sens sont proches et
  leurs styles différents. Ce n'est pas bloquant, mais la Leitung devrait trancher : même mot et même poids, ou une phrase qui dit la différence.
- (c) « Nicht gelesen. » seul : il manque un « bitte später erneut » ou un bouton « Erneut lesen » (le composant ne relit qu'au montage).

## 17. Fusion T14 @9505d2bcdb — `m10/a-t14-fusion-1204` (M40-T14F ; base A3 @aad2f945c4, relue au §14 ; migrations 200300 modifiée, 200310, 200320) — **code GO avec remarques ; porte visuelle GO avec remarques**

Relu le 04.12, 22:40–23:00Z, par M40-R2 (mission D22 n° 2). Delta relu depuis aad2f945c4 (le reste a déjà été relu au §14). 13 commits, tous signés M40-T14F, sans
ligne d'attribution. La tête est contenue dans l'int6 actuelle. Rapport `A/t14-fusion.md` lu en entier.

- **Balayage du delta (11 fichiers, +388 / −13)** : rien d'interdit ; 0 lookbehind ; 0 DELETE ; 0 secret ; pas de cron ; aucune écriture client neuve. 4 bancs existants
  modifiés, et chacun en sort renforcé : la liste NEU gagne `netz_paie_schritt_leitung` ; l'AUS gagne le md5 du Cockpit sans la carte et « une seule carte » ;
  Chromium gagne `not.toMatch(/undefined|null|NaN/)` ; la scène passe sous `.app-bg`. L'ancienne assertion de longueur reste, et s'ajoute au md5.
- **Greffe (a′) `netz_paie_schritt_leitung(text)` — elle ne change AUCUN calcul de paie (vérifié ligne à ligne)** :
  - elle ne lit que `netz_schutz_klassen` (art `ablauf`, kategorie `paie`, `geaendert_von` non nul) et `tagesbericht_ablaeufe.name` ; aucune table Lohn, Urlaub, Zeitbefund
    ou Stundenzettel ; aucune écriture ; `stable` ; service_role seulement ; jamais null ;
  - son seul appel est dans `netz_motor_schutz`, ligne T14 : `if v_pe is false and not netz_paie_schritt_leitung(p_ablauf) then null; else <jugement d'hier>`. Sous la clé
    `netz:paie_schritt_1204` AUS, `v_pe` reste null : la branche `else` d'hier joue, à l'identique. Sous AN, la greffe ne fait que **remettre le jugement d'hier**
    (paie si l'Ablauf parent est classé paie) pour les étapes d'un Ablauf que la Leitung a classé paie. Elle ne peut que **garder plus d'étapes en « paie »** (≤ 1 ou
    0), jamais en libérer une. C'est le sens sûr, et cela suit le classement explicite de la Leitung ;
  - ce qui change, c'est le NIVEAU du moteur (classe de protection), pas une somme, un taux ou une heure. La condition 5 est tenue.
  - Nit : le rapprochement par nom normalisé (« modèle recréé sous le même nom ») fait correspondre `coalesce(nom, '')` = `''`. Si un Ablauf classé paie par la Leitung
    avait un nom vide, tout Ablauf inconnu ou sans nom deviendrait paie. Effet du côté sûr uniquement ; à fermer par `nullif(…, '')` lors d'une prochaine retouche.
- **Décision 87** (`geldGeste`, paramètre `kundeFrei`) : la valeur par défaut false redonne le jumeau d'hier ; `kunde_frei` n'est lu que s'il est `=== true`. Banc ⑦ :
  0 écart sous AUS ; sous AN, le jumeau n'est jamais plus strict que le moteur. L'`it.fails` documente l'égalité complète (40 gestes) et dit quand elle doit passer au
  vert (rapport §6.5) : conforme à D13. La clé kunde reste AUS, jamais avant la propriétaire.
- **D10 / D12** : 200000 n'est pas touchée (blob f4b9034200, le même dans int5, int6, A3 et la fusion) ; 200310 est gardée (ccfdf66f48, identique à A3) ; 200320 est
  inchangée (24ae8435ca). Le repli « sur place » est seulement écrit (§3), aucune branche « surplace » n'existe. ⑥b : les quatre clés AN, 200320 → 200310 sans erreur.
- **Condition 4** : tenue par la fonction auxiliaire `netz_geld_stufe1_verlauf` (corps T0 + ligne T14), pas par un corps T14 de `netz_zwilling_verlauf`. Banc ① vert,
  et rejeu à blanc sur l'int6 selon le rapport. C'est un écart à la lettre de la condition, que le rapport assume ; il reste à M3 de l'accepter (D13-3, question 3).
- **Collision 200300 (rappel §14, toujours vraie)** : 3 blobs sur origin, 5a40e27c28 (A3), d499a90086 (ancien conteneur) et **d8b835a12a (fusion = int6)**. Seule
  l'int6 part en pose ; les branches `a-t14-1204` et `zw-paie-schritt-stufe3-1204` ne partent jamais.
- **Limite ⑥ (D13-4)** : le passage qui suit la proposition n'exécute aucune action, donc la garde « aucune action Lohn » est vraie sans avoir été exercée. Il faut un
  monde avec une action Lohn candidate avant d'allumer `netz:stufe3_vorschlag_1204` (question 4 à M10).
- **Paire AUS (rejouée)** : `netz-stufe3-vorschlag-1204-aus` vert sur la branche. Copiée sur la **prod nue ecb654f141** (avec `stufe3Vorschlag.js`) : les 8 rendus md5
  × 4 formes d'AUS et « an sans tagesbericht:netz » passent, puis le test tombe sur la contre-épreuve AN (carte absente) : **AN rouge**, en UTC et en Berlin. Rappel :
  tout est dans un seul `it`, donc l'ordre des assertions fait la preuve. Il serait plus net de séparer l'AUS et la contre-épreuve en deux `it`.
- **Bancs rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : légers (14 fichiers : aus, carte, l5b, p4, p6, paie-7, regler-simulation, 2 simulationsbericht,
  3 netz-cockpit-1202, gardes hf-ios) **169/169 ×2** ; PGlite (8 fichiers : paie-schritt, stufe3-vorschlag, greffen, geld-stufe1, gleichlauf-1201, motor-1201,
  vertretung, t12) **110/110 + 1 échec attendu (`it.fails` ⑦) ×2** ; Chromium `netz-stufe3-vorschlag-1204-browser` **1/1 ×2**. Build et manifeste : non rejoués
  ici (rapport : 140 et 0 écart). La fusion est contenue dans l'int6, dont le build et le manifeste sont rejoués par l'intégrateur.

**Verdict code : GO avec remarques.** Pose : seulement par l'int6 (collision 200300). Avant l'allumage de `netz:stufe3_vorschlag_1204` : un monde ⑥ avec une action Lohn
candidate. Avant `netz:kunde_stufe3_1204` : les 40 gestes réglés, et la propriétaire.

**Porte visuelle : GO avec remarques** (8 captures avant/après ; regardées : 390-hell-nachher, 1280-dunkel-nachher). Les trois défauts du NON du §14 sont corrigés :
police de l'app (`.app-bg`), Ablauf et étape nommés par leur modèle et leur titre, Glocke par son texte (« Signal „Fahrgemeinschaft: Problem mit dem Fahrzeug“ »).
Aucun id brut, aucun undefined. 390 : pas de débordement, coupures propres.
- (a) En clair, le bouton principal « Übernehmen » est **noir plein**, alors que les autres cartes de la soirée (T17, T1-greffe) et le sombre de cette même carte ont
  l'or. Les boutons sont des rectangles arrondis à côté des pilules des autres cartes. À aligner sur la classe de bouton principal de la maison.
- (b) En 1280 sombre, la partie « Was sich in vier Wochen geändert hätte » a un fond plus clair qui déborde jusqu'au bord gauche de la carte (la bordure disparaît à
  partir de cette ligne). Un conteneur sans marge ? À regarder.
- (c) Ligne « Signal · alle Gesten: Stufe 1 — Zeile mit Kennung — nur in der Steuerung » : un signal sans nom, montré comme tel. Le motif est dit, c'est acceptable
  (D9), mais la Leitung ne sait pas de quel signal il s'agit.

## 18. T3-bis @a0759699a1 — `m10/a-t3bis-1204` (M40-T3B ; clé client `netz:signal_einmal_kanaele_1204` ; 0 migration) — **code GO avec remarques ; porte visuelle GO avec remarques (pas d'allumage avant M3)**

Relu le 04.12, 22:50–23:05Z, par M40-R2 (mission D22 n° 3). Base T3 @710b83d430 (relu au §9), qui est contenue dans l'int6. 8 commits, tous signés M40-T3B, sans
ligne d'attribution. `git merge-tree` dans l'int6 actuelle : **sans conflit**. Rapport `A/t3bis.md` lu en entier.

- **Balayage (11 fichiers, +857 / −2)** : rien d'interdit ; 0 lookbehind ; 0 migration ; 0 secret ; aucune écriture client ; aucun banc existant modifié ;
  `vorrat.js` est revenu à la base à l'octet après le rouge ⑧ de pureté (l'assertion n'a pas été touchée, l'accroche est passée dans le composant : bon choix).
  Abonnement `getQueryCache().subscribe` : seulement dans la scène de banc. eslint 0, build **140**.
- **Existants touchés (2 lignes)** :
  - `WochenVorrat.jsx:30` : `wochenvorrat = einmalVorratZu(vorratGestern, schalterAn)`. La clé est lue **à chaque appel** (pas au chargement du module) ; sous AUS,
    ou sans `todos`, la fonction rend **le même objet** que la fonction d'hier.
  - `notifications/ankunft.js:35` (décision 75) : la ligne ne joue que si une notification porte `signalEinmal.schluessel`, ce que seule **la clé de T3** pose. **Remarque** :
    ce n'est donc pas la clé de T3-bis qui la commande, mais celle de T3. Clés T3 et T3-bis AUS : identique à hier. T3 AN et T3-bis AUS : la correction de la décision 75
    s'applique déjà. C'est cohérent avec la décision 75 (corriger T3), mais à écrire dans la fiche de la clé (« vaut sous T3 »).
- **Décision 76** (`todoKennung`/`kanalKennung`) : refus du repli `x.id || x.mitarbeiter` (un NOM) et de `x.key || x.baustelle`. Seuls le `refId` exact et la clé de bloc
  `<semaine>|<n>` sont acceptés. Banc ② vert. **Aucun nom de personne ne sert de clé de rapprochement** : bon.
- **Accroches des 5 autres canaux** : NON posées, seulement proposées (§2 du rapport, une ligne chacune, à donner aux propriétaires des modules via M3). C'est la bonne
  limite. Attention, signalée par l'agent : `offeneRueckgaben` est lue aussi par GfCockpit et MaterialWaechter.
- **Trouvaille du registre** (`postfach:tankgeld|beleg` ≠ forme réelle `anfrage|beleg_fehlt`) : lecture double gardée, à M3 (D11-2).
- **Paire AUS (rejouée)** : `signal-einmal-kanaele-1204-aus` vert sur la branche. Copiée sur la **base nue 710b83d430** : ① AUS (décor + md5 de la base sous toutes les
  formes) **vert**, contre-épreuve « an » **rouge**, ② AN « Aufgabe läuft » **rouge** (UTC et Berlin). Le rouge AVANT est prouvé.
- **Bancs rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : 94 fichiers (lot ①–⑦, AUS, T3 `signal-einmal-1204` + `-aus`, `signal-register`, `vorrat`,
  `wochen-vorrat*`, `vorrat-ruhe`, `m9-vorrat-ruhe-sichtbar`, tout `notifications/__tests__`, gardes hf-ios, audit-knopf) **915/915 ×2** ; Chromium
  `signal-einmal-kanaele-1204-browser` **8/8 ×2**. Les rouges hors lot du rapport (vertretung-pglite sur la base T3, 206 ≠ 204 ; lenteur d'un banc R2) ne sont pas dans ce
  périmètre : déjà connus (D11-4).
- **Écart aux règles déclaré** : un `pkill -P <pid>` (enfants de sa propre commande) pendant la porte visuelle. C'est interdit, l'agent l'a dit lui-même, et aucun autre
  processus n'a été touché selon lui. Noté. C'est le deuxième `pkill` déclaré de la soirée (après A13 sur T17) : à rappeler dans les briefs.

**Verdict code : GO avec remarques.** Pose : APRÈS T3 (par l'int6). Fiche de clé : préciser que la décision 75 suit la clé de T3.

**Porte visuelle : GO avec remarques — la clé ne s'allume pas avant M3** (32 captures + `messungen.json` ; regardées : an-390-hell-block, an-1280-dunkel-block).
Sous AN, le fait déjà repris dans la TodoEcke n'offre plus de 2e « Als Aufgabe » mais « Aufgabe läuft · … ». C'est le but du lot, et l'écran le montre. Aucune graisse,
couleur ou débordement ajoutés par la clé (mesures de l'agent, cohérentes avec les captures).
- (a) **Statut brut à l'écran** : « Aufgabe läuft · in_arbeit », « · zugewiesen ». C'est permis par D11-1 (pas de source de libellé : laissé brut et signalé), donc pas
  de NON. Mais c'est un id technique devant l'utilisateur : la clé reste AUS tant que M3 n'a pas donné de source de libellé (question 1 du rapport).
- (b) « Aufgabe läuft · offen » : « läuft » avec un statut « offen » se contredit à la lecture. À reprendre avec le libellé du point (a).
- (c) Préexistants, que le lot n'aggrave pas : trois lignes « Tankbeleg fehlt » qu'on ne peut pas distinguer (ni date ni objet), 3–4 graisses dans la variante design,
  « Als Aufgabe » pâle dans la variante sans design → M3.
- (d) Les captures `*-block` à 390 montrent l'app sous le bloc (artefact de capture, dit par l'agent) ; les pleines pages sont propres.

## 19. T6b @4e1973552f (tête finale) — `m10/a-t6b-1204` (A14 ; clé `netz:signal_kanal_1204`) — mise à jour du §12 : **code GO avec remarques (la condition du §12 est remplie dans l'int6) ; porte visuelle NON**

Relu le 04.12, 23:00–23:15Z, par M40-R2 (D22, ordre de M40 du 22:42Z). Delta depuis e52bfed0d3 (relu au §12) : 6 commits, tous signés M10-A14, sans ligne d'attribution.
Seuls `SignalKanalKarte.jsx` (styles, icône) et 4 bancs ont changé : **aucune migration, aucune ligne SQL, aucune écriture client neuve**. eslint 0.
- **Bancs existants modifiés, sans aucun affaiblissement** : `-aus` (seul le repère de la carte change, car le style porte `font-family` au lieu de `font-weight` ; mêmes
  assertions, md5 et longueur de la page sans la carte = base, `aria-expanded="false"`) ; `-karte` (+ garde de source : jetons, LinienIcon, pas de ModulKopf, pas
  d'emoji) ; Chromium (graisses du texte et des boutons comptées à part, ≤ 2 chacune ; **police var(--jf) exigée**, refus de serif/Times ; fenêtre haute pour la capture).
  Le comptage séparé des boutons est un assouplissement apparent, mais il ajoute une borne sur les boutons qui n'existait pas : accepté.
- **Rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : aus + karte + Chromium + audit-knopf + garde hf-ios **20/20 ×2**.
- **Décision 96 — vérifiée dans l'int6 @1cea164c8e** (fusion de T6b @4e1973552f en 5a372f6d49, régénération en 8bfd9d37a7) : dans 201950,
  `netz_motor_ausfuehren` sans ses lignes « -- lot T17 » = **corps de 200800 à l'octet** (5ca270ae…), avec **18 lignes « -- lot t6b » + 1 ligne « -- lot T17 »**. ticken =
  200400 + 2 (inchangé) et ketten = 201910 + 1 (inchangé). L'inverse de 201950 rend les trois corps (200800 / 200400 / 201910) à l'octet. **La condition du §12 est levée.**
- Au passage (int6 @1cea164c8e) : **R1 (§15) corrigée** (6ae682c523 : l'inverse de 201320 ne réécrit ketten que si le corps porte encore `netz_verantwortung_marken`).
  **R2 (§16) pas encore** : l'inverse de 201950 ne refuse toujours que sous la clé T17 ; il ne vérifie pas les lignes « -- lot T1-greffe » de ticken, alors que 201990 est
  maintenant dans l'int6.
- **Décision 97 (la Ruhezeit s'applique aussi aux escalades) — vérifiée** dans 200800 (corps de `netz_motor_ausfuehren`, inchangé depuis e52bfed0d3, et le même dans l'int6) :
  pour `erinnern` au palier ≥ 3, le canal est forcé à `glocke` (jamais still, jamais digest) ; ensuite, toute `glocke` passe par `netz_signal_kanal_ruhe_bis`.
  Pendant la fenêtre, l'action prend `faellig_ab` = fin du calme et le moteur rend `wartet` : elle repart au premier passage d'après, plafonds compris.
  Le jumeau fait pareil (`signalKanal.js:134-139` `kanalGeste` : escalade → glocke → `ruheBis`), et la fiche `netz-signal-kanal-1204.md:38` le dit
  (« die Ruhezeit gilt für sie wie für… »). Nit : à l'écran, le texte de la simulation dit « Erinnerungen an die Leitung oder die Geschäftsführung läuten
  immer (nie gesammelt, nie still) ». La Leitung peut y lire « tout de suite ». Il faudrait ajouter « nach der Ruhezeit », comme dans la fiche.

**Verdict code : GO avec remarques** (celles du §12, sauf la condition 201950, désormais remplie).

**Porte visuelle : NON** (12 captures refaites ; regardées : 390px-hell-simuliert, 1280px-dunkel-offen, 390px-dunkel-zu). Les défauts de police du §12 sont corrigés :
var(--jf) sous `.app-bg`, 2 graisses, LinienIcon « glocke », boutons à `--tap`. Sombre lisible, pas de débordement à 390.
- (a) **Ids techniques bruts à l'écran** : le choix « Signal » montre chaque signal par son id (`wahl("signal", …, { text: s })`, `SignalKanalKarte.jsx:149`), et les
  versions affichent « 1 · Übernommen · **ereignis:beleg_eingang**: wie alle Signale … ». Or la maison a des sources de libellé : `GLOCKE_TEXT` (`netzVorschlaege.js:158`,
  déjà utilisé par la fusion T14 pour « Signal „Fahrgemeinschaft: …“ ») et `lesbarerName` (`netzCockpit.js:130`, règle M3 r3 « jamais l'id brut »). La voie D9
  (« aucune source → id brut ») ne s'applique donc pas. C'est le même motif que le NON de T12/T16/T14 au §14. Scénario : la Leitung choisit dans une liste de
  `ereignis:…`/`glocke:…` le canal d'un signal qu'elle ne reconnaît pas, puis lit l'historique en ids. → libellé par `GLOCKE_TEXT[typ]` puis `lesbarerName`, recapture
  de « offen » et « simuliert ».
- (b) Repliée, la carte ne montre plus d'indice d'ouverture : le chevron ▸/▾ a été retiré, il ne reste que l'icône cloche et le titre (`aria-expanded` est bien là pour les
  lecteurs d'écran). À l'œil, on ne voit pas que c'est un bouton. À comparer avec les autres cartes repliées du Cockpit (T17 garde ►/▼).
- (c) Détail : le grand récapitulatif simulé (« alle Signale: Glocke sofort · keine Ruhezeit · … → … ») est un long bloc gras de 4 lignes à 390. Il passerait mieux avec
  la flèche sur sa propre ligne. Non bloquant.

## 20. T8 @5f3ae891fe — `m10/a-t8-1204` (A9 ; clé `zwilling:schritt_steuerung_1204` serveur + client ; migration 20261204201000) — **code GO avec remarques ; porte visuelle GO avec remarques**

**SHA relu : 5f3ae891fe** (la tête qu'M10 appelle « finale », fusionnée dans l'int6 en 1cea164c8e ; base de relecture fixée par M40, D23). Si une autre tête est livrée
plus tard, seul le delta depuis 5f3ae891fe sera relu. Relu le 04.12–05.12, 23:00–23:20Z, par M40-R2. Seconde relecture indépendante : A15 avait relu @ef4faf6f4a
(relecture.md §16). Base prod ecb654f141 (ancêtre). 15 commits, tous signés M10-A9, sans ligne d'attribution. Rapport `A/t8.md` lu en entier.

- **Balayage (16 fichiers, +2 381 / −0)** : rien d'interdit ; 0 lookbehind ; 0 DELETE, 0 DROP dans la migration (les `drop function` ne sont que dans l'inverse) ; 0 secret ;
  pas de cron ; **aucun banc existant modifié** ; existant touché : `NetzSteuerung.jsx` (2 imports + 1 montage). Écritures client : 5 RPC du lot seulement. Le
  `altMap.delete` relevé par le balayage est une Map JS, pas une écriture. Écouteur `click` : seulement dans la scène de banc.
- **Migration 201000** : minute 10 (%15 = 10, permis) ; **un seul blob** (6f7a28c50e) sur les 5 branches qui la portent. **Aucune fonction existante redéfinie** :
  les 16 fonctions sont neuves, SECURITY DEFINER, `search_path ''`. Seules lesen/pruefen/anwenden/zurueck/ende sont ouvertes à `authenticated`, et chacune commence
  par `netz_schritt_steuerung_leitung()` (55000 clé AUS, puis 42501). Une ligne `tabellen_klassen` (registre, `on conflict do update`) : c'est l'enregistrement de la
  table neuve, pas une donnée métier.
- **`pruefen`** : le cœur joue dans un sous-bloc qui lève `JT801`, donc tout est annulé. Seuls JT801 et 22023 sont attrapés, toute autre erreur (PT409, 55000) remonte.
  Vérifié à la lecture, comme A15. Les écritures passent par les portes d'hier (`tagesbericht_ablauf_schreiben`, `netz_schutz_einstufen`, `netz_steuerung_anwenden`) ;
  `zurueck` fait un `update` direct de `netz_schutz_klassen` (version et trace par les déclencheurs de 000480), avec les gardes « le rang ne baisse jamais » (22023),
  « aucun niveau ne monte » (22023 `hebt_an`) et PT409.
- **Inverse** : 55000 sous la clé, et aussi **tant qu'il existe une version**. Comme il n'y a aucun DELETE, l'inverse est **définitivement bloqué dès le premier
  Übernehmen** (il faut d'abord tout « Zurücksetzen », et même alors les versions restent). C'est voulu (l'historique ne se perd pas), mais **M3 doit le savoir avant
  la pose** : après le premier usage, le retour se fait par la clé AUS, jamais par l'inverse.
- **Remarque entre lots (nouvelle) — T8 × greffe (a′) de T14 (§17)** : `netz_schutz_einstufen` (Übernehmen) et `zurueck` (`geaendert_von = v_wer`) posent
  `geaendert_von`. Or `netz_paie_schritt_leitung` (greffe a′) lit justement `geaendert_von is not null` comme « la Leitung a classé cet Ablauf paie ». Scénario : un
  Ablauf classé « paie » par l'Einstufung de départ (000480, `geaendert_von` null) est réglé puis « zurückgesetzt » par T8. Il revient à « paie », mais signé par la
  Leitung. Sous `netz:paie_schritt_1204` AN, il passe alors de « paie par étape » à « paie en entier ». C'est le **sens sûr** (plus de protection), mais un Zurücksetzen
  ne rend donc pas exactement l'état d'avant. À trancher par M10 : soit `zurueck` remet `geaendert_von` à sa valeur d'avant quand il rétablit une ligne, soit on écrit
  dans la fiche que T8 compte comme un classement de la Leitung.
- **kunde (remarque A15 n° 1, toujours vraie)** : `netz_schritt_steuerung_rang` donne Geld et Kunde au rang 2. Par cette route, kunde ne dépasse jamais 1 et ne descend
  jamais. Depuis la décision 87 (T14 libère kunde sous `netz:kunde_stufe3_1204`), T8 reste plus strict : c'est le sens sûr, à aligner quand la clé kunde s'allumera.
- **Endbedingung, chemin direct** (écart dit par A9) : `netz_steuerung_anwenden` d'hier accepte toujours un `schritt_ende` libre. Seule la carte et la RPC neuve tiennent
  la liste fermée. → M3.
- **Décision 107** (vérifiée dans l'int6 @4b225a8b98) : **seulement un renommage** `tb-schritt*` → `sst-schritt*` dans SchrittSteuerung.jsx (diff relu), l'ancre de la
  contre-épreuve AN suit, les md5 d'AUS sont inchangés, la garde styles.test n'est pas touchée. Sur la branche, `styles.test.js` ① est **rouge (14 classes tb-schritt*)** :
  c'est connu (décision 107, Q4 de T1-greffe) et corrigé dans l'int6.
- **R2 (§16)** : corrigée dans l'int6 @65a20b9e20. L'inverse de 201950 refuse (55000) tant que ticken porte « -- lot T1-greffe » ; le diff est relu et conforme.
- **Paire AUS (rejouée)** : `schritt-steuerung-1204-aus` vert sur la branche. Copiée sur la **prod nue ecb654f141** (aide `_netz-steuerung-tempo-daten.js` identique,
  `cmp`) : md5 sous toutes les formes d'AUS et « tagesbericht:netz éteint » **verts**, contre-épreuve AN **rouge**, en UTC et en Berlin.
- **Bancs rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : légers (18 fichiers : schritt-steuerung + aus, netz-steuerung + aus + echt-1202 + tempo-1204 ×3,
  schutz-einstufung-1202 ×2, schalter, audit-schirm-rendu, design.schrift-einheitlich, design.kein-backtick, gardes hf-ios, audit-knopf, styles.test) **909/910 ×2** (le
  rouge est styles.test ①, voir ci-dessus) ; PGlite `netz-schritt-steuerung-1204-pglite` + t12 **19/19 ×2** ; Chromium `schritt-steuerung-1204-browser` **3/3 ×2**.
  audit-knopf est **vert** sur la branche (aucun bouton de la carte ne refuse sans motif).

**Verdict code : GO avec remarques.** Pose : par l'int6 (décision 107 comprise). Avant la pose : M3 informé que l'inverse se bloque après le premier usage. À trancher
par M10 : `geaendert_von` au Zurücksetzen (interaction avec T14 a′). À M3 : le chemin direct `schritt_ende`.

**Porte visuelle : GO avec remarques** (24 captures `karte-*` et `avant-puces-*` ; regardées : karte-390-hell-ergebnis, karte-1280-dunkel-einstufung). La carte a son
cadre, une police et 2 graisses, les puces sont plus petites que le titre, il y a 3 variantes de bouton, et le résultat est encadré avec ses chiffres alignés. Aucun id
technique, noms inventés lisibles, sombre lisible, pas de débordement à 390. Les défauts du NON d'A15 sont corrigés.
- (a) **« von ich »** dans la ligne de version (« 2026-12-02 09:14 · von ich · Grund: … ») : c'est une faute d'allemand à l'écran, qui vient de
  `schrittSteuerung.js:313` (`von: v.von_ich ? "ich" : "Leitung"`) dans « von {von} ». → « von mir », ou « von dir » selon le ton de l'app.
- (b) À 390, la phrase « Simuliert: vier Wochen nachgespielt. Prüf den Unterschied, dann „Übernehmen“ » s'affiche sous l'introduction, **au-dessus du choix de
  l'Ablauf**, loin du résultat qu'elle commente. Elle serait mieux juste au-dessus de l'encadré « Nachgespielt ».
- (c) Le cadre parent « Steuerung des Netzes » n'a pas de style (dit par A9, hors lot pour ne pas toucher l'AUS d'hier) → passe dédiée.

## 21. T6a-bis @9c716d9f43 (+ fiche @c70338b821) — `m10/a-t6a-bis-1204` (M40-T6AB ; clés `zwilling:signal_regler_1204` (celle de T6a) + neuve `netz:material_lage_1204` ; migrations 202210, 202220) — **code GO avec remarques ; porte visuelle sans objet**

Relu le 05.12, 23:05–23:25Z, par M40-R2 (D26). Je n'ai pas écrit ce lot : la mission 8 est allée à M40-T6AB. Base int6 @d79c49f6e2 (ancêtre). Code relu sur
**9c716d9f43** ; la tête d'origin **c70338b821** n'ajoute que 3 lignes à la fiche (condition D24). 6 commits, tous signés M40-T6AB, sans ligne d'attribution. Rapport
`A/t6a-bis.md` lu en entier.

- **Balayage (21 fichiers, +1 091 / −11)** : rien d'interdit ; 0 lookbehind ; 0 DELETE ; 0 secret ; pas de cron ; 1 RPC client (`netz_signal_regler_waechter_tage`,
  lecture). 2 bancs existants modifiés, seulement dans des listes de migrations (`vertretung` NACH + 202210/202220 ; `v3-f2` : 202220 dans `ohne`, car sa garde exige
  196300 que ce monde rejoue après coup). **Aucune assertion touchée.** eslint : 0 erreur (1 avertissement préexistant, FuhrparkWaechter l. 104).
- **Les 4 gardes de FuhrparkWaechter : aucune affaiblie.** Le fichier fait toujours **107 lignes** (comme à la base). Seules 2 lignes changent de contenu : l. 14,
  un import ajouté sur la ligne d'import existante ; l. 94, `{ const r = reglerLot(lot); if (r !== lot) lot.splice(0, lot.length, ...r); }` en tête de ligne, et le reste
  de la ligne (`lotOhne60`, `sendeAlle(lot)`) est identique à l'octet. Gardes et épinglages rejoués et **verts** : k3-fuhrpark-mittel-09, ba05-tagestakt,
  fz02-fristen-glocken, vorrat-ruhe, n344, n313, agenten-r12 ×5, S134–S138, qcm-los-f1, signal-einmal (tout `fuhrpark/__tests__` y est).
- **Sous AUS, rien ne change** : `mitSeuils` rend **la même promesse** (`repository.uebersicht`) ; `seuilsVon` est null, donc `tuevGlockeStufen`, `fuehrerscheinStufe`,
  la priorité et le texte prennent la ligne d'hier, et `reglerLot` rend le même tableau (`r === lot`, aucun splice). La clé est lue à chaque appel.
- **Égalité serveur = navigateur des seuils** : `labelNach` (≤ 3e → 7, ≤ 2e → 30, ≤ 1er → 60) suit la règle de `_fz_tuev_soll` / `_fz_fs_soll`. Le jour J du TÜV
  repasse au palier 0 (map d'hier, inchangée), et le palier 0 ou « abgelaufen » n'a pas d'index dans `LABEL`, donc pas de priorité réglée : **J et abgelaufen restent
  kritisch** (côté permis aussi : `!abgelaufen && tage > 0`). La validation des réglages est stricte (3 entiers 1–180 strictement décroissants, mots de priorité connus),
  sinon null, c'est-à-dire la règle d'hier, comme au serveur. Banc ② : les VRAIS gardiens des deux côtés, à 06:00 et 00:30 de Berlin, standard + 4 réglages + 1
  invalide, contre-épreuve. Rejoué **vert**.
- **202210 et 202220** : minute 22 (%15 = 7, permis) ; **un seul blob chacun** sur origin. Aucune table, aucune fonction existante redéfinie, 0 DELETE. Inverses :
  202210 refuse 55000 tant que la clé T6a est AN (sinon le navigateur retomberait aux standards alors que le serveur garde les réglages : la garde est juste) ;
  202220 refuse 55000 tant que `netz:material_lage_1204` est AN, puis retire ses 3 fonctions.
- **`_mat_rg_positionen` = `_mat_rg_soll` (196300, le dernier corps en vigueur) à l'octet** : vérifié ici par extraction. Les 145 lignes du corps jusqu'à « continue when
  not ueber; » exclue sont **identiques**, et la déclaration aussi (`p_ruht` n'est lu qu'à la l. 251 de `_mat_rg_soll`, après la coupe). Après la coupe : 9 lignes, toutes
  « -- lot T6a-bis » (quantité due, id de la règle, `return next`). Seuls la signature et le type de retour changent. `revoke … from service_role` aussi : personne ne
  l'appelle en direct, seule la fonction definer le lit. Le banc de parité (6 instants) est vert.
- **Clé neuve `netz:material_lage_1204` : AUS.** `netz_material_lage_an()` est vrai seulement si `read_from` contient exactement « an ». ETAT-CIBLE.json : entrée 292,
  `prod: null`, `staging: null`, « RESTE AUS jusqu'au GO M3 ». La RPC demande AUSSI la clé T6a et la Leitung (55000, puis 42501).
- **D24 / Q1 (« jamais en ordre » sur une lecture tombée)** : **tenu**. Aucun écran ne lit ces deux RPC (grep : seulement les 4 fichiers fuhrpark du gardien, qui est
  invisible). La lecture du matériel rend `{gelesen: false}` dès que l'état manque ou ne se lit pas (l. 228–239), jamais « 0 cas ». La fiche @c70338b821 écrit la condition
  pour tout écran futur. Reste vrai (Q1) : pendant la session, une lecture tombée sous AN donne les standards côté navigateur et les réglages côté serveur, donc 2 cloches
  peuvent différer de priorité ou de palier jusqu'au rechargement. Accepté par D24.
- **Paire AUS (rejouée)** : `t6abis-aus` vert sur la branche. Copié sur la **base nue d79c49f6e2** (avec `reglerSeuils.js`) : AUS sous 5 formes, « les cloches
  existent » et « AN + standards = base » **verts** ; « AN + réglage → change » **rouge** (UTC et Berlin). Le rouge AVANT est prouvé.
- **Bancs rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : légers (110 fichiers : tout `fuhrpark/__tests__`, n344, n313, S134–S138, signal-einmal, vorrat-ruhe, T6a
  aus/karte/pur, gardes hf-ios, audit-knopf) **1 098/1 098 ×2** ; PGlite (8 fichiers : t6abis-seuils, t6abis-material-lage, a16-signal-regler-waechter, tuev-60-server,
  netz-signal-regler, v3-f2, vertretung, t12) **106/106 ×2**. Build et manifeste : non rejoués (rapport : 140 et 0 écart).
- **Fusion dans l'int6 actuelle** (`git merge-tree`) : **3 conflits**, tous des listes (ETAT-CIBLE.md, liste NACH de vertretung-pglite, manifest-abweichungen.json), à
  résoudre par l'intégrateur en gardant les deux côtés. Aucun conflit de code ni de migration.
- Questions ouvertes : Q2 (déverrouiller le retour de matériel = lot suivant, M10) ; Q3 (mots de priorité normal/hoch vs info/wichtig, même classe) → M3.

**Verdict code : GO avec remarques.** Pose : 200700 → 201960 → 202210 → 202220, et le front T6a + T6a-bis ensemble avant d'allumer `zwilling:signal_regler_1204`.

**Porte visuelle : sans objet.** Aucun écran neuf ni modifié. Seul le texte du palier 1 d'une cloche change sous AN quand le 1er seuil ≠ 60 (« in weniger als N Tagen »,
le texte du serveur, décision 62), et il est épinglé par le banc.

## 22. T15-bis — COMPLÈTE @40df6e7f76 (socle, S22, S57, S90, puis S70, S80 ; S15 non codé) — `m10/a-t15bis-1204` (M40-T15B puis M40-T15C ; clé `netz:signale_server_plan_1204`) — **code GO avec remarques ; porte visuelle sans objet (aucun écran) — voir §22.2 pour la tête finale**

Relu le 05.12, 23:10–23:30Z, par M40-R2 (D29). **SHA relus : socle + S22 @c6b6d1235d, S57 @3d66a642a3, S90 @18c434b6e1** (worktree sur 18c434b6e1, qui contient aussi
b1e0f1b9b9, le banc S22 « semaine ouverte ≠ semaine du jour »). La tête 9556b84b99 n'ajoute que S70 (202130) : **pas relu ici**, ce sera le prochain delta avec S80 et
S15. Base : int6 @defc9fe5ae, puis fusion de @d79c49f6e2 (6939feefd0) ; diff relu contre d79c49f6e2. 9 commits (M40-T15B ×5, M40-T15C ×4), sans ligne
d'attribution. `A/t15bis.md` n'est pas à jour pour S57/S90 (date de T15B) : ces deux parties sont relues sur la fiche `docs/schalter/netz-signale-server-plan-1204.md`,
les en-têtes de migration et les bancs.

- **Balayage (17 fichiers, +2 468 / −1)** : rien d'interdit ; 0 lookbehind ; 0 DELETE ni TRUNCATE (les `drop function` ne sont que dans les inverses) ; 0 secret ; pas
  de cron ; aucune écriture client ; **aucun écran, aucune edge touchée** ; 1 banc existant modifié, en liste seulement (`vertretung` : + 202100/202110/202120).
  `drahtT15bis.js` (S104/S105/S106) est un module pur **importé par aucun fichier de l'app** : les accroches restent à poser. eslint 0, build **140**.
- **Migrations** : 202100, 202110, 202120, une par numéro, dans la plage 202100–202190 ; minute 21, %15 = 6 (permis) ; **un seul blob par numéro** sur origin.
  Chaque inverse refuse en **55000 tant que la clé est AN**, puis rend le corps d'avant et retire les fonctions neuves de son numéro.
- **Corps redéfinis à l'octet (vérifiés ici)** :
  - `tagesbericht_netz_ereignisse_plan()` (le groupe « plan » EXISTANT que l'edge appelle) : sans ses 3 lignes « -- lot T15-bis » = **corps de 20261128900800**, son
    seul et dernier corps (e937e60b…). L'inverse 202100 le rend à l'octet. L'edge n'est pas touchée.
  - `netz_plan_server_fakten(date)` : 202110 = corps de 202100 + **1 ligne** (S57), 202120 = corps de 202110 + **1 ligne** (S90). Diff relu : seules ces lignes,
    marquées « lot T15-bis ». Les inverses 202110 et 202120 rendent respectivement 202100 (98979658…) et 202110 (b04ff1bb…) à l'octet.
- **Clé AUS = hier à l'octet** : clé absente, « aus » ou « AN », le groupe rend la réponse d'hier **avant toute lecture du plan** (banc ①, même quand `plan_wochen` est
  retirée). Le banc ⓪ du socle compare le md5 de toutes les fonctions, `app_state` et `app_config`, avec et sans la migration. Le groupe garde droits, volatilité et
  `search_path`.
- **Lecture seule** : banc ④ (S22/S57/S90), un passage clé AN ne change ni `app_state`, ni `app_config`, ni le plan. Tables lues : `plan_wochen`, `plan_bloecke`,
  `schichten`, `baustellen` (S22/D2) ; S57 ajoute `schicht_zeilen.roh` et `state:fuhrpark`/`state:verwaltung` (permis) ; S90 ajoute `state:unterkunft`.
  **Aucun champ de paie lu** (ni loyer, ni caution, ni Lohn). **Le Stamm n'est pas lu** (vérifié par grep sur les trois migrations : aucun `stammdaten`).
  - **Remarque** : le socle disait « aucune ligne de personne (`schicht_zeilen`) ». S57 lit `schicht_zeilen.roh`, c'est-à-dire les cases gemeldet / abgerechnet
    (**des NOMS de personnes**, pas des montants), Auto, maId, abMaId. S90 compare aussi des noms en minuscules (`belegungen[].name`, case du plan) pour rapprocher une
    personne sans maId. Ces noms ne sont **jamais rendus**, et les objets des faits sont `<maId>.<AAAAMMJJ>`. C'est le miroir exact du juge JS, donc pas un défaut,
    mais une lecture de données personnelles au serveur que M3 doit connaître (la liste de lecture de la fiche le dit, l. 27–29).
- **Égalité serveur = navigateur, UTC et Berlin, bord de semaine et passage été/hiver** : S22 (socle ②) sur des semaines écrites par `plan_woche_schreiben` et relues
  par le vrai chemin, aux jours dimanche/lundi, 25.10.2026, 28.03.2027, KW 53 (31.12, 03.01, 04.01), plus 400 semaines tirées au sort (③). S57 ② et S90 ② : le
  vrai chemin chaque jour de la même liste `TAGE` (mêmes bords) ; S57 ③ 400 mondes et S90 ③ 1 000 semaines tirées au sort. **Un seul écart, écrit et montré** : un
  navigateur réglé en UTC lit la fin du besoin S57 « bis T23:59:59 » à l'heure UTC et juge un permis qui expire le dernier jour. Le serveur juge à Berlin, et à Berlin
  l'égalité est stricte. S22 « semaine ouverte ≠ semaine du jour » : banc dédié b1e0f1b9b9 (décision 105).
- **D19 (sans Stamm) — repli et écarts prouvés** : S57 ③b, un cas par écart (E1 case Auto sans maId ; E2 maId absent du Stamm ; E3 même personne avec ou sans maId ;
  E4 permis d'un maId absent du Stamm), égalité stricte sur le domaine « chaque maId au Stamm ». S90 ③b : « Kein Bett » (distance depuis l'adresse du domicile, au
  Stamm) n'est **jamais** jugé au serveur ; égalité stricte sans adresse de domicile. **Sens des écarts** : E1, E2 et E3 donnent MOINS de faits au serveur. E4 donne le
  même besoin (même objet) avec un autre motif. S90 donne moins de cas. **Aucun cas où le serveur crée un fait que le navigateur n'a pas** : pas de risque de double
  sonnerie sous T3 (le point que D25 demande de surveiller pour S80). Questions à M3, écrites dans la fiche : `mitarbeiter[].id/name` pour S57, `mitarbeiter[].start` pour S90.
- **D9** : aucun texte ni écran dans cette partie. Les liens S104/S105/S106 ne nomment que des Abläufe existants. Les libellés seront jugés avec les accroches
  (catalogue edge, `netzVerbindungen.js`, `netzVorschlaege.js`), à poser **avec une porte visuelle**, et la clé reste AUS jusque-là (fiche §2).
- **Bancs (grille D29)** : 42501 pour tout compte connecté sur chaque fonction neuve (⑤ dans les trois bancs) ; aller-retour de l'inverse avec mêmes définitions au
  rejeu (⑥) ; rouge AVANT prouvé pour le socle (⓪ : 42883 et aucun fait sans la migration). **Remarque** : S57 et S90 n'ont pas de cas « monde sans la migration →
  rouge » explicite. Leur ⓪ vérifie la redéfinition à l'octet, et ② échouerait sans la migration (fonction absente), mais un `it` dédié, comme au socle, rendrait la
  preuve lisible.
- **Rejoués (UTC et Berlin, `--maxWorkers=1`, flock)** : légers (10 fichiers : t15bis-draht, a16b-t15-accroches, t15-draht, g2-netz-vorschlaege-lesbar, netz-draht-qe
  ×2, netz-vorschlaege + folgen-client, gardes hf-ios) **96/96 ×2** ; PGlite (12 fichiers : plan, s22-offene-woche, s57, s90, t15-adac-bis-spiegel,
  t15-fuehrerschein-d2, netz-d2-gruppen, vorschlaege-folgen + folgen-57, vorschlaege-rechte, vertretung, t12-etat-cible) **120/120 ×2**. Build **140**, eslint 0.

**Verdict code (partie relue) : GO avec remarques.** La clé reste AUS tant que les accroches et leur porte visuelle manquent (fiche §2), et que M3 n'a répondu ni sur
le Stamm (S57, S90) ni sur la lecture des noms du plan.

**Porte visuelle : sans objet pour cette partie** (aucun écran). Elle viendra avec les accroches de S104 à S106.

À suivre : S70 (@9556b84b99, déjà poussé), S80 (D25) et S15 (D19), relus en delta depuis 18c434b6e1.

### 22.2 T15-bis — delta jusqu'à la tête livrée @40df6e7f76 (S70 @9556b84b99, S80 @40df6e7f76 ; S15 non codé) — D30

Relu le 05.12, 23:15–23:30Z. Delta 18c434b6e1..40df6e7f76 : 2 commits M40-T15C, sans ligne d'attribution. Rapport `A/t15bis.md`, section « Suite M40-T15C », lu.
- **Balayage (13 fichiers, +1 161 / −6)** : rien d'interdit ; 0 lookbehind ; 0 DELETE ; 0 secret ; aucune écriture client ; aucun écran, aucune edge touchée. Les
  bancs « modifiés » sont ceux du lot (`_t15bis.js`, `t15bis-draht` : ajouts seulement, aucune ligne retirée) et `vertretung` (liste NACH + 202130, 202140).
- **Migrations 202100–202140** : cinq numéros dans la plage, minute 21 (%15 = 6) ; **un seul blob par numéro** sur origin (202130 0e8c6df6fd, 202140 fc0d07d5f5).
  `netz_plan_server_fakten` : 202130 = corps de 202120 + 1 ligne (S70), 202140 = corps de 202130 + 1 ligne (S80), diff relu. Les inverses 202130 et 202140 refusent en
  55000 sous AN et rendent 202120 (7c9aa9b6…) et 202130 (a109ffac…) **à l'octet** (vérifié ici). Le jeu à rebours est couvert par `_t15bis.js#rundgang` (⑥ de chaque
  banc : aller-retour, mêmes définitions au rejeu).
- **S70** : `plan:fahrt_nach_planaenderung`, objet = id du covoiturage ; lit le plan et `state:fahrgemeinschaft`, ni Stamm ni paie. ② chemin réel sur la liste de jours
  aux bords (dimanche/lundi, hiver, été, KW 53) ; **③ 1 000 semaines × covoiturages tirées au sort = `fahrtNachPlanaenderungListe`**. Écart écrit : un covoiturage
  sans id (clé « chantier|jour ») n'a pas d'objet, il n'est pas rendu (moins de faits au serveur).
- **S80 (D25)** : **source (a) seule** (signalements « nicht erhalten » ouverts de `state:material`). La fonction S80 ne lit que `state:material` : les tables du plan
  qu'on voit dans 202140 appartiennent au corps de `netz_plan_server_fakten` (partie S22). « Stammdaten » y désigne le **catalogue de matériel** (23 articles, id et
  nom), pas le Stamm du personnel. Ni prix, ni paie. Objet `<état>.<id du signalement>` (« josan » pour « »), lien **S108 → material_verlust**. ③ 1 000 magasins tirés
  au sort = `materialNichtErhaltenQuelle`.
  - **Écart (b) `materialEngpass` prouvé** : ③b, le plan change sans que les faits S80 changent, et aucun objet « engpass ».
  - **Changement d'état prouvé, avec le risque de double S108** : ②b (PGlite) montre que l'état passe de `eigentum_ungemessen` à `fremd` → **le navigateur garde
    la même clé** (`s1-ne-t15c-unge#art-weste`), **le serveur rend un objet neuf** (`fremd.ne-t15c-unge`), puis revient à l'ancien au rollback. Ensuite, `t15bis-draht`
    « S108 · D25 » montre, avec un dossier `material_verlust` ouvert sur l'ancien objet, que l'ancien objet ne donne rien et que **le nouvel objet donne un second
    « starten »**. **C'est le seul endroit du lot où le serveur crée un fait que le navigateur n'a pas en double.** Sous T3 (une seule sonnerie), c'est un risque
    réel de double proposition S108 au premier changement d'état. → **M10 (question 3 du rapport)** : soit accepter l'écart, soit faire reconnaître le dossier
    par l'id seul dans `netzLauf.js#laeuft` (fichier de l'intégration). **Tant que M10 n'a pas tranché, la clé ne doit pas passer AN avec S108 accroché.**
- **S90** : inchangé depuis 18c434b6e1. **Seul « andere_baustelle » est jugé au serveur** ; « Kein Bett » (distance depuis le domicile, au Stamm) reste au navigateur
  (③b), comme au §22.
- **S15 non codé — justification D19 vérifiée** dans `src/modules/datencenter/deckungLage.js` : `personVon(e, mitarbeiter)` (l. 110) cherche la personne de chaque
  vacation dans l'effectif du Stamm ; `funktionenVon(ma, maFunktionen)` (l. 142) en lit les fonctions ; l. 165, `fehlendeQuellen.push("app:stammdaten")` sans
  `mitarbeiter`, et l. 168, la lage rend `faelle: null`, c'est-à-dire **rien n'est jugé** ; l. 170, `dokumentRegel(stammdaten)` lit le régime des pièces au Stamm.
  Sous D19, un portage serveur ne jugerait aucune vacation. Le refus de coder est juste, et la question à M3 (`id`, `name`, `funktionen`, `dokumentRegel`) est la bonne.
- **Fusion de l'int6 (6939feefd0)** : c'est bien un **merge** (parents c6b6d1235d et d79c49f6e2), sans rebase. Hors `travail/`, ses changements par rapport à
  d79c49f6e2 sont **exactement** ceux du lot (defc9fe5ae → c6b6d1235d), ligne pour ligne, sauf `vertretung-pglite` : seul conflit, une liste résolue en gardant les
  deux (+ 202100 à côté de 300000 de l'int6).
- **Décision 60 (diff proposé, pas posé)** : relu. Le principe tient (une clé de permis `fs|<maId>` sous `fuhrpark:fuehrerschein_d2_1204`, AUS = hier), mais
  il touche `netzVorschlaege.js` et `netzLauf.js`, des fichiers de l'intégration : à poser par A16c/M3 **avec son banc** (S103 puis S54 sur le même maId → un seul
  « starten »). Rien à juger dans ce lot.
- **Rejoués sur 40df6e7f76 (UTC et Berlin, `--maxWorkers=1`, flock)** : PGlite (15 fichiers : **tout `m10-t15bis`** = plan, draht, s22-offene-woche, s57, s70, s80,
  s90 ; t15-adac-bis-spiegel, t15-fuehrerschein-d2, netz-d2-gruppen, vorschlaege-folgen + 57, vorschlaege-rechte, vertretung, t12-etat-cible) **150/150 ×2** ;
  légers (9 fichiers : a16b-t15-accroches, t15-draht, g2-netz-vorschlaege-lesbar, netz-draht-qe ×2, netz-vorschlaege + folgen-client, gardes hf-ios) **86/86 ×2** ;
  build **140** ; eslint 0. Les modules voisins (fahrgemeinschaft, material) ne sont pas rejoués : le lot n'y change aucun fichier (`src` ne change que dans
  `drahtT15bis.js`).

**Verdict code (lot complet) : GO avec remarques.** Toutes les migrations du lot (202100–202140) sont conformes à la grille. La clé `netz:signale_server_plan_1204`
reste **AUS** tant que : ① les accroches de S104 à S108 et leur porte visuelle manquent (fiche §2) ; ② M10 n'a pas tranché le double S108 (D25) ; ③ M3 n'a pas répondu
sur la lecture des noms du plan (S57/S90) ni sur le Stamm (S57/S90/S15).

**Porte visuelle : sans objet** (aucun écran dans le lot). Elle viendra avec les accroches.

## §23 — Corrections M40-V16 : T16 porte visuelle @e1e8c9b2ca et T12 libellés (décision 95) @4e5bf215a0 (D31)

### Grille commune
- **Deltas** : T16 d3f78dd6e8..e1e8c9b2ca (4 commits `M40-V16`), T12 fc01fd03f8..4e5bf215a0 (3 commits `M40-V16`). **0 attribution**, 0 migration, 0 inverse,
  0 écriture client, 0 intouchable, 0 lookbehind, aucun secret ni nom de personne (balayage `scan.sh`). Présentation et libellés seulement.
- **AUS à l'octet** : aucun fichier AUS touché (fixtures `zwilling-verteilung-1204-aus.json`, `zwilling-kette-fusion-1204-aus.json`, `_verteilung-aus-faelle.js` et
  les deux bancs AUS ont le **même blob** avant et après chaque delta). Les md5 viennent de la base prod ecb654f141 ; le banc AUS de T16 contient déjà sa
  contre-épreuve AN (≠ sous AN, = une fois la carte retirée). Bancs AUS verts sur les deux têtes, UTC et Berlin.
- **Fusion dans l'int6 actuelle (9bf47d3f5c)** : les deux têtes y sont **déjà ancêtres** (refusions eff9abe0ff pour T12 et 0a3ab6e2d4 pour T16) ; `merge-tree`
  propre, **0 conflit**. Fichiers du delta identiques dans l'int6, sauf : `VerteilungKarte.jsx` (+4/−4, **décision 101** : `title` de motif sur `kopfKnopf`) et
  `KetteFusionKarte.jsx` (carte premium de V5 ; `ketteName` conservé, l. 15 et 92).

### (a) T16 — porte visuelle
- **Sources des libellés (D9)** : `zwillingVerteilung.js` : nom du Stamm (`funktionen[].name`, vide ignoré), puis `ablauf_name` du serveur, puis `modelle[].name`
  déjà lus, et seulement en dernier `lesbarerName` (le repli commun du jumeau) ; Abteilung par `DROLE_LABEL` de `roles.js` (**import en lecture**, fichier non
  modifié) ; « Ausnahme sicherungsplan#2 » → « <nom de l'Ablauf> · Schritt 2 » par regex sans lookbehind. **Aucun texte métier inventé** ; les textes du lot
  (« Bleibt, wo es ist: … ») inchangés. Décision 71 rendue par le serveur de l'int6 (201980), simulée dans la scène `?int6=1` : rien côté client.
- **Carte** : icônes `LinienIcon` aria-hidden, 3 variantes de bouton, lignes au lieu de cartes à croissant, `.pa2-chip` en `--fw-text`, aucun calcul ni droit touché.
- **Remarque T16-1 (régression du delta, corrigée dans l'int6)** : sur la tête e1e8c9b2ca, `audit-knopf-ohne-grund` (S38) est **rouge** sur
  `VerteilungKarte.jsx:122` : le `kopfKnopf` neuf de V16 refuse (`!wahl.length`, `!sim.anzahl`) sans motif. Vert sur d3f78dd6e8 → introduit par V16 ;
  **corrigé dans l'int6 par la décision 101** (21c94d9e6c). Ne pas reposer la tête de lot seule.
- **Remarque T16-2 (mesure)** : `zwilling-verteilung-1204-browser` (« gestes < 1 s ») a rougi sur l'int6 dans un passage groupé de 4 fichiers Chromium :
  « 390px-dunkel: uebernehmen 1010 ms » (UTC) / 1066 ms (Berlin). Rejoué seul : **4/4 vert** (2 × UTC + 2 × Berlin) sur l'int6, vert sur la tête. Charge, pas
  le code ; marge mince — **aucune borne à relever**, à signaler à A16c.
- **Remarque T16-3** : le repli `lesbarerName` reste une translitération possible (« Fuehrerschein … ») pour un id absent du Stamm et des modèles. La scène
  couvre 100 % (le banc visuel vérifie « 0 nom translittéré ») ; en prod, cela dépend de la complétude du Stamm, comme pour entlastung.js / qvLesen.js.
- **Captures regardées** (`captures-visuel-1204/T16/`, 40 PNG + protocoles 172 → 0) : liste-offen APRÈS 1280 sombre, liste APRÈS 390 clair. Réelles sous `.app-bg`,
  libellés lisibles (« Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung », « Abteilung Projektmanager », « Ausnahme Sicherungsplan: … · Schritt 2 »), cadenas sur
  les 3 étapes de paie et les 2 Vier-Augen, 0 débordement en 390. Seul défaut vu : une **rupture de teinte du fond** à environ une hauteur d'écran (≈ 880 px)
  dans la capture pleine page sombre 1280 — effet du fond fixe de `.app-bg` en capture `fullPage`, pas de la carte (le même trait existe sur T12 ci-dessous).
- **Bancs** (UTC et Berlin, `--maxWorkers=1`, flock) : tête e1e8c9b2ca — aus + karte + 5 gardes (hf-ios ×2, audit-knopf, design.klassen-existieren,
  kein-backtick) **84/85 ×2** (le rouge = T16-1) ; Chromium (browser + visuel) **2/2 ×2**. Build **140**, eslint 0 (4 fichiers).

**Verdict T16 : code GO avec remarques** (T16-1 corrigée dans l'int6 ; poser par l'int6 seulement) — **visuel GO avec remarques** (T16-2, T16-3).

### (b) T12 — libellés de la décision 95
- `ketteName(code)` (zwillingKetteFusion.js) : le titre que l'app montre déjà (`AUFGABEN_KETTE_TEXT[code].titel`), repli `lesbarerName`. Les 8 titres existent
  dans le catalogue (« TÜV-Erneuerung », « Führerschein-Erneuerung », « Ersatz für die betroffenen Schichten », « Audit-Probe als Kette », « Neue Baustelle aus
  dem Auftrag », « Aufnahme einer Person », « Erneuerung eines Nachweises », « Material zurück oder Ersatz ») ; **rien d'inventé**. Repli seulement pour
  `abwesenheit` et `baustellenende` → « Abwesenheit », « Baustellenende » (mots allemands justes, pas de translitération).
- Scène : noms E1 (fixture staging lecture seule) au lieu des ids ; repli `m.id`. Attentes AN : « Neuer Auftrag » → « Neue Baustelle aus dem Auftrag », même
  `toContain` (principe 65/79) ; garde Chromium ajoutée `not.toContain` « Tuev », « Fuehrerschein », « Material Qr », « Rueckgabe », « Ersatz Schichten »,
  « Audit Probe ». **Aucun id translittéré restant** dans la capture APRÈS.
- **Captures regardées** : `T12/ids-fusion-ergebnis-nachher-1280-dunkel.png` (prise sur la fusion int6 + T12 : carte de V5 + libellés) — « Kette führt aus :
  TÜV-Erneuerung, Ersatz für die betroffenen Schichten », « Führerschein-Erneuerung, … », « Neue Baustelle aus dem Auftrag », « Aufnahme einer Person » ;
  même rupture de teinte de fond vers 880 px (voir T16).
- **Remarque T12-1 (héritée)** : `audit-knopf-ohne-grund` rouge sur la tête 4e5bf215a0 : `NetzRegelTest.jsx:301`, **identique sur la base fc01fd03f8**, non touché
  par le delta ; vert dans l'int6 (le bouton y a son `title`).
- **Bancs** (UTC et Berlin, flock) : tête 4e5bf215a0 — aus + pur + carte + 5 gardes **134/135 ×2** (le rouge = T12-1) ; Chromium de la carte **2/2 ×2**.
  Build **140**, eslint 0 (3 fichiers).

**Verdict T12 : code GO** (rouge hérité seulement) — **visuel GO**.

### Sur l'int6 9bf47d3f5c (état réellement posé)
Bancs AUS + lot T12 + lot T16 + `netz-verteilung-1204-pglite` + 5 gardes : **155/155 ×2** (audit-knopf vert). Chromium (kette-fusion, verteilung browser + visuel,
`visuel-6-browser`) : **7/8 ×2** en passage groupé, le rouge = T16-2 ; rejoué seul vert ×4.

## §24 — Porte visuelle T6b par M40-V6B : `m10/a-t6b-1204` @5c42bad210 → **tête finale @1002e19c24** (D33 compris) — relecture M40-RC (D34) — **code GO ; porte visuelle GO, avec remarques**

Relecteur : **M40-RC**, qui n'a jamais touché T6b. Lecture et bancs seulement.
- Delta relu : 4e1973552f → 1002e19c24, soit 4 commits, tous signés M40-V6B, sans aucune ligne d'attribution. Il comprend 5c42bad210 (passe R2 §19) et le delta D33 : ba275ea8e9, 53787c88ea et 1002e19c24 (fiche).
- 9 fichiers, +115 / −14. Aucune migration, aucun SQL, aucun calcul, aucune donnée.

### 24.1 Grille de D34
| point | constat | verdict |
|---|---|---|
| Présentation seule, sous la clé AN | La carte n'est montée que sous `netz:signal_kanal_1204` (`NetzCockpit.jsx:386`, avec la Steuerung et le droit de réglage). Le changement porte sur les libellés, le chevron et la mise en ligne du récapitulatif. `kanalVersionZeilen(antwort, wort = signalWort)` garde le défaut d'hier. Le seul changement hors de la carte est `export { EREIGNIS_TEXT };`, une ligne : la table et la déclaration restent à l'octet de la base (diff vide hors cette ligne). | OK |
| AUS à l'octet | `netz-signal-kanal-1204-aus` (md5 contre l'empreinte de la base) passe à 7/7 **sur la base 4e1973552f** et à 7/7 sur la tête, en UTC et à Berlin. | OK |
| Ordre des libellés | `signalName` : GLOCKE_TEXT[typ].ereignis (`glocke:*`), puis EREIGNIS_TEXT[typ] (`ereignis:<groupe>:<fait>`), puis `lesbarerName`. Si `lesbarerName` rend EIN_ABLAUF, l'id s'affiche tel quel et porte `data-kanal-roh` (D9). La valeur envoyée reste l'id (`option value`). Aucun texte métier inventé. | OK |
| Plus d'id brut là où une source existe (NON de R2 §19, `SignalKanalKarte.jsx:149`) | Le choix « Signal », la phrase du récapitulatif et les lignes de versions passent tous par `signalName`. Chromium vérifie qu'aucune chaîne `sorte:typ` n'apparaît en clair dans la carte, à chaque état et dans la liste ouverte. | OK |
| Chevron LinienIcon | Diff du hunk contre bb0816939a (M11) : **identique à l'octet**. Mieux, le fichier `LinienIcon.jsx` entier a le même md5 que dans bb0816939a (df4958617f…), donc la fusion avec M11 est sans conflit. Le tracé `m9 6 6 6-6 6` est mesuré dans Chromium, ainsi que la rotation de 90° à l'ouverture. | OK |
| Récapitulatif simulé sur 3 lignes à 390 | La grille `satz` montre avant / → / après. Chromium mesure que la flèche est seule sur sa ligne : `pfeil.oben ≥ vorher.unten` et `nachher.oben ≥ pfeil.unten`. Vu sur 390px-hell-simuliert. | OK |
| Les 12 captures | Elles sont réelles (PNG du banc Chromium) et la scène est sous `.app-bg` (`signal-kanal.jsx:68`). Elles couvrent 390/1280 × hell/dunkel × zu/offen/simuliert, plus 4 captures de la liste « Signal » ouverte (D33). Vues à l'œil : chevron à droite, puis tourné ; « AU-Bescheinigung eingegangen », « HU/TÜV fällig », « Beleg Eingang » ; aucun id ; police de la maison, 2 graisses, pas de défilement horizontal. | OK |
| merge-tree dans l'int6 actuelle | L'int6 `origin/m10/a-integration-6-1204` @230e947068 **contient déjà** la tête 1002e19c24 (refusion M10-A16c), et `merge-tree` est trivial. 8 des 9 fichiers sont identiques à l'octet entre T6b et l'int6. `netzVorschlaege.js` diffère seulement par les lignes de l'int6 dans la table (`adac_faellig`, groupe `material`), et l'export de V6B y est présent une seule fois. | OK |
| Intouchables, lookbehind, lint | Aucun intouchable (LinienIcon.jsx est un fichier partagé, pas du CSS commun). 0 lookbehind. eslint des fichiers JS/JSX touchés : 0. Build : 140 assets. | OK |

### 24.2 Bancs (M40-RC, `--maxWorkers=1`, sous `flock`)
| banc | UTC | Berlin |
|---|---|---|
| aus + karte + pur `netz-signal-kanal-1204` + `audit-knopf-ohne-grund` (tête) | 29/29 | 29/29 |
| AUS md5 sur la **base** 4e1973552f | 7/7 | 7/7 |
| 24 fichiers de banc qui importent `netzVorschlaege` (tête) | 244/244 | 244/244 |
| Chromium `-browser` (12 situations + liste) sur la tête | 1/1 vert | 1/1 vert |
| **Contre-épreuve** : banc Chromium et scène de la tête, sur la carte de la base | **rouge** (32 fautes : ids bruts `ereignis:…`, pas de chevron, chevron non tourné, liste « Signal » en ids, flèche) | **rouge**, idem |
| Build (adresses factices) | 140 assets | — |

### 24.3 Remarques (aucune bloquante)
1. Le hunk LinienIcon repris de M11 apporte aussi `info` et `plus`, que T6b n'utilise pas. Ils sont à l'octet de bb0816939a, donc il n'y a pas de doublon à la fusion M11. C'était le prix d'un hunk identique.
2. Un signal sans source passe par `lesbarerName`, sans umlaut et avec une majuscule à chaque mot (« Beleg Eingang » pour `ereignis:beleg_eingang`, qui n'a pas de groupe dans EREIGNIS_TEXT). La grille l'admet. Le repli « Tuev Faellig » ne sert plus qu'à la sorte inventée `frist:` du banc karte, qui n'est pas une sorte du catalogue.
3. Les libellés en double (Q2 de V6B) ne sont pas distingués. Le cas n'est pas rencontré, et la limite est écrite dans la fiche.
4. Les captures « simuliert » n'ont pas été refaites après D33. C'est justifié : aucun libellé `ereignis:<groupe>:…` n'y apparaît, et les versions montrent « Beleg Eingang », qui ne change pas avec D33.
5. Le nit de R2 §19 (« … läuten immer », sans « nach der Ruhezeit », `KANAL_TEXT.annahme`) n'est pas touché, parce que c'est un texte métier. Il reste à M10 ou M3.
6. La scène Chromium pose `html,body{font-family:var(--jf)}` comme `index.html`. Cela ne touche que la scène de banc, pas l'app.

## int5 finale — mission 13 (D32) : `m10/a-integration-5-1204` @f30288e3ac contre @9b19dfedec

Relecteur indépendant (je n'ai pas écrit l'int5). Sources lues : A/integration-4.md §12–12.1, ligne int5 de M3/POSE-DEUX-COMPTES-1204.md, décisions 82 et 101.

### Le delta
- **Premier parent** : 2 fusions de prod (e3fc606171 ← 6e93260ea5, 5482cddbb3 ← 24e94a47d2) + 3 commits `M10-A1b` : 4e671b665c (EskalationKetteTeil.jsx seul),
  feed347db4 (201910 + banc), f30288e3ac (banc seul). **0 attribution.** Tout le reste du delta (styles.js, styles/*, ln, projekte, ZentraleBand, enteteModell,
  _patchStand, drehbuch…) vient **uniquement** des prods (voir fusions). Aucun DELETE, aucune écriture client, aucune donnée de paie lue (les mots « paie » de 201910
  sont les motifs du juge), aucun lookbehind dans src.
- **Fusions des prods intermédiaires** : 98020ad431 (b0470d0c47), 9b19dfedec (9011ce845a), e3fc606171 (6e93260ea5), 5482cddbb3 (24e94a47d2) sont de **vrais merges**
  (2 parents, prod en second) ; pour chacun, `git merge-tree --write-tree <p1> <p2>` rend **exactement l'arbre du commit** : rien d'autre que la prod et le lot, aucune
  résolution cachée. `origin/main` est contenue dans la tête.

### 201910 (décision 82) — équivalence avec le juge 100040
- **Corps** : `netz_eskalation_ketten` de 201910 sans les lignes « -- lot A1b » = corps de 201900 **à l'octet** (md5 f1c7e6c2…, 47 lignes) ; donc toute ligne ajoutée
  ou changée est marquée. L'inverse rend ce même corps (même md5) et **refuse 55000** sous `zwilling:eskalation_1204` = an. Minute 19 (%15 = 4). Une seule
  version vaut pour la pose (blob 11a631ab65, int5 = int6) ; l'ancienne (a35f9cdcdb, d'avant la décision 82) reste sur 4 branches de lot (t1-greffe, t6a-bis,
  t15bis, visuel-6) : elles posent via l'int6, jamais seules.
- **Garde md5** : je recalcule le md5 du corps (`$$…$$`) du juge dans 20261204100040 = `b57f495a…` et de `netz_schutz_wortliste` dans 000480 = `eea23101…` : ce sont
  les valeurs de la garde. Aucune migration plus récente, sur aucune branche origin/m10/* ou m3/*, ne redéfinit l'une ou l'autre. Les autres fonctions appelées
  (`netz_motor_schutz`, `netz_schutz_klasse_von`, `netz_echt_alles_norm/lohnwort`, `netz_motor_werte`) sont appelées **telles quelles** des deux côtés : leur corps
  n'a pas à être gardé.
- **Équivalence, ligne à ligne** (100040 l. 37–121) : le juge rend null ⇔ v1 ∈ {null, frei} (l. 109–111, 116, 120) ∧ v2 = frei (v_frei null, l. 68, 119–120) ∧ v3 null
  (l. 76–105 : paie l. 76/79–81, liste l. 76/84, geld/kunde l. 85–86, extra l. 88–92, zweifel l. 100–104) ∧ aucune erreur (l. 106). 201910 n'accepte que ce cas :
  mêmes expressions ; **tous les littéraux de regex et de translate du juge sont présents à l'identique** (contrôle par script : 0 manquant, 0 en plus) ; p_nr
  jamais null (filtre `^[1-8]$`) ; `v_ok` remis à faux à chaque pas ; erreur → juge ; texte introuvable → `v_ok` null → juge. Le gain ne vient que de la liste
  lue une fois.
- **« texte | replié | compact | chiffres »** : relu motif par motif dans 000480. `|` n'est ni lettre, ni espace, ni `[-/+]`. Les ancres `(^|[^a-z])` et `([^a-z]|$)`
  voient donc `|` comme un bord. Les regards arrière (`(?<!versicherungs)praemie`, `befoerderung`, `bilanz`) et avant (`ferien(?!…)`, `vertrag(?!en)`,
  `auslage(?!rung)`, `steuer(?!…te?([^a-z]|$)…)`, `kasse(?!tte)`, `zuschla[g](?!stoff)`) jugent pareil à un bord de texte et devant `|`. Les remplacements
  préalables (umlauts, `projekt_altlasten_steuer`, `bilanz_eingang`, `hu…au`) ne contiennent pas `|`. Ce qui est trouvé dans une partie l'est donc dans la
  concaténation. Le seul écart possible va dans le sens prudent : une correspondance à cheval sur `|` fait seulement appeler le juge. `coalesce(p_text, '')` : une
  partie nulle annule tout, mais alors le juge lit '' aussi.
- **Banc d'égalité (11 mondes, dont woerter, schutz_extra, ohne_klasse_von)** et **mes contre-épreuves** (copie de banc dans un worktree à part, jamais
  poussée, nettoyée) :
  - ① **60 tours aléatoires** (70 mots tirés des motifs de 000480/100040, au début, au milieu et en fin de titre, avec préfixes et suffixes des regards :
    « versicherungspraemie », « ferienwohnung », « steuert », « HU - AU », « |lohn », « a|b », « 1ohn », « geh@lt », « Œuvre »…) : `netz_eskalation_ketten()`
    avant = après **à l'octet** à chaque tour, et **91 appels du juge épargnés** (le raccourci sert) ;
  - ② **replis** : juge redéfini (md5 ≠), liste redéfinie (md5 ≠), liste vide (toujours null), liste absente, erreur dans une fonction commune → résultat = avant
    **et juge appelé autant qu'avant (9 → 9)** dans les 5 cas. **6/6 en UTC et 6/6 à Berlin.**
- **Bancs officiels sur f30288e3ac (UTC et Berlin, `--maxWorkers=1`, flock)** :
  - PGlite : eskalation-ablauf (11 mondes + inverse), deckel, netz-eskalation-1204, eskalation-gleich, vertretung, t12-etat-cible : **84/84 ×2** ;
  - légers : eskalation aus + karte, audit-knopf, m9-knopf-grund, 2 gardes hf-ios : **35/35 ×2** ;
  - Chromium eskalation : **2/2 ×2** ;
  - build **140**, eslint 0, `db-manifest vergleich` **0 écart**.

### 4ea19b7b8d et 4e671b665c (écrans)
- **4ea19b7b8d** : les deux branches `voll ? … : …` deviennent un seul bouton. `disabled` est le même (`ohneEreignis || (voll && liest)` vaut `ohneEreignis || liest`
  quand voll est vrai), `title` aussi. Le contenu est le même : icône au trait sous voll ; sinon « ▶ » puis le libellé, deux nœuds texte avant comme après.
  Le rendu ne change pas.
- **4e671b665c (décision 101)** : `title` de motif seulement quand le bouton refuse, sur les deux boutons d'EskalationKetteTeil, avec des phrases déjà présentes
  dans la carte. Aucun texte nouveau, empreintes AUS inchangées (aus vert). audit-knopf **vert** sur la tête.
- **Porte visuelle : sans objet.** Ni écran neuf ni changement d'apparence : une infobulle au survol d'un bouton qui refuse, et le même rendu.

### Remarques
- **I5-1** La garde compare le md5 de `prosrc` **en base**. Si 100040 ou 000480 ont été posées en prod avec un octet différent (fin de ligne, outil de pose), le
  raccourci ne sert jamais. Le résultat reste juste (juge appelé), mais le gain G2 disparaît. **À vérifier au staging juste après la pose :**
  `select md5(prosrc) from pg_proc where oid = 'public.netz_reglage_schutz(text,integer)'::regprocedure` → b57f495a… (et liste → eea23101…).
- **I5-2** Le banc officiel ne prouve que le repli « ohne_klasse_von ». Les 5 replis ci-dessus et l'essai aléatoire méritent d'y entrer (suggestion à A1b, non
  bloquante : je les ai prouvés ici).
- **I5-3** Deux commits de la tête portent « WIP » dans leur titre, alors que le contenu est final d'après §12.1. Cosmétique.

**Verdict code : GO** (avec remarques I5-1 à I5-3). **Verdict visuel : sans objet** (aucun écran changé à l'œil ; 4ea19b7b8d même rendu, 101 = infobulle de motif).
