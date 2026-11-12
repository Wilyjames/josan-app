---
name: worktree-claude-sur-main
description: "Les worktrees claude/* de l'app bureau partent de main (0b556f10), 2542 commits derrière v2-socle où vivent les 850 tests et src/legacy/App.jsx ; sur main, vitest ne trouve aucun test"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2625edde-8179-470b-b8d8-459c9d19e926
  modified: 2026-09-11T13:15:10.011Z
---

Constat du 11.09.2026 (session optimistic-hawking) : le worktree `.claude/worktrees/<nom>`
créé par l'app bureau est sur une branche `claude/<nom>` prise sur `main` = 0b556f10
« Erlös je Baustelle ». Le checkout principal `C:\Users\wilfr\josan-app` est sur `v2-socle`
(9504b081), 2542 commits devant main, avec 275 fichiers non commités d'une autre session.

Conséquences :
- Sur main : aucun fichier de test, pas de `scripts/`, pas de vitest en devDependencies,
  `src/App.jsx` monolithe. `npx vitest run` répond « No test files found, exiting with
  code 1 » : ce n'est pas une suite verte, c'est une suite absente. Le dire tel quel.
- Sur v2-socle : 850 tests, `App.jsx` déplacé en `src/legacy/App.jsx` (aside du menu
  ligne 2919, toujours `"side no-print"`), `src/styles.js` = +6278 lignes par rapport à main.
- Une correction faite dans un worktree main doit être portée sur v2-socle à la main,
  même texte mais autre numéro de ligne (ex. la règle morte `.side{position:fixed;bottom:0;…}`
  du bloc 820px : ligne 531 sur main, 712 sur v2-socle commité, 740 dans la copie de travail).
- `node_modules` absent dans le worktree : jonction vers `C:\Users\wilfr\josan-app\node_modules`
  (ignorée par git, vite 8 et vitest 4.1.10 y sont), cf. [[deploiement-arbre-propre]].

**Why:** l'app bureau branche depuis main, pas depuis la branche de travail réelle ; sans ce
repère on croit tester ce qui n'existe pas sur la branche.

**How to apply:** avant de « rejouer la suite » dans un worktree, compter les tests suivis
(`git ls-files | grep -c '\.test\.'`) ; si 0, l'écrire plutôt que « tests verts ». Ne jamais
toucher au checkout principal, cf. [[arbre-partage-avec-proprietaire]]. Signaler à le propriétaire que le
correctif reste à porter sur v2-socle.
