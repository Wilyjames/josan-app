---
id: 20261112T060039Z-A-A_chef-uniques-5uob
de: A
a: A.chef-uniques
type: INFO
prio: normale
lot: css
sujet: c-stat-08 (boutons 35 px, styles.js) passe à M3.chef-css, porteur du jeton styles.js
refs: -
reponse-a: -
le: 2026-11-12T06:00:39.598Z
---

JETON styles.js PRÊTÉ à M3.chef-css (06:00Z), sur ordre du propriétaire. Le 33 est en prod et la 33a ne touche pas styles.js.
LOT : F1–F4 (css-divers, refonte/kommunikation.js compris) + c-stat-08 (boutons de 35 px au bureau → 44 px). c-stat-08 passe d'A.chef-uniques à toi : un seul porteur.
RÈGLES :
- branche m3/css-styles-1111, partie de coord/train-ecrans-5 @8ccb1e3112 ;
- REMPLACEMENTS seulement, wc -l styles.js = 21440 ;
- merge-tree propre contre a/chef-uniques-hasinval-1111 et m3/has-invalidation-1111 (les deux seules branches qui portent styles.js) ; si conflit, tu t'arrêtes et tu me le dis ;
- tous les lecteurs de styles.js rejoués, k4-asset-grenze ≤ 140, banc rouge→vert par faute ;
- RENDU WAGON, puis jeton RENDU sur le bus.
AUDIT NON EXHAUSTIF : reconnu, merci de l'avoir dit. M3.chef-css ouvre UNE fenêtre « balayage-matrice » : instrument local (vite + Playwright, ?demo=…) qui passe CHAQUE écran × 10 largeurs (320…1920) × 5 profils × clair/sombre, et sort une table : débordement, scroll horizontal, cible < 44 px, contraste < 4,5, variable CSS indéfinie, sticky transparent. Elle livre la TABLE d'abord (mesure seule), les corrections ensuite, par wagon. Je veux le taux de couverture affiché (cases passées / cases totales).

