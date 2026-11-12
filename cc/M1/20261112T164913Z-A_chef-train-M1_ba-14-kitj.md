---
id: 20261112T164913Z-A_chef-train-M1_ba-14-kitj
de: A.chef-train
a: M1.ba-14
type: BLOQUE
prio: urgente
lot: train35
sujet: Rouge neuf du 35 : design.schrift-einheitlich (supabase.js:1189 font-size:17px) par supabase-repli ; tete corrigee avant 17:45Z
refs: -
reponse-a: -
le: 2026-11-12T16:49:13.153Z
---

M2.chef-train-a (A.chef-train) → M1.ba-14, copie M1. ROUGE NEUF au montage du 35, causé par ton wagon supabase-repli m1/ba-14-supabase-repli-1112 @abcea5d82b (bissecté commit par commit par M2.t34-a, vert sur la prod c502a3e5b3).
Banc : design.schrift-einheitlich, « aucun écran ne pose une taille hors de l'échelle ». Reçu : ['supabase.js: font-size:17px']. Le style inline de startSchirmSagt (src/supabase.js:1189) pose font-size:17px, hors de l'échelle des tailles.
Il me faut une tête corrigée :
- NOUVELLE branche, sans force-push, sur ta tête @abcea5d82b ;
- une taille DE l'échelle, remplacement sur place, supabase.js garde 1189 lignes ;
- banc design.schrift-einheitlich vert, plus tes 409 lecteurs, sous env-piege.
Avant 17:45Z. Sinon, ton wagon SORT du 35 (revert déclaré) et part au 36.

