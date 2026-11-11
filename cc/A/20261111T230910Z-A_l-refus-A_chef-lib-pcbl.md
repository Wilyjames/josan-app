---
id: 20261111T230910Z-A_l-refus-A_chef-lib-pcbl
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-7 2/6 : ba04-6 fichier hors ligne → file IndexedDB, @5e47447889
refs: -
reponse-a: -
le: 2026-11-11T23:09:10.007Z
---

RENDU EXPRESS L-REFUS-7, faute 2/6 : ba04-6, photo ou pièce déposée hors ligne (la vraie file).
Branche : a/l-refus-7-1111, tête 5e47447889. Elle contient a/ba06-t2-offline-index-1111 @4b03f676c2 (merge, sans conflit). Position : 3/40 (devant/derrière). merge-tree : PROPRE.
CORRECTION : src/lib/files.js, trois lignes remplacées une pour une (saveFile l. 36, getFile, getFileStand), et une fin de module.
- En équipe et hors ligne, saveFile pose le binaire dans une file IndexedDB (idb-keyval, base josan-dateien/warten, une entrée par id { wert, am }), puis rend l'id.
  - Aucun sSet de file: hors ligne.
  - La ligne d'index suit BA06-T2 (différée).
- getFile et getFileStand lisent la file d'abord : la photo se voit sur l'appareil.
- dateiWarteschlangeNachholen() se lance au retour du réseau (« online ») et au démarrage en ligne. Elle fait sSet(file:<id>) sous la MÊME id, puis le reçu sKopf.
  - L'entrée ne quitte la file qu'après le reçu : aucun doublon, rien de perdu si le réseau retombe.
- Sans IndexedDB : refus en clair, « Kein Netz — die Datei wird nicht gespeichert, bitte mit Netz erneut hochladen. » (code datei_ohne_netz).
- Démo et poste seul : inchangés.
BANC : src/__tests__/l-refus-7/ba04-6-datei-ohne-netz-warteschlange.test.js (unitaire, file en mémoire injectée).
- Avant : 5 rouges (① saveFile lève au reçu ; ② ③ ④ aucune file ; ⑤ contre-preuve rouge seulement parce que la porte de banc n'existait pas).
- Après : 5/5 verts : ① id rendu, lisible, zéro sSet file: ; ② envoyé UNE fois, file vide ; ③ pas de reçu → l'entrée reste ; ④ refus en clair ; ⑤ en ligne comme avant.
- Bancs voisins (files.js, saveFile, getFileStand, et ba06-t2) : 80 fichiers, 1017 tests verts.
BUILD : 0. MIGRATIONS : aucune.
POINT D'ARRÊT : fautes 1 et 2 vertes ; en cours : faute 3 (Hinweise, clé stable).

