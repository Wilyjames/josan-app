# C2-PILOT-P3 (I21) — interrompu, à reprendre

18.12.2026 — lot interrompu par la COORDINATION 2 (changement de lot : la fenêtre devient C2-ZUGANG-C1, F41).

- Base : origin/reprise/c2-pilot-branche-1219 @ 00d2f3c3b2.
- Fusion de origin/reprise/c2-relecture-1219 NON faite : conflits sur V2Vergleich.jsx,
  fichenIndex.json et schalterManifest.json (générés : à régénérer par leur script à la reprise).
- Fait : rien de code. Aucune clé, aucun banc, aucune migration.
- À reprendre : brancher P3 (idempotence, espions clé AUS, visibilité) sur des mesures existantes,
  derrière la clé AUS concept:v2_pilot_p3_1219 ; donnée absente = « nicht gemessen ».
