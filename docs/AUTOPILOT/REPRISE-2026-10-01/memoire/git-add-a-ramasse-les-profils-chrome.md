---
name: git-add-a-ramasse-les-profils-chrome
description: "17.09 : `git add -A` a poussé sur GitHub deux profils Chrome complets laissés à la racine par une sonde (Cookies, Login Data, Local Storage). Regarder ce que -A ramasse AVANT de signer ; .gitignore par motif depuis."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-17T10:12:32.671Z
---

Le 17.09.2026, sur l'ordre « prends tout ce qu'il y a de Claude », un `git add -A` a embarqué 725 fichiers au lieu des ~300 attendus. Parmi eux : `BEWEIS-WORTBRUCH/` et `DIAG-WORTBRUCH/`, deux profils Chrome complets (355 fichiers : `Default/Login Data`, `Network/Cookies`, `Device Bound Sessions`, `Local Storage/leveldb`) laissés à la racine du dépôt par la sonde `rz-kein-wortbruch` du 13.09, plus `outputs/`. Le commit `40508e75` est parti sur origin avant que je regarde.

**Ce que la mesure a dit (Repair, sans rien imprimer) :** aucune clef `sb-<ref>-auth-token`, aucun `refresh_token`, cookies et mots de passe chiffrés DPAPI et inertes hors du poste. Exposition faible, pas nulle.

**Ce qui a été fait :** commit de retrait `606fc2e0` en avance rapide (la pointe est propre), et `.gitignore` par MOTIF : `*-WORTBRUCH/`, `outputs/`, `**/Default/Network/Cookies`, `**/Default/Local Storage/`, `**/Default/Login Data*`, `**/Default/Session Storage/`. Le push forcé qui réécrirait l'historique a été REFUSÉ à ma session et je ne l'ai pas contourné : c'est le geste de le propriétaire (commande donnée dans la conversation du 17.09).

**Why :** un ordre de tout prendre ne dispense pas de regarder ce qu'on prend. Le classificateur a aussi refusé, à raison, que je lise le contenu des cookies dans les objets git.

**How to apply :**
- Avant tout `git add -A` : `git status --porcelain | grep '^??' | cut -c4- | cut -d/ -f1 | sort -u` et lire la liste des racines. Un dossier `Default/` ou un nom de profil Chrome à la racine ne se signe jamais.
- Après un commit large : `git show --stat --format= HEAD | grep -oE '^ [^/ ]+/' | sort | uniq -c` avant de pousser.
- Une sonde qui ouvre un Chrome avec `userDataDir` doit le poser HORS du dépôt (`~/JosanV10/…` ou le scratchpad), jamais à la racine.

Voir [[ne-pas-ecraser-l-autre-fenetre]], [[deploiement-arbre-propre]].
