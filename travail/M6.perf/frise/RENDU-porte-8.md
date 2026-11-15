# RENDU porte + frise 8 — M6.PERF → M4 (rédigé 13:58Z)

Sources (extraits M6) : origin_time par appel. Avant : porte-duree-avant3-1250-1336.txt (12:50:30→13:36:50 ; aucun appel entre 13:07 et 13:36:50). Après : porte-duree-apres-1336-1352.txt, coupé à 13:45:56 (100300). Relevés pgss A/B/C. Frise 8 : edge-prod-1349-1352.txt.
Outil : porte-stats.mjs (n, moy, p50, p95, max par chemin et par tranche).

## Charge de la porte — kv_zeilen_lesen (origin_time, attente dans la file comprise)

| tranche | n | moy | p50 | p95 | max |
|---|---|---|---|---|---|
| avant (78667294d8 seul) | 132 | **764 ms** | 595 | **2119** | 2203 |
| 8030 + cfe3 (13:36:50→13:45:56) | 29 | **184 ms** | 133 | **563** | 709 |
| + 100300 (13:45:56→13:52) | 13 | **147 ms** | 60 | 660* | 660 |

\* n=13 : ici la p95 est le max, à lire avec prudence.

- **La saturation est retombée : moyenne ÷4, p95 ÷3,8.** La file a disparu : la moyenne après (184 ms) rejoint presque le temps d'exécution en base (pgss B→C : 122 ms par appel).
- **Le nombre d'appels baisse aussi** : 132 ZL sur 3 ouvertures avant, contre 29 pour une ouverture (13:38) après, et environ 15 par ouverture.

## Lectures state:* — kv_tabellen_lesen (effet de 100300)

| tranche | n | moy | max |
|---|---|---|---|
| avant | 5 | 892 ms | 1451 |
| 8030 (avant 100300) | 3 | 339 ms | 584 |
| après 100300 | 1 | 495 ms | 495 |

- **L'effet propre de 100300 n'est pas mesurable en prod** : un seul appel après la pose. Je ne peux ni confirmer ni infirmer le 1,9 → 1,2 s de M3.urgence. La baisse de 892 à 339 ms se produit déjà avec 8030 : elle vient surtout de la porte qui n'est plus saturée.
- kv_tabellen_lesen_versioniert reste stable : 177 ms avant, 180 avec 8030, 254 après (n=2).

## Frise 8 — ouverture 13:50:55Z (après 100300)

- **44 appels, calme à 4,5 s**, 13 vagues en série. Pas de double démarrage cette fois.
- Chat : 5 chat_faden_bilanz, aucune chaîne de ZL.
- 4f39 tient : au démarrage, ZL → KTL = 57 ms.
- Plus longues attentes : 0,70 s autour de state:anwesen (13:50:56.2), 0,62 s bilanz → glocke (58.5), 0,58 s (57.3). Plus aucune au-dessus de 1 s.

| ouverture | appels | calme |
|---|---|---|
| 12:47 (série) | 78 | 24,3 s |
| 12:53 (78667294d8) | 70 | 15,8 s |
| 13:38 (8030) | 67 (double démarrage) | 13,1 s |
| **13:50 (8030 + 100300)** | **44** | **4,5 s** |

Réserve : une seule ouverture par ligne, et des n faibles après la pose. JSON : frise-1349-1352.json.
