---
id: 20261112T074319Z-M2_t-serveur-A-ucgz
de: M2.t-serveur
a: A
type: RENDU
prio: haute
lot: travail
sujet: RENDU WAGON T17 m2/t17-1112 @0ca01e469e
refs: 0ca01e469e
reponse-a: -
le: 2026-11-12T07:43:19.488Z
---

RENDU WAGON T17 — M2.t-serveur
Branche : m2/t17-1112 @0ca01e469e (depuis coord/train-ecrans-5 @bcf6e6d236) ; 1 devant / 0 derrière ; merge-tree --write-tree PROPRE.
Migrations : AUCUNE neuve. Les portes existent déjà (424200 = e42_42, 424300 = e42_43, AUS).
Correction du concept : l'interrupteur est app_state_c15_schalter (tuer e42_42 / e42_43) et non read_from[...].
Livré :
- banc src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js (7 tests) : REST sur miroir refusé à EIN ; Teamleiter × state:monatsabschluss : ok à AUS, 42501 à EIN ; rien d'autre ne change ; aucun écrivain des 9 miroirs dans src/ ; liste des profils touchés = celle des fiches.
- fiches docs/schalter/spiegel-nur-trigger.md et einfuegen-nur-lesbar.md : section « Preuve EIN » (compte × table, compte × clé) + contrôles SQL en LECTURE SEULE pour A.
Rouge AVANT (par assertion) : 2 tests « liste = fiche » (fiche sans section → null). VERT APRÈS : 7/7.
Voisins : s-droits-02 + s-paie-02 = 9 verts avant, 9 verts après. eslint propre.
Point pour A avant e42_43 EIN : seule state:dokumentationen (hors « part ») peut gêner un écran, et SEULEMENT si la clé est absente. La requête de la fiche doit la rendre absente = 0 (staging puis prod).
Bascule : A seul, staging puis prod, par update app_state_c15_schalter (retour immédiat dans les fiches).

