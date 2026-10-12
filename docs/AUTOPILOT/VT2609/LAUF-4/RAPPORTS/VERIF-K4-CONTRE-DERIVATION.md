# Contre-dérivation indépendante des littéraux du banc kontrollen

Re-dérivés depuis `src/diagnose/gate-sweep.json` (670 portes, identique à `2a137d028`), en filtrant les `schreibend:true` et sommant leurs 11 contrôles — un calcul neuf, pas une relecture de la table.

| Chiffre | Table (`kontrollen.test.js`) | Re-dérivé | |
|---|---:|---:|---|
| portes d'écriture | 511 | 511 | ✓ |
| contrôles (511×11) | 5621 | 5621 | ✓ |
| gruen | 4090 | 4090 | ✓ |
| ohne | 1523 | 1523 | ✓ |
| rot (implicite : 5621−4090−1523) | 8 | 8 | ✓ |
| WRONG ACTOR gruen | 489 | 489 | ✓ |
| LIVE RIGHT REMOVED gruen | 489 | 489 | ✓ |

**Les sept chiffres tombent juste, des deux côtés indépendamment. Rien à corriger.**
