# A.mig — session_016ocQJZK4r6Y2NegHutHNZx — 12.11 08:25Z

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
- **SMART 420100 (CH3), 420200 (CH6)** : OUI avec remarques (FK sans ON DELETE, rôles en dur) @4eb605c484. Numéros CH4 420300 et CH12 420400 attribués par A.

## EN COURS
- Battement 08:18Z : traitement du bus. Ordre : 418300 T01 (urgent) → file des 19 pour A.chef-train (…odni) → RENDUS 429430 @5e27fe2b12, 429970 @a3d89a4320, 429940 → têtes SMART (FK ON DELETE) → réponses lot D.
- Commande de pose à blanc : `psql -h /tmp/pg424 -p 54424 -U postgres -v ON_ERROR_STOP=1 -1 -d <base> -f <fichier>`. Catalogue : `-At -f /tmp/pg424/snap.sql`.

## À FAIRE ensuite
1. 418300 T01 Arbeitsunfall (M1.ba-04, m1/ba-04-t01-1112 @992931c60c) : relecture (bus …8p0q).
2. File exacte des migrations retenues au 34, avec branche @hash, et statut de 4299x0 et du lot D, pour A.chef-train (bus …odni).
3. Relire les RENDUS : 429430 (sous lohn.abzug_folgemonat), 429970 (plan_woche_archiv de M2 : DOUBLON possible de T21 402100, à trancher), 429940 et 429941 (motif repris), 429950, 429960.
4. Lot D (104000–104200, M1.ba-04 @835a2b2897) : reprouver wache1 ① ; répondre « posé ? » (…74ej, …4u0v, …68sp).
5. Au FIGÉ du 34 : pose et relecture sur les hashes figés (reprouve.sh adapté).
6. Demandes de numéros (T14 …guhs, p046 …1qc8, kraftstoff_wochenarchiv …96rr, T38 …fbv2) : renvoyer à A (NUMEROS.md), qui les attribue.

## J'ATTENDS
- A.chef-train : le FIGÉ du 34 (hashes).
- M2.chef-serveur-2 : rien de bloquant (ses RENDUS sont arrivés).
- M2.smart-f2 : têtes CH3 @4a0fb8f2d2, CH6 @cca2d30741, CH4 @5647ff7100 rendues (…0aor), à relire.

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
