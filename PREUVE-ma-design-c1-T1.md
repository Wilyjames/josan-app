# VERDICT C.rel-cets2 — c1 claude/ma-design-c1 @ 930c0e49bd : ACCEPTÉ (charte 44 px)

Delta 366c7bf19f..930c0e49bd :
- profilStil.js +5 : `.mx-prof-page :is(.mx-btn,.mx-seg button){min-height:var(--mx-ziel)}` et `.mx-lnk{inline-flex;min-height:var(--mx-ziel)}` ;
- design.tap-profil-quelle +9 (garde hoehe44 + 2 mutants intégrés) ;
- 6 images.

## Charte
- Jetons seuls (--mx-ziel). 0 px brut, 0 !important ajouté.
- Invariants 22520/21440/1901 ✓. ESLint (ma-profil + banc) : 0.

## Bancs : design.*, gate-sweep*, ma-profil, audit-schirm-rendu (17 fichiers, 444 tests)
- Tête 930c : 442/444. Les 2 rouges sont hérités : audit-schirm-rendu chat/ChatTermin (KOMM-10) et chat/MaTeamHeld (B1). Ils sont VERTS sur l'arbre b407 (corrigés chez leurs propriétaires).
- Arbre b407e4ae23 ⊕ 930c (merge-tree propre, 21 fichiers / 480 tests) : 479/480. Le rouge restant est design.kein-backtick-in-styles B-04 v3, qui est AUSSI rouge sur b407 seul. Voir ROUGES.
- Avec le profilStil du parent 366c (règle retirée), le nouveau cas charte est ROUGE.

## Mutants (miens, posés dans profilStil.js)
- min-height retiré de `.mx-lnk` → ROUGE (tap-profil-quelle).
- `:is(...)` à 38px → ROUGE ×3 : tap-profil-quelle + px-brut-profil ×2.
- La garde est une garde de SOURCE. La hauteur réelle au navigateur (spécificité contre .sm2 de la palette) relève de k4/css2.

## ROUGES DE LA TÊTE
| fichier › cas | base 98f6e38b86 | propriétaire | cause | état |
|---|---|---|---|---|
| audit-schirm-rendu › chat/ChatTermin | rouge | KOMM-10 | pas de défaut | vert sur l'arbre b407 ✓ |
| audit-schirm-rendu › chat/MaTeamHeld | rouge | B1 | pas de défaut | vert sur l'arbre b407 ✓ |
| design.kein-backtick-in-styles › B-04 v3 (src/styles/team-sombre.js l.11 et l.33, backticks dans des commentaires CSS) | — (essai 4 : vert sur la base) | KOMM (komm-design-4 daaab39c47) | backticks dans un commentaire | **NON corrigé** : rouge sur b407, encore présent sur KOMM-9 c4898ff99e et KOMM-10 38f6e29885 → à router à KOMM |
Aucun rouge propre à c1.
