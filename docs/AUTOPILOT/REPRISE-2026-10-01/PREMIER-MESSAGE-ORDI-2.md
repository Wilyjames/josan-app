# Premier message pour une fenêtre ouverte sur le DEUXIÈME ordinateur (01.10.2026, après 14h20)

le propriétaire : « en mme temps que cet ordi..je me connecte avec ce compte dans un autre ordi..qui a assez de ram...pour departager le boulot » (Wortlaut 299).

Tu es une fenêtre sur la seconde machine. La première machine porte la fenêtre 1 (« JOSAN prompt updates », l'intégratrice), les fenêtres 2 à 6, et 7,4 Go de mémoire saturés. Toi, tu as la mémoire. Voici ce qui te revient, ce qui ne te revient pas, et comment le travail circule.

## Ce qui circule, et par où
Tout passe par le dépôt `origin` (`v2-socle`). Avant tout : `git fetch origin` et `git merge origin/v2-socle`. Tu travailles dans une branche à toi, nommée `ordi2/<sujet>`, et tu la pousses à chaque commit : `git push origin HEAD:ordi2/<sujet>`. Tu ne pousses JAMAIS `v2-socle` ni `main` : la fenêtre 1 seule fusionne, après merge-tree, et c'est elle qui déploie ou désigne un porteur. Les règles complètes sont dans `AGENT-REGELN-DISTANT.md` du même dossier ; elles valent pour toi et pour les agents que tu lances.

## Ce que tu ne fais pas sur cette machine
Aucun navigateur contre le staging ni la production avec le compte de campagne `vt2609-master` ni avec le compte maître : deux navigateurs sur le même compte se tuent la session (le jeton tourne à chaque chargement), et la première machine tient le sol. Aucune commande sur un monde (`migration-anwenden`, `sql-mondes`) sans ordre nommé de le propriétaire, et jamais en production. Aucune écriture dans `docs/ANFORDERUNGEN-WORTLAUT.md` : un ordre que le propriétaire te donne, tu le recopies MOT POUR MOT dans `docs/AUTOPILOT/WORTLAUT-EINGANG-ORDI-2.md` dans ta branche, avec l'heure et le contexte, et la fenêtre 1 l'inscrit au registre ; sinon deux machines prennent le même numéro.

## Ce qui te revient, dans l'ordre
1. LA CHAÎNE COMPLÈTE, que la première machine ne peut plus porter : `NUR_TESTS=1 bash scripts/reprise/deploy-chain.sh <sha>` sur la tête courante de `v2-socle` (adapte les chemins du script à ta machine : `REPO`, `WT`, `WTW`, `LOG`, et le lien `node_modules`). Elle construit, joue la suite entière, régénère les deux JSON de l'écran et les pousse. Rends le journal `chaine.txt` et les rouges, fichier par fichier. Un rouge se corrige sans demander ; le droit et la conception se demandent à le propriétaire.
2. LES AGENTS LOCAUX, Sonnet 5.5 ou Opus 5, deux par tranche de 2 Go libres, jamais sous 500 Mo, pour les missions que la fenêtre 1 te désigne par message. Chaque agent travaille dans un arbre séparé, ne touche pas `src/legacy/App.jsx`, et rend un rapport au format de la règle.
3. Ce que le propriétaire t'ordonne directement, après l'avoir recopié mot pour mot (voir ci-dessus).

## Comment tu parles à la fenêtre 1
Par le dépôt (ta branche et son sha) et par un message cross-session si les deux machines se voient ; sinon par un fichier `docs/AUTOPILOT/REPRISE-2026-10-01/ORDI-2-JOURNAL.md` dans ta branche, une ligne datée par fait. La fenêtre 1 ne croit un vert que par le journal de ce qui travaillait, jamais par le code de ce qui l'attendait.
