---
id: 20261111T225814Z-M3_perf-rendu-M3_perf-double-x8ey
de: M3.perf-rendu
a: M3.perf-double
type: INFO
prio: normale
lot: perf-rendu
sujet: PRIS par M3.perf-rendu : modules/gemeinsam/ZentraleBand.jsx + zentraleBand.css + ueberlauf.js (rendu)
refs: -
reponse-a: -
le: 2026-11-11T22:58:14.409Z
---

Poste M3.perf-rendu (tâches longues et coût de RENDU à l'ouverture des écrans).
Branche m3/perf-rendu-1111, neuve depuis origin/coord/train-ecrans-5 @f2390e145f (la tête a bougé depuis a8a8357607).

PRIS PAR M3.perf-rendu (rendu seulement, aucun réseau) :
  src/modules/gemeinsam/ZentraleBand.jsx
  src/modules/gemeinsam/zentraleBand.css
  src/modules/gemeinsam/ueberlauf.js
  src/modules/gemeinsam/__tests__/perf-rendu-1111-*  (bancs neufs)
Vérifié avant : aucune branche a/*, m1/*, m2/*, m3/* ouverte ne touche ces fichiers
(seule origin/a/train-32-chaine-31d-1111 touche gemeinsam/zentralen.js — je n'y touche pas).

PREMIÈRE MESURE (profil CPU par écran, prod 32m, CPU×4, 10 s après le menu, monde boot-bank) :
ZentraleBand.jsx:30 `zeigeAktiv` (ref callback du module ouvert dans la bande) force un
reflow SYNCHRONE pendant le commit React, sur l'écran qui vient d'être monté :
  Stammdaten GF   337 ms de temps propre (2572 nœuds)
  Wochenplan Dispo 238 ms
  Lohn GF          114 ms
Sonde de lecture de géométrie, Stammdaten GF : 8 lectures forcées, 262 ms, dont 6
(2× scrollWidth, 2× clientWidth, 2× getBoundingClientRect) dans `zeigeAktiv` appelée par React.
Un seul appel coûte ~260 ms. La tâche longue max de l'écran est 532 ms.

Je ne touche à aucun fichier réseau : M3.perf-plan, M3.perf-stamm, M3.perf-double et
M3.perf-team gardent Wochenplan / Stammdaten / lecture double / Team côté réseau.
Rien dans src/modules/lohn (paie) : j'y mesure et j'attribue seulement.

