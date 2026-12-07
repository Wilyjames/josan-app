# Consignes types de M3 à ses agents locaux (à réutiliser telles quelles en adaptant le sujet)

Principe : chaque agent reçoit un brief complet (il ne sait rien d'autre). Développeuse et relectrice sont deux agents distincts ; la relectrice reçoit le code et l'intention annoncée « à vérifier, pas à croire », jamais la conclusion de M3.

## Développeuse locale (ex. W-B, W-C)
- Worktree dédié : `git -C /home/user/josan-app worktree add -b m3/<x>-pose-<date> /home/user/wt-<x> <SHA prod>` puis `ln -s /home/user/wt-cmp/node_modules /home/user/wt-<x>/node_modules`. Travailler UNIQUEMENT là.
- Dire : le défaut (fichier:ligne, extrait), la cause supposée « vérifie toi-même », l'accord de la propriétaire.
- Étapes imposées : 1) banc ROUGE sur la prod ; 2) correctif MINIMAL, commentaire daté « <date> · M3 (<nom>) » ; 3) banc VERT ; 4) bancs voisins (grep -rl du composant / des symboles) en TZ=UTC puis TZ=Europe/Berlin, l'un après l'autre, `npx vitest run --maxWorkers=2 <fichiers>` ; tout rouge doit être montré rouge aussi sur la prod ; 5) eslint des fichiers touchés ; 6) build `VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=factice npx vite build --outDir /tmp/<x>-dist` (jamais commit dist, jamais imprimer l'env) ; 7) commit `git -c user.name=M3 -c user.email=m3@bus commit` sans Co-Authored-By ni Claude-Session, add fichier par fichier ; push de la branche seulement si M3 le dit.
- Interdits : intouchables sans arbitrage M3 (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commune, lohn.js) ; aucune base réelle (pas de sql-mondes) ; pas de stash, --no-verify, git add -A, pkill ; aucun secret, nom ni donnée de paie.
- Rapport demandé : SHA, diff résumé, preuve rouge→vert, résultats UTC/Berlin, eslint, build.

## Relectrice locale indépendante (ex. RX-C, RV, RW)
- Donne : worktree, SHA, parent, liste des fichiers, intention annoncée « à vérifier ».
- Lui faire : lire le code environnant (pas seulement le diff) ; chercher les autres usages (clés de requête, mêmes fonctions) ; vérifier AUS = prod, rien d'écrit, aucune paie/nom ; prouver que le banc est rouge sur la prod via un worktree détaché temporaire (`git worktree add --detach /tmp/<r>-base <prod>`, copie du seul banc, lien node_modules, puis `git worktree remove --force`) ; lancer elle-même les bancs en UTC puis Berlin.
- Verdict : GO ou NON + défauts (fichier:ligne, gravité, scénario concret). M3 tranche chaque remarque et note sa décision.

## Rédacteur de documentation (ex. PASSE-COMPLET)
- Un seul fichier, pas de commit ni push (M3 relit puis pousse) ; sources : bus (lecture seule), transcript de session par grep ciblé seulement ; aucun secret, aucune ref/hôte de projet, aucun nom, aucune paie ; rapport : chemin, taille, trous à compléter.
