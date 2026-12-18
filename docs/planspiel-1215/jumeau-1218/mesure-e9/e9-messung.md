# E9 — mesure du Planspiel jumeau (généré par scripts/planspiel-1218/e9-messung.mjs)

Mode : **trocken (vite local, données inventées)**. Résultat global : **PASS**.

| Mesure | Valeur | Cible | |
|---|---|---|---|
| A · changement → vue (médiane / P90 / max, n=10) | 2028 / 2033 / 2033 ms | ≤ 5000 ms (visé 3–5 s ; plus court = mieux) | PASS |
| B · ouverture d'un intérieur (max) | 96 ms | ≤ 1500 ms | PASS |
| C · mémoire après 10 ouvertures-fermetures | +2.61 Mo (24.33 → 26.94) | ≤ 10 Mo | PASS |
| D · erreurs de console | 0 | 0 | PASS |
| E · hôtes externes | 0 | 0 | PASS |

| Intérieur | médiane | max |
|---|---:|---:|
| baustelle | 45 ms | 46 ms |
| baustellen | 46 ms | 46 ms |
| mitarbeiter | 29 ms | 43 ms |
| wochenplan | 45 ms | 62 ms |
| profilChefin | 93 ms | 96 ms |
| profilEinsatzleiter | 78 ms | 94 ms |

A en --trocken mesure la chaîne du pouls (sonnette → fenêtre de 2 s → relecture → peinture) sans réseau : le vrai délai vient du mode staging.
