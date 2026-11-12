# A.mig — session_016ocQJZK4r6Y2NegHutHNZx — 12.11 10:11Z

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
- **COLLISION 402100 (T21) × 429970 (M2) sur plan_woche_archivieren** : prouvée PG16 (« not unique »). Décision A 08:46Z : 402100 ENTRE au 34 (ligne 22 de FILE-34 @b5127d2310), 429970 SORT.
- **LOT D** (e4012ae661) : wache1 ① levée (PG16, 44/44) @786534d272, sous condition « posée nulle part » (A vérifie le registre).
- **LOT D au 34** (A 08:40Z, registre vide staging et prod) : lignes 00a-c de FILE-34 ; pose à blanc dans l'ordre numérique, rc 0.
- **T37 402110** (a/t37-1112 @146762e693) OUI, bancs 20/20, remarques avant EIN. **T44 402130** (a/t44-1112 @3bf7bc285b) OUI, bancs 5/5. FILE-34 lignes 23-24, tête a/mig-1111 @e5f3c63d91.
- **Relectures M1 du 12.11 (09:00–09:10Z), toutes OUI sur le contenu** ; pose et rejeu PG16 sur prod 33a + FILE-34, rc 0 ; notes docs/a-mig-34/RELECTURE-*.md ; tête a/mig-1111 @f7917e19f4 :
  - 418401 H-MAT-VERLUST (m1/ba-05-mat-verlust-1112 @5f180ef696), 13/13. EN PRIORITÉ selon A : express 34b ou 34 ;
  - 418410 T04 et 418440 T11 (M1.ba-12) : texte reçu par le bus, non poussé ;
  - 418450 T06 (m1/ba-02-t06-1112 @c328204190), 8/8 ;
  - T49 (m1/t49-1112 @8776720818, fichier 418470), 15/15 ;
  - T48 (m1/ba-15-t48-1112 @9c0f76476a, fichier 418440), 14/14.
  - Numéros tranchés (A 09:07Z, NUMEROS.md @7fa45b0245) : T48 = 418470, T49 = 418500. Un message d'A de 09:05Z dit l'inverse mais est arrivé après : je suis NUMEROS.md (signalé à A 09:13Z). Les fichiers ne sont pas encore renommés : au renommage, je rejoue et je donne le md5.
- **H-MAT-VERLUST 418401 au 34** : ligne 25 de FILE-34 (@8676306d48), 28 migrations au total. OUI envoyé à A.chef-train.
- **SMART** : 420100 CH3 @4a0fb8f2d2, 420200 CH6 @def1395055, 420300 CH4 @94f5cba526 : OUI ×3, remarques levées, 1 remarque CH4 (@9e8809049f ; bus …ivgz). Numéros CH4 420300 et CH12 420400 attribués par A.

- **RENDUS hors 34 relus, tous OUI** (PG16 sur tt, bancs de branche) :
  - 429950 (@db5bffda98), après 429900, 45/45, note @eefdbce4c2 ;
  - 429940 + 429941 (@0e96bd340c), ensemble, 131/131, note @b40d426cfb ;
  - 429960 (@f90d58027c), 7/7, remarque client avant EIN, note @d23c8823c6.
- **FILE-34 + ces 5 en ordre numérique** (base n34, 33 fichiers) : rc 0, rejeu 0 @fe0fd77ef4. A décide de leur entrée.

- **Compte des déclencheurs app_state** (pour A.chef-train) : 77 → 82, liste déclencheur → migration (429000, 429810, 429820, 429840, 429850). L'acte de registre est fait.
- **5 rendus M2 → 35** (A.chef-train fige le 34 tel quel). Ils restent dans FILE-34 en O1-O5 @9ec7667b6a.
- **429440** : rien à déclarer au manifeste (UPDATE de données seul ; vergleich 0).
- **m02 rouge au 34 levé** : branche a/mig-manifest34-1112 @a453b35036. Elle ajoute « ausstehend » 402100 (9), 402110 (35), 431000 (2) ; vergleich 0, m02 2/2, autres lecteurs 62/62.

- **T48/T49 renommés** : 418470 (@e6a6d68f52, md5 a19f5aa5…, seul un commentaire change) et 418500 (@cb42e9bcfa, md5 de61d620…, identique). Rejoués : rc 0, rejeu 0. md5 donnés à A à 09:27Z.
- **Relectures de 09:24 à 09:49Z, toutes OUI** (base n28 = prod 33a + FILE-34 ; note @dbcb61b60e, docs/a-mig-34/RELECTURE-0930-M1-M2-T20-T40.md) :
  - T04 418410 : 28/28 ; T11 418440 : 13/13 ;
  - T08 418510 : 16/16 ; 418520 ba-09 : 24/24 ;
  - T38 431100/110/120 : 50/50 ;
  - T20 402120 : 5/5 ; T40 402140 : 7/7.
  - Pour le 35 : +3 déclencheurs sur app_state (82 → 85).

- **34 CLOS par A.chef-train** (28 migrations ; acte c-eventlog 78 → 82 ; m02 levé par a/mig-manifest34-1112 @a453b35036).
- **Relectures pour le 35, de 09:56 à 10:09Z, toutes OUI** (note @7fbd403745, docs/a-mig-34/RELECTURE-35-SMART-conf2-T41-T37b.md) :
  - SMART : 420100, 420200, 420300, 420500 (union @2904c9e918, NON finale), 420400 (ch12), 429930 ;
  - conf2 418430, T41 402150, T37b 402180 (chemins par déclencheur vérifiés).
  - R1 : 429930 × AUS-06, ordre d'allumage.
  - R2 : conf2 permet de copier une procuration sur une autre Schicht ; à corriger avant EIN.
  - c-eventlog au 35 : jusqu'à 82 → 87 (T08, T11, T38 R16, conf2, T41).

## EN COURS
- Rien en cours de pose. Les demandes de relecture arrivent par le bus.

## À FAIRE ensuite
1. Au FINAL de m2/smart-union-1112 : rejouer (rev.sh smart m2/smart-union-1112), comparer les md5 à la note @7fbd403745.
2. Quand M1.ba-02 aura corrigé R2 (conf2) : relire 418430 v2.
3. Toute nouvelle DEMANDE : /tmp/pg424/rv/rev.sh <tag> <branche>. Le script relance PG16 s'il le faut, pose sur n28, rejoue avec diff du catalogue, puis lance les bancs modifiés. Il reste ensuite à lire les droits et l'interrupteur.

## J'ATTENDS
- M2 : tête FINALE de l'union SMART.
- M1.ba-02 : conf2 v2 (R2).
- A.chef-train : composition du 35 (pour recompter c-eventlog).

## Pièges connus
- Mon cluster PG16 local /tmp/pg424 (port 54424) s'arrête souvent. Relance : `rm -f /tmp/pg424/data/postmaster.pid; su postgres -c "/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/pg424/data -l /tmp/pg424/pgX.log -o '-p 54424 -k /tmp/pg424' start"`.
- Bases : **n28 = prod 33a + les 28 du 34 (référence des relectures du 35)** ;
  - p32e = prod 32q ; pf = + 33 ; p33a = prod 33a ;
  - q34d = prod 33a + FILE-34 (lot D, les 21, 402100) ; tt = q34d + T37 + T44. Les autres bases ont été supprimées à 09:00Z (disque plein).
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
