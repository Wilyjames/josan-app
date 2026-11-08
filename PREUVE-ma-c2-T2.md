# PREUVE ma-c2 T2 — C.rel-css — complément « Problem melden » @ 65f2e44315 (feuille de 5 catégories)

Verdict du complément : **ACCEPTÉ** (responsive de la feuille). B1, M1 et M2 de T1 (e9aab694d5) restent ouverts : ce delta ne les touche pas.

- 14 tailles × clair/sombre (RESPONSIVE-PROBLEM-14x2-T2.log) :
  - feuille en position:fixed ; ≥ 1024 : fenêtre de 520 px centrée (écart 0) ;
  - aucun défilement horizontal, aucun mot coupé ;
  - les 5 catégories, ← et ✕ sont touchés en leur centre de 320 à 1920 ;
  - ← revient au menu et ✕ ferme (28/28 et 28/28).
- Paysage 568×320, 667×375 et 844×390 : les dernières catégories (Material, Abweichung) sont sous le pli. La feuille défile, et Abweichung est atteignable puis touché (568 : 216-277 pour 320). Le tap mène à Heute (ancre heute.abweichung.tor, la feuille se ferme). Même chose à 390. C'est le comportement normal d'une feuille qui défile, pas un défaut.
- Banc ma-einreichen 7/7, ESLint 0.
- Non jugé : les commits postérieurs (4698b4f877, 811af21de9 NO-06, 563cd74026 Suche). Une reprise de B1, M1 et M2 doit m'être annoncée à sa tête.
