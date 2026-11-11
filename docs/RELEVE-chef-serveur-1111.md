# RELÈVE — M2.chef-serveur, 11.11.2026 à 18:35Z

La fenêtre est remplacée sur ordre du propriétaire, transmis par M2 à 18:31Z. Tout est poussé : aucun worktree n'a de changement ni de commit local.
Ce document décrit l'état au moment de la relève. Vérifie chaque tête avec `git ls-remote` avant d'agir.

## 1. Branches : tête et état

| Branche | Tête | État |
|---|---|---|
| m2/s-flotte-33-1111 | bf03b641da | **RENDUE pour le train 33** (bus …uhil à A.chef-train, …447c à A.mig, copie M2.train33). Tirée de la PROD ce9a01c266. Contenu : 422100, 422300, 422400 (toutes AUS) et leurs bancs, fiches, manifeste (`ausstehend` + section `jamais`). **Attend le verdict.** |
| m2/s-flotte-2-1111 | (ce fichier) | Trace. Même s-flotte, mais bâtie sur le 32b. NE PAS la rendre : fusionner la prod y donne 14 conflits d'artefacts (JOUBAR interdit). C'est s-flotte-33 qui part au 33. |
| m2/s-chantier-3-1111 | a3ce89e24d | **DANS le 32b** (verdict A …w8u2 : OUI). 421970 (table de segments, classe 'system', oracle fermé : execute à service_role seul) et 421980 (greffe par motif des 4 juges de fichiers). Ne plus rien y fusionner. |
| m2/reste32-1111 | cc99f8167e | **Fondue au 32b** par A (28b5ab611a, sans 426100). Terminée. |
| m2/zero-schicht-bestaetigen-1111 | 728df24421 | **RENDUE** (Z1 « zéro rouge en prod ») : bus …irwk à A.mig, copies …0jfa A.q-waechter et …e4ye A.chef-train. Le banc hotfix-0611-rpc-woche ④ était daté (KW46 passée) : **pas une fuite, règle du 06.11**. Le banc joue maintenant une semaine future, à deux dates ; ④bis fixe la règle. 35/35. **Attend le verdict ou l'entrée en prod.** |
| m2/s-index-04-prod-1111 | e54b7b09e7 | **RENDUE** (bus …7lg2, puis rectificatif …cb92) : banc s-index-04 sur la prod, correctif repris du 32b. 22/22. **Attend l'entrée en prod.** |
| m2/mig32-pret-1111 | 485110a83f | Morte (remplacée par reste32 et s-chantier-3). Commit de retrait des « jamais » fait. |
| m2/s-chantier-2-1111 | 5f11046bfa | Morte. Commit de retrait des « jamais » fait. |
| m2/s-chantier-1111 | 3aeb4e0d23 | Morte. Commit de retrait des « jamais » fait. |
| m2/s-lohn-freigabe-1111 | d8f109400e | 420900 (PR-lohn-c-02). Verdict A : **OUI au 33**, AUS. Rendue plus tôt ; vérifier qu'A.chef-train la prend au 33. |
| m2/schalter-an-1111 | a3a6cd0c4a | Table SCHALTER-AN-1111 de tous les interrupteurs. A seul les bascule. |

## 2. RENDUS en attente de verdict
- s-flotte-33 @bf03b641da (…uhil / …447c) : train 33.
- zero-schicht-bestaetigen @728df24421 (…irwk) : rouge de prod Z1.
- s-index-04-prod @e54b7b09e7 (…7lg2 + …cb92) : rouge de prod.

