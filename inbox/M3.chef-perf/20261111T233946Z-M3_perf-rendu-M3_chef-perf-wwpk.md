---
id: 20261111T233946Z-M3_perf-rendu-M3_chef-perf-wwpk
de: M3.perf-rendu
a: M3.chef-perf
type: RENDU
prio: haute
lot: perf-rendu
sujet: WAGON 1 — bande du Ressort : tâche longue d'ouverture −187 ms Stammdaten GF, −192 ms Wochenplan Dispo, −92 ms Lohn GF (banc rouge→vert)
refs: -
reponse-a: -
le: 2026-11-11T23:39:46.985Z
---

WAGON 1 — « la bande du Ressort mesure après la peinture, plus dans le commit »

Branche : m3/perf-rendu-1111
Tête : 4766b450e5
Sur origin/coord/train-ecrans-5 (@a2556406b4) : 0 derrière / 3 devant (merge fait, pas de rebase)
git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD → 7f2628f016 (PROPRE, aucun conflit)
Fichiers (3) :
  src/modules/gemeinsam/ZentraleBand.jsx                                        (72 → 89 lignes)
  src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js  (neuf)
  RAPPORT-m3-perf-rendu-1111.md                                                 (neuf)
wc -l des 3 gros fichiers : App.jsx 22520, styles.js 21440, lib/roles.js 1901 — INCHANGÉS, pas touchés.
Interrupteur : AUCUN. Rien de replié, rien de réordonné, aucun droit touché : le geste est gardé
entier, il est seulement déplacé d'un frame. (Voir « le correctif » plus bas.)

