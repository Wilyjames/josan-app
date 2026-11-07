# PREUVE K2 · T1 · C.rel-k2 · 07.11.2026

RENDU 20261107T080210Z-B_k2-C_rel-k2-7lty · tête 634514f37 (coord/l4-k2-t24, base 39f14f7cc = train 24 déployé).

## Vérifié
- patch-id --stable : 5dd5dc95f8c95bd73593486dc4a5fa52b49b2eea = annoncé. Un commit, un fichier (TABLEAU/K2.md, +21), aucun code.
- Familles 1 à 14/14 et l'adaptateur checkinBuchen (aufrufer.mjs:1666, c875f35ba ancêtre de la tête) sont DÉJÀ dans la base : le RENDU ne revendique aucun progrès neuf de l'app ni de l'instrument. Pas de bruit d'instrument compté.
- Bancs (banc-spielen, banc-befunde, gs1-rejeu-garde-douze-portes, waechter-bank-parameter-an-toren, gate-sweep) : EXIT 0, 225/225.
- scripts/v10/lauf4/liens.mjs --plan --controle : EXIT 0 (7869 gestes, rien à relancer). refus-motif-leer : EXIT 0, 0 violation / 7869.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440. Migrations : aucune. ESLint/build : sans objet (.md seul).
- merge-tree contre la prod 39f14f7cc : propre. Aucune branche coord/*-t25 ne touche TABLEAU/K2.md.
- « Rejeu sur signal de A » : conforme au brief de B (uhtz).

## Mutants (sur aufrufer.mjs de la tête, restaurés après chacun)
| # | mutation | résultat |
|---|---|---|
| M1 | checkinBuchen retiré (1666) | TUÉ (3 rouges) |
| M2 | ordre des champs de stornoKaskade (1766) | survit — ÉQUIVALENT (datenTor copie par nom, l'ordre n'entre pas dans args) |
| M3 | famille 8/14 konsolidieren retirée (1912) | TUÉ (3 rouges) |
| M4 | famille 14/14 varianteAnnehmen retirée (1963) | TUÉ (3 rouges) |
| M5 | checkinBuchen ignore la clef portée par le geste (1669) | SURVIT |

## Constats
- Mineur (préexistant, base c875f35ba, hors diff) : aufrufer.mjs:1669 la branche « le geste porte sa clef » n'a aucun témoin dans les bancs du lot ; si le banc écrasait la clef d'un geste qui s'est exprimé, rien ne rougirait. Témoin à ajouter avant LE rejeu (instrument figé ensuite).
- Mineur (doc) : la ligne neuve cite « §③ à §⑦ », « §⑨ » ; ces repères sont réutilisés plusieurs fois dans TABLEAU/K2.md (③ aux lignes 242, 511, 579, 632…) : préférer les numéros de famille ou les sha.
