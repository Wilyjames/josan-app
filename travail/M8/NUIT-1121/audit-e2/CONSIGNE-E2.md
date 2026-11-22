# Mesure E2 — audit M3 jwdi (lots paie/temps, du plus récent au plus ancien)

Dépôt : /home/user/josan-app (Wilyjames/josan-app). Prod = commit 3208db2310 (« v8i »).

## Règle de M3 (verbatim)
« M8 mesure chaque lot par la méthode E2 (ses bancs rejoués sur la prod), en commençant par les 198 paie/temps, du plus récent au plus ancien ; banc vert = ABSORBÉ, exception signée M3 ; rouge = lot NEUF … ; inexécutable = une ligne de constat ».

## Méthode (reprise d'un agent précédent, qui a marché)
- Ton worktree DÉTACHÉ sur 3208db2310 : `git -C /home/user/josan-app worktree add --detach /home/user/wt-e2-<NN> 3208db2310` ; node_modules : symlink vers /home/user/josan-app/node_modules.
- Récupère chaque branche par une ref temporaire : `git -C /home/user/josan-app fetch -q origin +refs/heads/<branche>:refs/e2-<NN>/<branche>`.
- Modèle de script : /tmp/claude-0/-home-user-josan-app/9f1945f4-3937-59eb-804a-fbd4f2201565/scratchpad/e2/run-branche.sh (adapte W, L, et le préfixe de ref).
  - Banc AJOUTÉ par la branche → copié tel quel. Banc MODIFIÉ → seulement le diff de la branche, appliqué sur la version prod du fichier (copier le fichier entier ramène des versions périmées : faux rouges ; si tu dois le faire, note-le).
  - `npx vitest run <fichiers> --maxWorkers=2`, timeout 900 s par lot. Remets le worktree propre entre deux lots (`git checkout -- . && git clean -fdq`).
- Si un rouge disparaît quand une clé d'interrupteur est posée à « an » en mémoire (modèle : scratchpad/e2/mit-karte.sh), c'est « déjà réécrit derrière la clé X (AUS) » : nomme la clé.
- Distingue la nature de chaque rouge : IMPORT (module/fixture absent), FORME (épingle de texte/nombre de lignes), DONNÉE D'ESSAI, LANGUE, COMPORTEMENT. Seul un rouge de COMPORTEMENT fait un LOT NEUF ; dis précisément quel chemin.
- Lot sans banc dans son diff → « inexécutable : aucun banc » (une ligne).
- Certains lots sont déjà recalés par M8 cette nuit : m6/hf-oublis-41-42* → m8/nuit-oublis-41-42-v8j-1122 ; m6/hf-homonym-* → m8/nuit-homonym-v8k-1122. Note-le sans re-mesurer en détail.

## INTERDITS (absolus)
Aucun commit, aucun push, aucune branche créée ou modifiée sur origin, aucune PR. Aucun deploy, aucune écriture en base, aucun SQL hors PGlite local, aucune migration posée. Ne touche pas main ni /home/user/bus. Aucun secret, aucun nom de personne, aucune donnée de paie réelle. Si un garde-fou refuse quelque chose, ne le contourne pas : écris-le dans ton rapport.

## Rendu
- Fichier `/tmp/claude-0/-home-user-josan-app/9f1945f4-3937-59eb-804a-fbd4f2201565/scratchpad/e2-audit/RESULTAT-<NN>.tsv`, une ligne par lot, colonnes :
  `date<TAB>branche<TAB>tete<TAB>bancs x/y<TAB>nature des rouges<TAB>VERDICT (ABSORBÉ | LOT NEUF | INEXÉCUTABLE | DÉJÀ RECALÉ | NON MESURÉ)<TAB>une phrase`
  Écris chaque ligne dès qu'un lot est mesuré (pour qu'on puisse lire l'avancement).
- Journaux dans `scratchpad/e2-audit/logs-<NN>/`.
- À la fin : retire ton worktree et tes refs temporaires, puis rends un résumé court (comptes par verdict, liste des LOTS NEUFS avec le chemin de comportement).
- Si le temps manque, mesure du plus récent au plus ancien et marque le reste NON MESURÉ.
