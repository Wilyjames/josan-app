---
name: worktree-agent-reecrit-hookspath
description: "24.09 : la creation ou le retrait d un arbre d agent (.claude/worktrees, isolation worktree OU remote) reecrit `core.hooksPath` de .git/config en chemin ABSOLU ; le banc n298-registre-ausloeser ⑪ exige « scripts/githooks » (relatif) et sort rouge dans toute suite complete jouee ensuite. Remettre en relatif avant chaque suite ou bascule : `git config core.hooksPath scripts/githooks`."
metadata:
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-24T02:00:00.000Z
---

Mesure du 24.09 par la fenetre « Gate Sweep » : `.git/config` modifie a 01:35:24, la meme minute que `.claude/worktrees` ; `core.hooksPath` etait redevenu `C:\Users\wilfr\josan-app\scripts\githooks`. Le 23.09 a 21 h, je l avais deja trouve absolu sans en connaitre la cause, et remis en relatif avant la bascule ; la suite complete de la bascule suivante l a retrouve absolu apres mes lancements d agents.

**Why:** Claude Code cree un worktree git pour chaque agent lance avec isolation (worktree ou remote : les agents distants recoivent aussi un `worktreePath` local) et ce geste reecrit `core.hooksPath` en absolu. Le banc `src/__tests__/n298-registre-ausloeser.test.js` ⑪ (« ce depot-ci pointe sur le dossier de crochets VERSIONNE ») exige la forme relative ; une suite complete lancee apres un agent rend donc un rouge qui n a rien a voir avec le commit.

**How to apply:** apres chaque vague d agents et AVANT toute suite complete ou bascule (par moi ou par un peer), `git config core.hooksPath scripts/githooks` dans le checkout principal ; un rouge n298 ⑪ dans une suite ne s impute jamais au commit : verifier `git config --get core.hooksPath` d abord. Voir [[deploiement-arbre-propre]], [[deploiement-code-sortie]].

**Deuxieme niveau, mesure le 29.09 (arbre trusting-euler-f3cc45).** `extensions.worktreeConfig=true` : chaque arbre a son propre `.git/worktrees/<nom>/config.worktree`, et l app y pose `core.hooksPath` ABSOLU. Ce niveau l emporte sur `.git/config`. `git config core.hooksPath scripts/githooks` ecrit donc le niveau partage, et la lecture rend toujours l absolu : le correctif semble ne pas prendre. Dans un arbre d agent, il faut `git config --worktree core.hooksPath scripts/githooks`, puis verifier par `git config --show-origin --show-scope --get-all core.hooksPath` que les DEUX lignes disent relatif.