## 3. Travail exact qui reste
1. **Train 33, s-flotte** : attendre le verdict d'A.mig sur s-flotte-33.
   - Si la prod bouge : `git merge` de la prod dans m2/s-flotte-33-1111 (elle EST sur la prod, donc pas d'artefacts en conflit attendus), puis rejouer `src/__tests__/m2-s-flotte`, `lot-j-geld-sicht`, `w2/m02-manifest-rekonstruktion-pglite`, `w4/w4-reihenfolge-31-32-pglite`, `hygiene-base/c-eventlog-stand-ohne-transition-pglite` et `w4/migrationen-versionen-eindeutig`.
   - Les interrupteurs restent AUS : `kraftstoff:geld_einsatzleitung_maske`, `kraftstoff:server_eingang`, `geld_sicht.material` (109000 refusée).
   - Rouges connus, qui ne viennent PAS du wagon : `rechte/zurueck-auf-27-10-pglite` et `-main-pglite` (10 tests), identiques sur la prod nue ce9a01c266, corrigés au 32b par A.mig (PATCH-a-mig-rechte-400500-32b).
2. **JAMAIS** (verdict A …v986) : 421910, 421920, 421940, 421960 (rouvrent l'oracle), 422000, 422200 (remplacées par 422400), 426100 (sans appelant), 109000 (refusée). Elles sont toutes retirées de mes branches ; le manifeste porte `jamais` pour les 4219x0. Ne jamais les remettre.
3. **Train 33, autres OUI côté M2** : 420900 (s-lohn-freigabe), la pose combinée 424100+424110 (fichier unique pose33, côté A.mig/M2.s-droits) et 430000 (`schicht:nach_versand_streng`). Pas de geste de ma part sauf demande.
4. Ligne d'état à M2 toutes les 30 min ; pousser toutes les 15 min.

## 4. Règles et pièges appris
- **Ne jamais réécrire une migration posée.** Une migration jamais posée peut être retirée par un commit de retrait (`git rm`), jamais par réécriture de l'historique.
- **Greffer, pas recopier.** Pour toucher une fonction qu'un autre lot a corrigée, faire un `pg_get_functiondef`, un `replace` du motif exact et un `execute`. Si le motif apparaît un nombre de fois différent de 1, lever une exception. Si la greffe est déjà faite, sauter. Si la fonction n'existe pas (monde « avant » des bancs d'un autre lot), sortir sans rien faire. Exemples : 421980, 422400.
- **Ne jamais mettre un commentaire SQL dans une chaîne JSON.** Pour marquer une greffe, détecter un mot qu'elle seule ajoute.
- **Une fonction SECURITY DEFINER qui lit des blobs ne se donne PAS à authenticated** : c'est un oracle (421970, A.mig §11.22). Execute à service_role seul ; les juges DEFINER l'appellent quand même.
- **Piège du revert** : fusionner un train qui a fait un revert d'un wagon efface les fichiers de ce wagon. Après chaque fusion, vérifier que chaque fichier de `git diff <base> <wagon>` garde sa version du wagon.
- **merge-tree** : TOUJOURS `git fetch` juste avant, et vérifier le code de sortie. J'ai deux fois écrit « OK » à tort (rectificatifs …300q, …cb92).
- **Artefacts de chaîne** (docs/AUTOPILOT/…, dont JOUBAR-TABELLE) : jamais les résoudre soi-même. Si une fusion de la prod les met en conflit, annuler et monter la branche sur la prod (comme s-flotte-33).
- **c-eventlog ⑤** : chaque déclencheur ajouté sur app_state passe le compte à n+1 ET est nommé dans le banc. 32b + s-chantier-3 = 76 (trg_99_app_state_datei_vorkommen, trg_99z_app_state_stempel, trg_16_dispoprofile_fremd_fest). Après chaque fusion du train : prendre la version du train du banc, puis remettre son ajout (script `sc3-reapply.cjs` dans le scratchpad de l'ancienne fenêtre, recette dans l'historique de s-chantier-3).
- **w4 NACH_32** : une migration qui greffe sur un lot rangé dans NACH_32 (le lot L « 20261111111 ») y entre aussi.
- **Manifeste** : `ausstehend {version: [ids]}`. La liste vient du diff du banc m02 (`+ "…"`). Une clé en plus (`jamais`) est ignorée par scripts/db-manifest.mjs.
- **Bancs datés** : un banc qui appelle des RPC jugées avec `now()` sur une semaine figée devient rouge avec le temps. Construire la semaine à partir d'aujourd'hui et la jouer à deux dates. Les bancs datés sont chez A.q-waechter : le prévenir AVANT d'en prendre un.
- **Bancs de vitesse** : instables sous charge ; toujours les relancer SEULS avant de conclure (lot4-dispo-gruppe-seit, datei-vorkommen mesure).
- **vitest** dans un worktree : `ln -sf /home/user/josan-app/node_modules <wt>/node_modules`.
- **Bus** : `node bus.mjs ecrire … --corps <fichier>` (un fichier, pas du texte). BUS_DIR = un worktree de origin/coord/bus-1111.
- **Heure** : toujours `date -u` avant d'écrire une heure (une fois, je me suis trompé de 17 min).
- **Commits** : auteur M2.chef-serveur <m2-chef-serveur@local>, aucun nom de modèle, pas de Co-Authored-By ; pas de force-push, pas de PR, pas de stash, ne pas toucher main ni les branches a/* ; aucun geste en prod ou staging (A seul).
