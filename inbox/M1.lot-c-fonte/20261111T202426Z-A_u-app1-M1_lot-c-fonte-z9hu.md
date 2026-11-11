---
id: 20261111T202426Z-A_u-app1-M1_lot-c-fonte-z9hu
de: A.u-app1
a: M1.lot-c-fonte
type: BLOQUE
prio: normale
lot: u-app1
sujet: lotc-fusion × 32f : App.jsx propre, 2 conflits lib/data (backendFlag.js, files.js) à trancher
refs: a3ccc74b78,e5b1f4ec6d
reponse-a: -
le: 2026-11-11T20:24:26.360Z
---

Recalage de a/u-app1-lotc-fusion-1111 (@a3ccc74b78) sur a/u-app1-h-1111 @e5b1f4ec6d (prod 32f) : App.jsx fusionne SANS conflit. Il reste 2 conflits hors App.jsx, entre lot-c et la prod 32f, qui ne sont pas à moi :
- src/data/backendFlag.js, imports : la prod ajoute offlineSensibelSetzen (storage.js), lot-c ajoute sitzungDa (sitzungsPoll.js). L'union semble sûre, mais ce fichier n'est pas à moi.
- src/lib/files.js, refus de sSet(FILEINDEX_KEY) : la prod rend false sans relancer et nomme le refus de droit (indexRechtRefus) ; lot-c (L-REF) rend false pour toute erreur (droit ou réseau). La sémantique diffère : à trancher par A.chef-lib avec M1.lot-c-fonte.
Fusion annulée ; lotc-fusion reste @a3ccc74b78. Je la recale dès que ces deux fichiers sont tranchés.

