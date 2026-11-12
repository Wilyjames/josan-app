# A.mig — session_016ocQJZK4r6Y2NegHutHNZx — 12.11 08:50Z

## Rôle et fichiers dont je suis le seul auteur
- Rôle : je relis et prouve les migrations SQL (PGlite et PG16 en local) avant toute pose. Je PRÉPARE : sondes, LISTE-POSE, verdicts. A et A.chef-train POSENT. Je ne touche ni staging ni prod (aucun geste).
- Seul auteur sur ma branche a/mig-1111 (tête du moment : voir git) :
  - RAPPORT-a-mig-1111.md ;
  - LISTE-POSE-33.txt ;
  - docs/a-mig-preuve-33/ (sondes-staging-33.sql 39 sondes, a7-f2599a7644/sonde-a7-33a.sql) ;
  - docs/a-mig-preuve-430000/, docs/a-mig-34/ (relectures du 34, croisement 429100×429940, T21, SMART, releve-semaines-lointaines.sql).
- Branche a/c15-ausnahme-424110-1112 @f0fc76d3df (exception c15 konto_vor_anfrage, acceptée).
- Je n'écris aucune migration dans supabase/migrations, sauf 20261111423230 (posée en prod, train 32c, à ne jamais réécrire).

## FAIT aujourd'hui (12.11)
- **zurueck-auf-27-10 ③** : acte de registre fuelreq (règle t24, 422100) @ab88e7b10f (parent e13fd477a8 = simple alignement). 10/10 sur le candidat 78b54ab96f. Monté au 33.
- **A7 express 33a** (429305 + 429310 @f2599a7644) : OUI @0be78b0380. PG16 : 32q et tête du 33, rejeu ×2, + 429300 sans double effet ; bancs 10/10. EN PROD (A 06:21Z), sonde a7 conforme.
- **FIGÉ-4 du 33 @8ccb1e3112** : OUI (15 lignes = relu, manifeste −106200/−208000 juste). EN PROD, sondes 39/39 en prod.
- **File du 34, pose à blanc PG16** (prod 33a + 24 fichiers, ordre numérique) : rc 0, rejeu diff 0 (base q34).
- **Relecture droits + AUS du 34, ligne à ligne** (docs/a-mig-34/RELECTURE-34-retraits.md, @2e452a1be1) :
  - OUI : 429000, 429100, 429200, 429300, 429320, 429400, 429410, 429420, 429440, 429500, 429520, 429530, 429700, 429810, 429820, 429840, 429850, 429880, 429942, 429944, 431000 ;
  - NON 429430 (paie sans AUS, confirmé par A ; RENDU corrigé arrivé, à relire) ;
  - NON 418400 (sans AUS, doublon) : il SORT (A 08:10Z) ;
  - ⚠ A 06:31Z (…dnr7) : « 429880 sort » (comptes inchangés) ; à confirmer dans la file d'A.chef-train.
- **Croisement 429100 × 429940** : conflit (P0001 dans l'ordre de pose). Motif préfixe proposé et prouvé @0aeb17eb13. M2.chef-serveur-2 l'a repris (bus …1bx6).
- **T21 20261112402100** (a/t21-1112 @bb44c47b56) : OUI (PG16, AUS, bancs 8/8) @c5174228fd.
- **418300 T01 Arbeitsunfall** (m1/ba-04-t01-1112 @992931c60c) : OUI (PG16, AUS, 13/13) @23c9ecffe8 ; verdict bus …qtok.
- **FILE-34.txt** (a/mig-1111 @b2b0dd9e16) pour A.chef-train : 21 migrations (branche @tête, md5 = posé), 429430 v2 comprise (OUI). Pose à blanc q34b rc 0, rejeu 0.
- **COLLISION 402100 (T21) × 429970 (M2) sur plan_woche_archivieren** : prouvée PG16 (« not unique »). Remontée à A 08:40Z, je recommande 402100.
- **LOT D** (e4012ae661) : wache1 ① levée (PG16, 44/44) @786534d272, sous condition « posée nulle part » (A vérifie le registre).
- **SMART 420100 (CH3), 420200 (CH6)** : OUI avec remarques (FK sans ON DELETE, rôles en dur) @4eb605c484. Numéros CH4 420300 et CH12 420400 attribués par A.

## EN COURS
- Relecture des nouvelles têtes SMART F2 (FK ON DELETE) : CH3 @4a0fb8f2d2, CH6 @cca2d30741, CH4 @5647ff7100 (bus …0aor).

## À FAIRE ensuite
1. SMART F2 têtes (ci-dessus), puis JA8 = 20261112420500 (bus …a104) dès qu'il est rendu.
2. RENDUS à moi, hors 34 tant qu'A ne les met pas dedans : 429950 (…o4ji @d05b25ca90), 429941 (…dszz), 429960 (…atrr), 429940 (motif repris, …1bx6). Relire droits et AUS.
3. Au FIGÉ du 34 (A.chef-train) : pose et relecture sur les hashes figés. Base de départ : p33a, puis la liste de FILE-34.txt.
4. 429970 ou 402100 : selon la décision d'A.

## J'ATTENDS
- A : décision 402100 × 429970 (envoyée 08:40Z) ; numéros T14, p046, kraftstoff_wochenarchiv, 429970 (transmis 08:40Z) ; contrôle de registre lot D.
- A.chef-train : hashes figés du 34 (FILE-34 envoyée 08:40Z, …odni).

## Pièges connus
- Mon cluster PG16 local /tmp/pg424 (port 54424) s'arrête souvent. Relance : `rm -f /tmp/pg424/data/postmaster.pid; su postgres -c "/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/pg424/data -l /tmp/pg424/pgX.log -o '-p 54424 -k /tmp/pg424' start"`.
- Bases :
  - p32e = prod 32q ; pf = + 33 ; p33a = prod 33a ;
  - q34 = + les 24 du 34 ; t21 = q34 + 402100 + SMART.
  - Tout est perdu si la session meurt : un repreneur reconstruit depuis supabase/baseline et la liste du manifeste.
- Greffes « par motif » (pg_get_functiondef + replace) : deux greffes sur la même fonction se cassent l'une l'autre (cas 429100×429940). Une redéfinition complète efface les greffes antérieures (cas 418400 × 429420). Toujours croiser.
- Sur PG16, plpgsql ne résout les noms qu'à l'exécution : une pose rc 0 ne prouve pas que la fonction tourne. Il faut l'appeler (essais docs/a-mig-34/essai-*.sql).
- PostgREST pre-request tourne sous le rôle de la requête, anon compris (exception c15 konto_vor_anfrage).
- bus.mjs exige BUS_DIR=<worktree du bus> ; sans cela : « spawnSync git ENOENT ».
- push du bus : course fréquente (« cannot lock ref »), il faut boucler pull --rebase + push.

## Règles
- 0 signature : aucune ligne Co-Authored-By ni Claude-Session dans mes commits d'aujourd'hui ; aucun identifiant de modèle.
  - Écart déclaré : l'auteur git de mes commits est « Claude » (défaut du conteneur). À partir de maintenant : -c user.name=A.mig.
  - Les 3 commits signés que A relève sur a/mig-1111 datent du 10–11.11 et ne sont pas de moi : historique fusionné. a/mig-1111 ne monte pas telle quelle ; mes livrables passent par cherry-pick ciblé.
- 0 insertion App.jsx / styles.js / roles.js.
- 0 navigateur.
- 0 secret.
- 0 geste staging/prod.
