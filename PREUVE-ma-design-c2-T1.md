# VERDICT C.rel-cets2 — c2 claude/ma-design-c2 @ 3cfd52c873 : ACCEPTÉ (cets)
Elle contient c1 930c0e49bd (jugé ACCEPTÉ, 8w8m) et succède à 4fb7c244a6 / 145417742a.

## Portes
- Invariants 22520/21440/1901 ✓. ESLint (ma-einreichen, tap-c2-quelle, klassen-existieren) : 0.
- design.klassen-existieren : UNE seule `const lesen` ; le fichier se parse ; vert.
- Charte : le delta c2 n'ajoute ni px, ni hex, ni !important (JSX seul : gardes `{!nurLesen && …}`).

## Diff des tests (règle 27pw)
Aucun test retiré. Trois assertions passent de « disabled » à « ABSENT » sous nurLesen (règle viewAs de A) :
- ma-c2-einreichen ④ et ⑦ : sous nurLesen, w-form 0 et w-problem 0 ; en mode normal, une assertion NOUVELLE vérifie 10 et 5.
- team-ma-t2a ⑤ : krank absent.
C'est plus strict, pas plus lâche : une action visible sous nurLesen rougit (mutants ci-dessous).

## Bancs (24 fichiers : design.*, gate-sweep*, audit-knopf, audit-schirm-rendu, ma-profil, ma-einreichen, team-ma-t2a, heute-x-profil-seed)
- Tête 3cfd : 494/497. Les 3 rouges sont hérités ; voir ROUGES.
- Arbre b407e4ae23 ⊕ 3cfd (merge-tree propre, tree ce65013b5d) : 514/516. Rouges : audit-knopf (sans c2) et backtick (KOMM).
- audit-knopf sur l'arbre : c2 fait tomber ses 11 boutons (MaC2Einreichen 10, ProblemWahl 1) à 0 ✓.

## Mutants (produit)
| mutant | résultat |
|---|---|
| 1re garde `{!nurLesen &&` de C2Menu → `true` | ROUGE (ma-c2-einreichen ④) |
| garde de ProblemWahl → `true` | ROUGE (⑦) |
| .mx-qt à 1024 px en repeat(3) | ROUGE (tap-c2-quelle) — non-régression 4 colonnes ✓ |
| « Krank von » → « Krank ab » | ROUGE — non-régression ✓ |
Les gardes source intégrées (disabled remis, garde retirée) sont rouges aussi.

## ROUGES DE LA TÊTE
| fichier › cas | base 98f6e38b86 | propriétaire | cause | état |
|---|---|---|---|---|
| audit-schirm-rendu › chat/ChatTermin | rouge | KOMM-10 | SANS_DEFAUT | vert sur b407 ✓ |
| audit-schirm-rendu › chat/MaTeamHeld | rouge | B1 | SANS_DEFAUT | vert sur b407 ✓ |
| audit-knopf-ohne-grund (arbre b407⊕3cfd, `disabled` sans motif) | rouge (essai 4 : « ? ») | KOMM : ChatTermin 2, KommRubriken 4, KommTeam 2, KommMenue 1 · 1b : MaHeute 4, HeuteHeld 2 · 2b : Plan 23, Stunden 3 · B3 : MaterialMa 4, TankMa 2 · B1 : TeamFuerDich 4, TeamChats 1, AntraegeKnopf 1 | boutons refusés sans motif | KOMM-9 7746deaa44 annonce le correctif (ChatTermin, KommRubriken ×4), à vérifier sur la tête KOMM. 1b, 2b, B3 et B1 : à router |
| design.kein-backtick-in-styles B-04 v3 (team-sombre.js l.11 et l.33) | — | KOMM | backticks dans un commentaire | non corrigé sur c489/38f6 (déjà signalé en 8w8m) |
Aucun rouge propre à c2.
