# C2-VITESSE-SERVEUR, lot 2 : les lectures d'un Mitarbeiter

**Branche** `c2/ma-lectures-index-1223` @ `bfee68eef29`, posée sur `c2/serveur-eins-1223` (4681f6de04e). Elle se pose APRÈS le premier jeu.

**Deux migrations, dans l'ordre**
1. `20261223640000_ma_schichten_index_1223` : les lectures d'un Mitarbeiter (state:anwesen, state:psaq, state:ln, state:antraege, app:stammdaten) prennent les cases du plan dans l'index qui existe déjà (`ma_wochen_index`, allumé en production). Avant, chaque clé relisait et redécoupait toutes les semaines. Deux colonnes de plus à `app_state_ma_zellen_stand`, remplies par la migration.
2. `20261223641000_ma_plan_sicht_vorfilter_1223` : pour une semaine de plan, seuls les Kasten qui peuvent porter la personne sont découpés.

**Mesuré au banc (PGlite, ms, avant → après)**
- state:ln 67 → 20 ; state:anwesen 103 → 50 ; state:antraege 54 → 23 ; dix clés d'un coup 402 → 253.
- découpe de 26 semaines de plan : 303 → 163.
- Bureau : rien ne change (il ne passe pas par ces fonctions).
- Pas mesuré en production ni en staging. kv_tabellen_lesen d'un Mitarbeiter : gain petit (429 → 372, dans le bruit du banc).

**Même réponse** : banc `src/__tests__/c2-ma-lectures-1223/ma-lectures-gleich-pglite.test.js` : trois comptes, douze couples (maId, nom), index à jour, périmé, absent, éteint, semaine réécrite et semaine supprimée ; aucun droit changé ; l'inverse rend les fonctions et la table à l'identique.

**À la pose**
- Avant : M1 et M2 de `docs/plan-1217/compte2/besoins/ma-lectures-1223-LECTURE.sql`. M1 : « true » partout, sinon ne pas poser.
- Si M2 montre des semaines sans index à jour : `select public.app_state_ma_zellen_nachfuellen();` (ne touche que l'index). Sans cela la réponse reste juste, seulement plus lente.
- Verrou : la table d'état de l'index, quelques millisecondes ; `lock_timeout` 5 s.

**Retour** : `supabase/rollback/20261223641000_…_inverse.sql`, puis `…640000_…_inverse.sql`. Sans migration : éteindre `ma_wochen_index` ramène l'ancien chemin de la première.

**Bancs voisins** : UTC, 333 fichiers : 4 940 verts, 4 fichiers rouges. Deux sont rouges aussi sur la base (s4-jour-de-berlin, w4-reihenfolge). Les deux autres sont des bancs de durée : b1-kosten-perf, vert rejoué ; schreibmatrix-dispomsgs, qui dépasse encore ses 20 s rejoué seul ici et passe sur la base ; ce test lit le code de l'app et n'appelle pas la base. Berlin, les 85 fichiers qui touchent ces lectures : 1 120 verts, les 2 rouges de la base.
