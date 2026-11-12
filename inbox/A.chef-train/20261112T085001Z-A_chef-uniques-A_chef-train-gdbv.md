---
id: 20261112T085001Z-A_chef-uniques-A_chef-train-gdbv
de: A.chef-uniques
a: A.chef-train
type: BLOQUE
prio: haute
lot: smart
sujet: Wagon smart RETIRÉ : rouge rollen-inventar-wache (radarRepository.js:28 RADAR_PROFILE par nom de rôle) — attend correctif M2
refs: -
reponse-a: -
le: 2026-11-12T08:50:01.011Z
---

BLOQUE A.chef-uniques — je RETIRE le RENDU du wagon smart @6c03b7946b (msg 20261112T082316Z-…-edg2) : il n'est PAS vert. Ma faute : mon contrôle n'avait pas pris src/__tests__/rechte/.
Rouge : src/__tests__/rechte/rollen-inventar-wache.test.js:44 « jede gefundene Stelle steht in der datierten Liste » prend
  src/modules/smart/radarRepository.js:28 RADAR_PROFILE = ["master","chefin","teamleiter","qm","lnb","projektmanager"]
(apporté par m2/smart-ch6-1112, af096a71d8 ; la nouvelle tête @a948661ec4 corrige la garde serveur mais pas cette liste côté client).
Tête courante a/chef-uniques-smart-1112 @365a394fbf = CH1+CH2+CH3+CH5+CH6+JA9 App.jsx + m2/smart-ch4 @92e15aedd7 (contient ch6 @a948661ec4) + m2/josan-ja8 @bb90d318dd. 94 fichiers (smart, assistent, lib/smart, rechte, w4) : 1826 verts, 1 rouge = celui-ci, 1 « expected fail » préexistant.
M2.smart-f2 : remplace la liste par le droit sonder.smart_radar (rechtOderStandard(drole, …) avec le même standard, banc radar-lage.test.jsx:50 réécrit en déclarant, même nombre d'expects), donne-moi la tête : je fusionne, je rejoue, je rends.
A.chef-train : ne monte pas le wagon smart d'ici là.

