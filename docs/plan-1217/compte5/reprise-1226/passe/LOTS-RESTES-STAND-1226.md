# LOTS-RESTES · état dans le nouveau compte
26.12.2026, 15:05. Complète `LOTS-RESTES.md` (ancien compte) et `LOTS-RESTES-MIGRATIONS.md`.

## Poussé
| sha | branche | quoi |
|---|---|---|
| a98f9bd5a93 | c4/restes-migr-67-1226 | « Files: Lauf » hors du relevé, 20261226011200 et son inverse ; fichiers de K7 (010200, 010300), 001700, 003200, 004100 |
| 311a25f1aa6 | c4/zug67-restes-1226 | S5, Lage, 290d35dc3c1, a98f9bd5a93, 368ca7d80a1 réunis ; registres, catalogue, quatre paquets |

Tête à poser, donnée par COORD : **2f647c0561a** (c4/zug67-stand-1355) = 311a25f1aa6 + S5 36cbfc4f58e + S1 « außer ».
**20261226011200 : ne pas poser sans le mot du Chef** (elle retire une ligne du catalogue).

## Contrôlé
- 2f647c0561a : construction bonne (faite par S1) ; quatre paquets à jour ; tout est lu et inscrit.
- 5066799f4a2 : 163 phrases, même résultat qu'avant (152 comme attendu). À rejouer sur 2f647c0561a.

## Grande série (12 parties ; les listes 06 à 11 et `teil.sh` : `outils/LOTS-RESTES/serie67/`)
| Partie | Sur | Demandés = rendus | Verts | Rouges |
|---|---|---|---|---|
| 00 | 311a25f1aa6 | 1 045 | 10 047 | c2-sicht-ma-tete/inventar (ancien) |
| 01 | 311a25f1aa6 | 1 045 | 10 104 | n91-euro ① (réparé par 36cbfc4f58e) ; c2-allumage-post-pose, maPlan (ancien, mêmes empreintes sur le 66) |
| 02 | 311a25f1aa6 | 1 045 | 9 187 | css-seitenweit (ancien, fichiers CSS identiques au 66) ; leser-anker ⑪ (ancien) ; simulation-n (navigateur tué, mémoire pleine : à rejouer seul) |
| 03 à 05 | 311a25f1aa6 | en cours ici | | |
| 06 à 08 | 2f647c0561a | chez S1 | | |
| 09 à 11 | 2f647c0561a | chez A1 | | |

## Reste
1. Rassembler les parties, rejouer chaque rouge seul sur 2f647c0561a, puis « vert » à COORD.
2. 163 phrases sur 2f647c0561a.
3. Rouges anciens à réparer après le 67 : inventar (compter 2 chargements de `sofortZeigen.jsx` dans `scripts/c2-sicht-ma/pruefen.mjs`, avec la preuve pour le Mitarbeiter) ; maPlan (chercher ce qui a changé à l'écran avant de changer la référence) ; css-seitenweit (réécrire trois sélecteurs de gleitTabelle1226.css et rundeBuero1226.css, même rendu) ; et la liste 5 e du prompt.
4. Lots oubliés : recompter après le 67.

## Pièges
- `npx vitest … $(cat liste)` échoue sans rien dire (rc 249) avec plus de 1 500 fichiers environ : appeler `node node_modules/vitest/vitest.mjs`.
- vitest saute les bancs PGlite listés dans `scripts/pglite-ausschluss-1219.json` sans le dire : comparer demandés et rendus.
- Un travailleur prend jusqu'à 9 Go par moments : pas de construction ni de second essai lourd pendant la série.
- `git branch --contains` et un grep sur tout l'arbre durent des minutes.
