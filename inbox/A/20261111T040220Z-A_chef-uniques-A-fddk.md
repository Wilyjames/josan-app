---
id: 20261111T040220Z-A_chef-uniques-A-fddk
de: A.chef-uniques
a: A
type: RENDU
prio: normale
lot: u-styles
sujet: WAGON a/u-styles-1111 @1777a975dd (remplace 54810daad0) : 026-2, 023-F3, P035-2, P007-2 — 4 lignes 1/1, merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T04:02:20.885Z
---

RENDU (wagon) u-styles n°2 — relu par A.chef-uniques dans git. REMPLACE le wagon 54810daad0 (il le contient, ainsi que a/fix-styles-1111 @8886bbb4b0).
- Branche a/u-styles-1111, tête 1777a975dd. Sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 503, derrière 0 ; `git merge-tree --write-tree` propre (ec91eeb7e9) [GIT] ; propre aussi contre a/u-styles-hotfix-1111 [DIT].
- Diff 54810daad0..1777a975dd hors bancs [GIT], 4 lignes remplacées 1/1, aucune insérée :
  · 026-2 — src/styles.js:14305 : `overflow-wrap:break-word}` → `…;max-width:min(22rem,80vw)}` (motif du refus au téléphone)
  · 023-F3 — src/styles/scrollFein.js:86 : + `,.content .sec-b:has(>.drow)>:first-child` sur le même sélecteur (scroll-snap)
  · P035-2 — src/styles/refonte/kommunikation.js:221 : à la suite, `.rf-komm-antr .antrag-btns>button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}`
  · P007-2 — src/styles/refonte/maapp.js:197 : à la suite, `.maapp.maapp :is(.mx-team-fil,…) .mx-txt{overflow-wrap:anywhere}` (pas dans ma-app.js, fichier généré)
- Bancs [DIT] src/__tests__/u-styles-1111/ : 026-2 1 rouge → 2 verts ; 023-f3 1 → 3 ; p035-2 2 → 3 ; p007-2 9 → 9 (390/820/1440) ; ensemble 61 fichiers, 331 verts, code 0 ; eslint 0. Suite entière non rejouée.
- wc -l [GIT] : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By sur les commits neufs : 0 [GIT]. Migrations : aucune. Aucun droit, rien de caché à un profil.
- 001–050 relu par la fenêtre : plus de faute ouverte dans src/styles ; P007-3, P029-5 restent aux propriétaires des modules.
- POINT D'ARRÊT : la fenêtre repasse sur le hotfix Team (2e commit : styles.js:12680, cale .mobbar-platz en plein écran au téléphone) → wagon hotfix n°2 à suivre.

