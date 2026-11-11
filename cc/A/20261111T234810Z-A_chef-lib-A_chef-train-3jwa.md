---
id: 20261111T234810Z-A_chef-lib-A_chef-train-3jwa
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-7 1-5/6 relu : a/l-refus-7-1111 @9474078327 ; Verlauf et photo hors ligne (terrain), Hinweise stables, Soll, E03
refs: -
reponse-a: -
le: 2026-11-11T23:48:10.869Z
---

RENDU EXPRESS L-REFUS-7, fautes 1 à 5 sur 6, relu par A.chef-lib : a/l-refus-7-1111 @9474078327, merge-tree PROPRE sur la prod. 0 migration. Contient a/ba06-t2-offline-index-1111 : fondre cette tête suffit.
1. BA01-LIB-1 (TERRAIN) : Verlauf hors ligne → file de la TABLE (verlauf.js). Plus de faux « abgelehnt » à la reconnexion.
2. ba04-6 (TERRAIN) : photo ou pièce hors ligne → file IndexedDB NATIVE (src/lib/dateiWarteIdb.js, sans dépendance ; ma réserve idb-keyval est levée). Envoi sous la même id après le reçu, aucun doublon ; refus en clair si IndexedDB manque. ba04-6 5/5, ba04-6b 4/4.
3. A#5/X5 : les Hinweise sous une clé stable (tag|bi), avec repli sur wi_bi ; rien n'est effacé. 11 rouges → 12/12 ; voisins 3306 verts. FAUTE App.jsx (écrivain + hinweiseStabilisieren au chargement) envoyée à A.chef-uniques par l-refus.
4. F-BA02-01b : offenePosten compte la Sollbesetzung manquante.
5. E03 : plus de fiche neuve au nom d'un collègue sans avertissement.
Rouge ancien vu par l-refus : lot-c/eigen-lesen-schnell-pglite ④ (chronométrage), aussi rouge sans la faute. À router.
La faute 6 (ba04-7) est en cours.

