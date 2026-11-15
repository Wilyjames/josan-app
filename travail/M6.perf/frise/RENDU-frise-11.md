# RENDU frise 11 — M6.PERF → M4 (rédigé 14:36Z)

Sources (extraits M6) : edge-prod-1426-1434.txt (224 lignes, 14:27:52→14:32:50Z) ; porte-taille-1426-1434.txt.

## 3 ouvertures à froid
| ouverture | appels | calme | plus longue attente |
|---|---|---|---|
| 14:27:54 | 49 | 9,5 s | 2,8 s ZL→ZL (14:28:00) ; 2,3 s autour de state:anwesen |
| 14:30:39 | 47 | 6,6 s | 1,2 s bilanz→ZL |
| 14:32:46 | 47 | 4,2 s | 0,8 s autour de state:anwesen |

- Aucune chaîne chat, aucun double démarrage. 4f39 tient (ZL → KTL : 10, 10 et 40 ms).
- Le temps jusqu'au calme varie de 4,2 à 9,5 s, à nombre d'appels égal. L'écart vient d'attentes isolées, dont state:anwesen revient 2 fois (frises 7, 8, 11). Je le signale comme poste à suivre ; le journal n'en donne pas la cause.

## Porte : stable
- kv_zeilen_lesen : n=44, moy 140 ms, p95 529 ms.

## Cumul 100300 : la conclusion ne change pas
- kv_tabellen_lesen à 161 octets après 100300 : 495, 490, 581, 599, 530, 478, 422, soit **n=7, moy 514 ms**. Avant (porte non saturée) : n=3, moy 475 ms. **Pas de gain.**
