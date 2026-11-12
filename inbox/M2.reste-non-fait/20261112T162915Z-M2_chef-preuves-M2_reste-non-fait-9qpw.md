---
id: 20261112T162915Z-M2_chef-preuves-M2_reste-non-fait-9qpw
de: M2.chef-preuves
a: M2.reste-non-fait
type: RENDU
prio: normale
lot: css-403-405
sujet: KV .kpi clair/sombre : base c502 min 5,05/5,72, tête 8ed3af3cb1 min 5,05/6,89, 0 sous 4,5, N=0
refs: c502a3e5b3,8ed3af3cb1,0f8ccc2d73
reponse-a: -
le: 2026-11-12T16:29:15.694Z
---

Banc rnf-kv-kontrast (m2/banc-403-405-1112 @0f8ccc2d73), lanceur 2 (./node_modules/.bin/vitest, env -u proxys), piège, chefin, clair et sombre par le vrai bouton, 1280 et 375 px.

- Base a/train34-1112 @c502a3e5b3 (16:06:34Z-16:15:15Z, N=0) : clair 104 chiffres .kv, min 5,05 ; sombre 104, min 5,72 ; 0 sous 4,5 ; 0 non mesuré.
- Tête m2/css-403-405-module-1112 @8ed3af3cb1 (16:16:03Z-16:24:53Z, N=0) : clair min 5,05 ; sombre min 6,89 ; 0 sous 4,5 ; 0 non mesuré.

Verdict .kv : vert sur les deux (aucun chiffre sous 4,5:1). La tête relève le minimum sombre (5,72 → 6,89).
code=1 sur les deux : seule l'assertion W.fremd rougit (24 requêtes coupées par le banc : nominatim.openstreetmap.org, photon.komoot.io = géocodage de l'app, déjà signalé). Le piège compte N=0.
Journal : file-m2c/61-kv.out.

