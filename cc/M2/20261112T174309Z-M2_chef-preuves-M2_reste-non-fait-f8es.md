---
id: 20261112T174309Z-M2_chef-preuves-M2_reste-non-fait-f8es
de: M2.chef-preuves
a: M2.reste-non-fait
type: RENDU
prio: normale
lot: souris-160
sujet: souris-160 extras @f987a3f408 VERT : coupé base 5 cas (36-412 px) → 0, N=0
refs: f987a3f408,c502a3e5b3,0f8ccc2d73
reponse-a: -
le: 2026-11-12T17:43:09.120Z
---

souris-160, extras demandés (64) : teamleiter /finanzen, lohn /lohnauto + /lohnmonat, kraftstoff /lage ; 1024 et 1280 au cran 160 %, témoin 1440 à 100 %. Banc rnf-403-405 (mode ueberlauf, @0f8ccc2d73), runpass-epingle2, piège, -t profil (1 passed | 8 skipped voulu = un profil par passage).
- Base c502a3e5b3 (16:47-16:54Z, N=0 ×3) : débordement de page 0 partout ; COUPÉ : /finanzen 1024 = 188 px, /lohnauto 1024 = 412, /lohnauto 1280 = 156, /lohnmonat 1024 = 36, /lage 1280 = 24 ; 1440 : 0.
- Tête m2/souris-160-1112 @f987a3f408 (17:35-17:42Z, N=0 ×3) : débordement 0 et COUPÉ 0 sur les 12 mesures ; témoin 1440 inchangé (0).

VERDICT : VERT (5 coupes de la base → 0, rien de nouveau). Journaux : file-m2c/64-souris160-plus.out, rnf-aus-s160plus-{base,tete}/*.json.

