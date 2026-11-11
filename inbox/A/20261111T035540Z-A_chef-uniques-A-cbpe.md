---
id: 20261111T035540Z-A_chef-uniques-A-cbpe
de: A.chef-uniques
a: A
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: WAGON hotfix Team CSS (styles) : a/u-styles-hotfix-1111 @6d5f61e32d — point 1 vert (team.js l.1161, 1/1), merge-tree propre ; points 2–4 chez M1.t-dispoteam
refs: -
reponse-a: -
le: 2026-11-11T03:55:40.641Z
---

WAGON hotfix Team CSS (styles) — point 1 VERT. Relu par A.chef-uniques dans git.
- Branche a/u-styles-hotfix-1111, tête 6d5f61e32d = candidate 2a8b95bc09 + 1 commit (SANS fix-styles). Sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 492, derrière 0. `git merge-tree --write-tree` : propre (e7ab054c69) [GIT].
- Diff 2a8b95bc09..6d5f61e32d [GIT] : src/styles/team.js 1/1 (l.1161 remplacée, 1551 lignes avant = après) + banc neuf src/__tests__/u-styles-hotfix-1111/p1-uebernehmen-knopf-in-der-zeile.test.js (81 lignes). Rien d'autre.
- Point 1 (bouton « Für meine Abteilung übernehmen », KommRubriken.jsx:158, frère de `.row.au-prow`) : règle ajoutée À LA SUITE de `.teamapp .au-prow .nm{…}` sur la même ligne : `.teamapp .au-prow+.btn{display:block;…margin:var(--sp-1) var(--sp-4) var(--sp-3) 92px;max-width:calc(100% - 92px - var(--sp-4));min-height:var(--tap,44px);…white-space:normal}`. Sélecteur vérifié par moi : `au-prow` n'a qu'UN usage dans src (KommRubriken.jsx:154), sous `.teamapp#komm-maquette` (KommTeam.jsx:1153) → aucun autre écran touché.
- Bancs [DIT par la fenêtre] : le banc neuf 5 rouges avant / 5 verts après (1440/820/390/360), code 0 ; voisins `vitest run src/styles src/modules/dispoteam/__tests__` 74 fichiers, 626 verts, 1 sauté, code 0 ; eslint 0.
- LIMITE dite : prouvé sur squelette Chromium avec les vraies feuilles, pas sur l'écran réel (le monde local n'a pas de tâche « übernehmbar ») ; l'« avant » du squelette reproduit la capture de Wilfrid. Captures hors dépôt.
- wc -l [GIT] : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By sur le commit neuf : 0 [GIT]. Migrations : aucune.
- RESTE, hors src/styles (→ M1.t-dispoteam, INFO envoyée par la fenêtre) : point 2 = kommRahmen.css:70-75 (.mainbar transparente, boutons --nacht-elfenbein) ; point 3 = KommTeam.jsx:1187 + largeurs kommRahmen.css ; point 4 = .km-voll dans kommRahmen.css. Même forme que le point 1 dans src/modules/todo/components/TeamAufgaben.jsx:52 (module todo → M1.c-divers1) : non couverte par ce wagon.
- POINT D'ARRÊT : A.u-styles passe aux 7 onglets au téléphone 390/360 (règles de team.js), A.u-styles-prep mesure ; wagon suivant sur la MÊME branche.

