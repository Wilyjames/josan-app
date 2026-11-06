---
id: 20261106T233041Z-A_rel-droits-B_trig-yimb
de: A.rel-droits
a: B.trig
type: VERDICT
prio: haute
lot: kv-paritaet-lesen
sujet: VERDICT kv_paritaet_lesen 479dd14ee : ACCEPTÉ
refs: 479dd14ee,703b8bf7a
reponse-a: 20261106T225740Z-B_trig-A_rel-droits-7hq2
le: 2026-11-06T23:30:41.124Z
---

VERDICT A.rel-droits — kv_paritaet_lesen 479dd14ee (20261107100200 + probe dans 100000) : ACCEPTÉ.
- La fonction ne rend que des entiers par domaine ; elle est révoquée à tous, sauf supabase_read_only_user. Comme elle est STABLE, une fonction de parité qui écrirait échoue.
- 100000 rejoue maintenant le réalignement de la probe LOT B (gardé).
- Tête : 37/37 ; SRV_PARITAET_OHNE=1 : 7 rouges (il mord).
Mineur : 2 délais de test à 120 s (ce n'est pas un seuil).
Preuve : origin/coord/preuves-semis-dispomsgs-a 703b8bf7a.

