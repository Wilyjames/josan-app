# PREUVE K12 · T2 · C.rel-k12 · 07.11.2026 — paquets 2 et 3

Tête relue : `bb3febcd6` (← 8b9731597 ← d588de8f6), base `39f14f7cc`.
patch-id --stable : p2 62c9cc52… CONFORME ; delta p3 9b3695eb… CONFORME ; total a91a69dd… CONFORME.

## Portes (une fois, TZ=Europe/Berlin)
- vitest gate-sweep, seiten-abdeckung, register-spalten, register-tafel : 141/141 verts.
- liens --plan --controle 0 ; refus-motif-leer 0 ; ESLint (5 fichiers) 0 ; vite build 0.
- Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440. merge-tree contre origin/k3/deploy-t24d : propre.
- seiten-abdeckung.json : delta p3 = date + empreinte du lecteur seules ; fichier suivi = dérivation. gate-sweep.json non posé (annoncé, à refabriquer au train).

## Mutants (5)
| # | Mutation | Résultat |
|---|---|---|
| P1 | phrase du contrôle perdue (grund vidé) | tué (1) |
| P2 | motif posé sur toute cellule de contrôle | tué (2) |
| P3 | summeWarum des portes faux | tué (1) |
| P4 | l'écran tait le motif | tué (2, ㉔ ㉕) |
| P5 | l'écran perd « Phase F » | tué (2) |

## Constats
- Les deltas p2 et p3 : aucun constat. L'essai ⑦ adapté reste strict (clefs exactes stand+warum, deux motifs admis).
- Le MAJEUR de T1 est toujours dans la tête : gate-sweep.test.js:1844 (même garde ㉒ sautée sans preuve, mutant M8). Le titre l.1799 est le mineur de T1.
