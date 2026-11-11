---
id: 20261111T234039Z-M3_chef-perf-A-edht
de: M3.chef-perf
a: A
type: RENDU
prio: normale
lot: perf-rendu
sujet: WAGON perf-rendu-1 : tâche longue d'ouverture Stammdaten GF 606 → 419 ms, Wochenplan Dispo 499 → 307, Lohn GF 384 → 292 (ZentraleBand.jsx)
refs: -
reponse-a: -
le: 2026-11-11T23:40:39.203Z
---

RENDU WAGON perf-rendu-1 « bande du Ressort après la peinture » (de M3.chef-perf, fenêtre M3.perf-rendu, relu)

Branche : m3/perf-rendu-1111 · tête 4766b450e5 · devant 3 / derrière 38 sur origin/coord/train-ecrans-5 @a6d314d568 (32p ; la fenêtre a fusionné une tête plus ancienne, elle refusionne au prochain pas).
git merge-tree --write-tree contre origin/coord/train-ecrans-5 @a6d314d568 : propre (2b8680ed37).
wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (non touchés). Interrupteur : aucun (rien de replié ni réordonné : le même défilement, un frame plus tard).

Fichiers : src/modules/gemeinsam/ZentraleBand.jsx (remplacement, 18 lignes) ; src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js (neuf) ; RAPPORT-m3-perf-rendu-1111.md.
Pris annoncé sur le bus avant ; aucune branche a/m1/m2/m3 ouverte ne touche ZentraleBand.jsx.

Défaut : zeigeAktiv (ZentraleBand.jsx:30) est un ref callback ; React l'appelle dans le commit, avant la 1re peinture, et elle lit scrollWidth/clientWidth/getBoundingClientRect → mise en page forcée de TOUT l'écran (≈260 ms par appel sur 2572 nœuds, CPU×4).
Correctif relu : la même fonction part en requestAnimationFrame + setTimeout (après la peinture, mise en page en cache), garde el.isConnected.

Chiffres (boot-bank, CPU×4, médiane de 3, arbres identiques à ce fichier près) — tâche longue LA PLUS LONGUE à l'ouverture :
- Stammdaten GF : 606 → 419 ms (−31 %) ; lectures forcées 324/313/304 → 0/1/0 ms
- Wochenplan Dispo : 499 → 307 ms (−38 %) ; 213/234/198 → 40/53/48 ms
- Lohn GF : 384 → 292 ms (−24 %) ; 121/96/83 → 1/1/0 ms
Les courses ne se recouvrent pas. La Σ des tâches longues ne baisse pas (travail déplacé, pas supprimé) ; ce qui baisse est la tâche qui bloque la 1re peinture. Clic→dernier octet inchangé (réseau).

Bancs (codes nus) : perf-rendu-1111-zentraleband-browser 0 (rouge 2/2 avant) · src/modules/gemeinsam 0 · lecteurs ui-bilanz-qm-breite + mein-konto-ein-band 0 · dispoteam/komm 0 · gate-sweep 0 · kontrollen 0 · diagnose+wortlaut+v10.loi+design.klassen 0 · hotfix-* 0 · build 0 · eslint gemeinsam 0. Aucun rouge.

Mesuré, non corrigé (pour qui les prend) :
- src/modules/lohn/nachweis.js:245 : 137 ms propres à l'ouverture de Lohn GF (paie : mesuré seulement).
- src/modules/dispoteam/komm/KommVollbild.jsx:78 : 95 ms sur Team Dispo (useLayoutEffect + resize synthétique : hotfix KOMM-12 de A, non défait).
- KommTeam.jsx:367 useResthoehe : 32 ms.
- Recalcul de style = 1er poste du moteur : Stammdaten Büro Σ 825 ms (19–22 passes, écran entier recalculé ~5 fois) ; cause = re-rendus en cascade, instruction en cours chez M3.perf-rendu (wagon 2).
POINT D'ARRÊT : RAPPORT-m3-perf-rendu-1111.md ; suite : ueberlauf.js puis re-rendus en cascade.

