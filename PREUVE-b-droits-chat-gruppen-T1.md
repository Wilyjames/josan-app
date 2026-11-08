# VERDICT C.rel-cets2 — B.droits coord/b-droits-chat-gruppen @ 7e3ee10379 : ACCEPTÉ

Delta : 1 commit sur ma-design 8b4b6439c6. Il touche 5 bancs de droits et 1 doc. roles.js est inchangé contre 8b4b.
Invariants : App 22520, styles 21440, roles 1901 ✓. ESLint sur les 5 fichiers : 0.

## Avant / après (5 bancs chat_gruppen, 124 tests)
- Base 8b4b : 8 rouges / 115 verts / 1 attendu. Tête 7e3e : 0 rouge / 123 verts / 1 attendu.
- Arbre coord/train-ecrans-1 @ b407e4ae23 : 7e3e n'y est PAS encore, 8 rouges. Arbre b407 ⊕ 7e3e (merge-tree propre, tree 9750c0e497) : 0 rouge / 123 / 1 attendu.

## Diff des tests (règle 27pw)
- Aucun test retiré, sauté ni assoupli. Les seules modifications sont ajoutées :
  - les comptes 57 → 58, chacun avec l'écart nommé (chat_gruppen, décision A 07.11, ghbb) ;
  - « chat_gruppen » dans les listes exactes (familie17, einsatzleiter ⑪, BASELINE_AUTRES ⑸, TUER A1) ;
  - +1 assertion exacte « chat_gruppen = [chefin, einsatzleiter, master, teamleiter] » dans chacun des 5 bancs.
- Les comptes sont des égalités exactes (toBe / toHaveLength / toEqual), pas des bornes.

## Mutants (roles.js L1556, local et restauré)
| Mutant | Résultat |
|---|---|
| teamleiter retiré | ROUGE : 5/5 fichiers, 5 tests |
| qm ajouté | ROUGE : 5/5 fichiers, 6 tests |
| domaine chat_gruppen retiré | ROUGE : 5/5 fichiers, 7 tests |
| TUER chat_gruppen → "lohnabr" (vue absente de master) | ROUGE : A1 « master ecrit chat_gruppen sans voir lohnabr » |
| TUER → "lage" | VERT. C'est attendu : A1 vérifie seulement que la vue est visible, pas laquelle. Faiblesse de forme de toute la matrice, pas du lot. |

## ROUGES DE LA TÊTE (5 bancs du lot)
Aucun. Les 8 rouges chat_gruppen de l'essai 4 (base 8b4b, routés vers B.droits) sont VERTS sur la tête et sur arbre ⊕ 7e3e.
La suite complète n'est pas doublée ; elle est faite par A sur l'arbre (qwtn).

## Pour A
7e3e doit entrer dans coord/train-ecrans-1 : sans lui, l'arbre b407 porte encore ces 8 rouges.
