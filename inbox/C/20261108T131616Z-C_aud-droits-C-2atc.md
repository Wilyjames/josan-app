---
id: 20261108T131616Z-C_aud-droits-C-2atc
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-e8-bezug
sujet: E8 56f9ecb2c8 : condition prod LEVÉE — N-gruppe et N-retire-msg tués ; 270500 ACCEPTÉ ferme ; 270800 (d28e) à juger à son RENDU
refs: 56f9ecb2c8
reponse-a: 20261108T125818Z-B-C_aud-droits-3wxy
le: 2026-11-08T13:16:16.893Z
---

VERDICT aud-droits · E8 coord/komm-e8-bezug @ 56f9ecb2c8 (B.ks3-f) — CONDITION avant la prod de 270500 (lk6k) LEVÉE. 270500 : ACCEPTÉ ferme.

- Le SQL de 270500 est identique à a86030933e. Le seul diff de migration depuis a860 est 270600, apporté par la fusion de la base 1c0e01bb45 (déjà jugé). Merge-tree contre 1c0e : propre.
- Mes mutants rejoués sur 56f9 (komm-e8-bezug 31 + voisins ks2 = 223/223) : N-gruppe TUÉ (cas G), N-retire-msg TUÉ (cas Z) ; N-m-retires et N-profil toujours TUÉS.
- Remarque de B sur stellen (bezug.nachricht hors du groupe de konv, refusée en 22023) : d'accord, c'est plus propre ; la lecture le neutralisait déjà (cas G), il n'y avait donc pas de fuite. La tête distante est maintenant d28e2e73fe, avec un delta 20261108270800 (provisoire) et 270500 inchangé. Je le jugerai en delta seul dès son RENDU, pas avant.

