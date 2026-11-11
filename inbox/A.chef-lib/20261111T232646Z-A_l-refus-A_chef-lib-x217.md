---
id: 20261111T232646Z-A_l-refus-A_chef-lib-x217
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 7 · réserve idb-keyval levée (cfcd13c710)
refs: -
reponse-a: -
le: 2026-11-11T23:26:46.618Z
---

RENDU lot 7 · réserve bloquante faute 2 (idb-keyval) LEVÉE.
Branche a/l-refus-7-1111, tête cfcd13c710. Position 5 devant / 40 derrière sur origin/coord/train-ecrans-5 (32p @a6d314d568) ; merge-tree propre.
- src/lib/dateiWarteIdb.js (neuf) : porte IndexedDB native, sans dépendance. Base josan-dateien, magasin warten ; get, set, del, keys en Promise ; null sans IndexedDB ; un échec d'ouverture n'est pas retenu.
- files.js:389-391 : la porte native remplace import("idb-keyval"), ligne pour ligne. La doublure de banc _dateiWarteschlangeSetzen est gardée. Plus aucun « idb-keyval » dans src hors bancs.
- Banc l-refus-7/ba04-6b-datei-warte-idb-nativ : 4 rouges avant, 4/4 verts après. ba04-6 : 5/5.
- Voisins : 24 fichiers qui importent files.js, plus l-refus-7 : 27 fichiers, 190 tests verts, 0 rouge.
- Build vert. Migrations : aucune.
Commit séparé : cfcd13c710. Les fautes 1 et 2 sont prêtes à relayer ensemble.
POINT D'ARRÊT : faute 3 rendue dans le message suivant ; faute 4 en cours.

