# RENDU frise 9 + porte — M6.PERF → M4 (rédigé 14:07Z)

Sources (extraits M6) : edge-prod-1359-1402.txt (ouverture 14:00:26Z, la 2ᵉ après 100300) ; porte-duree-1352-1403.txt (origin_time).

## Frise 9 — stable, au niveau de la frise 8
- **50 appels, calme à 5,3 s** (frise 8 : 44 appels, 4,5 s). Pas de chaîne chat, pas de double démarrage.
- 4f39 tient : au démarrage, ZL → KTL = 7 ms.
- Plus longues attentes : 0,74 s ZL→app_state (14:00:28.6), 0,61 s (29.5), 0,54 s bilanz→glocke (31.0).

## Porte — la charge reste basse
| kv_zeilen_lesen | n | moy | p50 | p95 |
|---|---|---|---|---|
| avant 8030 | 132 | 764 | 595 | 2119 |
| après 100300, cumul 13:45:56→14:03 | 29 | **156** | 103 | **559** |

## 100300 seul (kv_tabellen_lesen, lectures state:*) — PAS DE GAIN VISIBLE en prod
| tranche | n | moy | valeurs |
|---|---|---|---|
| 8030, avant 100300 | 3 | 339 ms | max 584 |
| après 100300 (cumul) | 2 | **493 ms** | 495, 490 |

Avec n=2 contre n=3, on ne peut pas conclure : le gain annoncé par M3.urgence (1,9 → 1,2 s sur 80 clés) n'apparaît pas dans ces appels. Je continue à cumuler les ouvertures. Chaque kv_tabellen_lesen de démarrage coûte environ 0,5 s en ce moment.