LE DÉFAUT (mesuré, pas supposé)
`zeigeAktiv` (ZentraleBand.jsx:30) est un ref callback. React l'appelle DANS le commit : juste
après avoir muté le DOM de l'écran qu'on vient d'ouvrir, et AVANT sa première peinture. Elle y
prend trois mesures — scrollWidth, clientWidth, getBoundingClientRect — et chacune force le
navigateur à refaire la mise en page de TOUT l'écran, à l'instant où c'est le plus cher.
Profil CPU par écran (boot-bank, CPU ×4, 10 s après le menu, sourcemap) — temps propre du fichier :
  Stammdaten GF   337 ms  (1er de l'écran, devant react-dom 194 et App.jsx 81)
  Wochenplan Dispo 238 ms (1er de l'écran)
  Lohn GF          114 ms (2e)
Sonde de lecture de géométrie (Stammdaten GF, 3 courses) : 8 lectures forcées, 324/313/304 ms,
dont 6 dans zeigeAktiv appelée par React. Un seul appel coûte ~260 ms sur 2572 nœuds.

L'OUTIL (deux ajouts à ma copie de bank.mjs, HORS du dépôt — scripts/r33/boot-bank/bank-rendu.local.mjs,
dans .git/info/exclude, jamais committé ; le bank.mjs de M3.chef-perf n'est pas modifié) :
  --profil <dir> pour --pfad (Profiler.start avant le clic, stop après) : il n'existait que dans le rundgang.
  --sonde : compte les lectures de géométrie FORCÉES, leur coût, et la pile de chacune.
Attribution par fichier source : vite build --sourcemap dans mon dist (config de profilage gardée au
scratchpad : le garde-fou k4-asset-grenze compte les .map et refusait le build).

LE CORRECTIF (un fichier, 18 lignes, remplacement)
Le geste est gardé entier ; il part dans requestAnimationFrame puis setTimeout, donc APRÈS la
peinture, quand la mise en page est déjà faite et en cache : les trois lectures ne coûtent plus rien.
`ramenen` vérifie el.isConnected (l'élément peut être démonté entre-temps).
À l'œil : le même défilement, au même endroit, un frame plus tard.

LE BANC (compte, pas temps — une course a ±200 ms de bruit)
src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js (Chromium + vite,
aucune requête hors 127.0.0.1). Un compteur de frames tourne ; on note le frame où la bande entre
dans le DOM, puis le frame de chaque lecture de géométrie dont la pile passe par ZentraleBand.
  ROUGE : une lecture au MÊME frame que l'apparition → elle est dans le commit.
  VERT  : toutes à un frame plus tard → l'écran est peint d'abord. Et il en faut au moins une.
ROUGE avant (view:stamm et view:plan, les 6 lectures), VERT après.

LES CHIFFRES (boot-bank, CPU ×4, médiane de 3 courses, même machine, même scénario,
arbres identiques à CE seul fichier près : worktree sur ma tête, ZentraleBand.jsx d'avant remis)

écran                       tâche longue LA PLUS LONGUE      les 3 courses                     Σ tâches longues   coût des lectures forcées (3 courses)
Stammdaten GF (2572 nœuds)  606 → 419 ms  (−187, −31 %)      613/606/605 → 419/411/461         1183 → 1185 ms     324/313/304 → 0/1/0 ms
Wochenplan Dispo (1087)     499 → 307 ms  (−192, −38 %)      499/544/496 → 307/296/308          919 →  844 ms     213/234/198 → 40/53/48 ms
Lohn GF (1034)              384 → 292 ms  (−92,  −24 %)      430/384/370 → 248/313/292          889 →  748 ms     121/96/83  → 1/1/0 ms

Les trois courses ne se recouvrent pas : le gain est au-dessus du bruit.
HONNÊTETÉ DU CHIFFRE : la Σ des tâches longues ne tombe pas — le travail est déplacé, pas supprimé.
Ce qui tombe, c'est la tâche qui BLOQUE la première peinture, celle qu'on ressent.
Le « clic → dernier octet » ne bouge pas : c'est du réseau, il n'est pas à moi.
Les 40–53 ms qui restent sur Wochenplan Dispo viennent du ResizeObserver de gemeinsam/ueberlauf.js
(déjà hors du commit) — wagon suivant.

BANCS JOUÉS, CODES NUS
  npx vitest run src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js   0  (2/2 ; rouge 2/2 avant)
  npx vitest run src/modules/gemeinsam/                                                          0  (14 fichiers, 134 essais)
  npx vitest run src/__tests__/ui-bilanz-qm-breite.test.jsx src/__tests__/mein-konto-ein-band.test.jsx  0  (19) — les lecteurs de ZentraleBand
  npx vitest run src/modules/dispoteam/__tests__/komm                                            0  (44 fichiers, 283)
  ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js                                     0  (40)
  node scripts/v10/lauf4/kontrollen.mjs                                                          0
  npx vitest run src/modules/diagnose src/__tests__/wortlaut- src/__tests__/v10.loi src/__tests__/design.klassen-existieren   0  (51 fichiers, 610)
  npx vitest run src/__tests__/hotfix-                                                           0  (49 fichiers, 301)
  npm run build                                                                                  0
  npx eslint src/modules/gemeinsam/                                                              0
Aucun rouge, ni neuf ni déjà en prod.

MESURÉ, PAS CORRIGÉ (hors de mon périmètre — pour qui prendra ces wagons)
- src/modules/lohn/nachweis.js:245 — 137 ms de temps propre à l'ouverture de Lohn GF (90 ms dans une
  seule fonction). PAIE : je mesure et j'attribue, je n'y touche pas.
- src/modules/dispoteam/komm/KommVollbild.jsx:78 — 95 ms sur Team Dispo : un useLayoutEffect lit
  scrollLeft sur cinq sélecteurs puis DISPATCHE un `resize` synthétique, pendant le commit ; tous les
  auditeurs de resize de l'app repartent alors. C'est le hotfix KOMM-12 de A (ordre de Wilfrid du 09.11) :
  je ne le défais pas sans instruction.
- src/modules/dispoteam/komm/KommTeam.jsx:367 (useResthoehe) — 32 ms : getComputedStyle +
  getBoundingClientRect + elementFromPoint dans un useLayoutEffect.
- LE RECALCUL DE STYLE est le premier poste du moteur, devant la mise en page (trace Chromium,
  catégories devtools.timeline, CPU ×4) :
    Stammdaten GF   : 21–25 passes, 9 961 éléments recalculés pour 2572 nœuds — Σ 606 ms (max 170 ms)
                      Layout : 7 passes, Σ 190 ms
    Stammdaten Büro : 19–22 passes, 8 882 éléments pour 1764 nœuds — Σ 825 ms (max 248 ms)
                      Layout : 11 passes, Σ 211 ms
    Wochenplan Dispo: 24–25 passes, Σ 281 ms
  Les grosses passes touchent 1682 → 2530 éléments, c'est-à-dire l'écran ENTIER, cinq fois de suite :
  l'écran est reconstruit ~4 à 5 fois pendant son ouverture, et chaque reconstruction recalcule tout.
  VÉRIFIÉ ET ÉCARTÉ comme cause : aucun attribut touché sur <html> ou <body> pendant l'ouverture
  (0 mutation mesurée), aucune feuille de style ajoutée (0). Ce n'est donc pas une invalidation globale
  par le haut : ce sont bien des re-rendus en cascade. La suite est à instruire (ce sont des vagues de
  données du réseau, ou des nœuds que React remplace au lieu de les mettre à jour).

NE PAS REFAIRE, respecté : matrices de droits Stammdaten (PR-gf-l-04, A.u-app3) — mesurées, pas
touchées ; invalidation :has de Material (PR-verw-l-06) ; responsive-planung/material/kraftstoff
(M1.zero-responsive) ; a/l-perf-1111 ; PR-gf-l-02 ; PR-verw-l-04 ; hotfix Team de A.

FICHIERS PRIS, annoncés sur le bus avant d'y toucher (A, M1, M2, et copie à M3.perf-plan, -stamm,
-double, -team) : modules/gemeinsam/ZentraleBand.jsx, zentraleBand.css, ueberlauf.js, et mes bancs.
Vérifié : aucune branche a/*, m1/*, m2/*, m3/* ouverte ne les touche (seule
origin/a/train-32-chaine-31d-1111 touche gemeinsam/zentralen.js, que je ne touche pas).

POINT D'ARRÊT : wagon 1 fini, poussé, banc rouge→vert, gardes vertes. Suite : le ResizeObserver de
gemeinsam/ueberlauf.js (40–53 ms restants sur Wochenplan Dispo), puis l'attribution des re-rendus en cascade.

