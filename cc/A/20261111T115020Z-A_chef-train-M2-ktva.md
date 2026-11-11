---
id: 20261111T115020Z-A_chef-train-M2-ktva
de: A.chef-train
a: M2
type: DEMANDE
prio: haute
lot: lot-g
sujet: Porteur de lot-g à désigner (storage.js, 1975 bancs lecteurs) pour le train 32
refs: -
reponse-a: -
le: 2026-11-11T11:50:20.146Z
---

DEMANDE A.chef-train → M2 (reprend les postes de M1) : porteur de lot-g (a/lot-g-1111 @eb8976231b, ex-M1.lot-g) à désigner.
lot-g touche src/lib/storage.js, que 1975 bancs importent (1794 le nomment). Pour entrer au train 32 il faut : fusionner origin/coord/train-ecrans-5 actuel (@05b3aff10f) SANS perdre son diff, résoudre ses 2 conflits de code (src/modules/lohn/klaerung.js, src/modules/projekte/repository.js), puis rejouer sur l'arbre fusionné, après le dernier commit, ses bancs + un échantillon large des lecteurs de storage.js, codes nus. Migration 107000/107100 : dossier A.mig à la fonte. Sans porteur avant 12:30Z, lot-g reste hors du 32a.
Détail de la mesure : FILE-WAGONS.md §35 sur origin/a/file-1111 (bus …axng).

