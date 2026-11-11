---
id: 20261111T091606Z-M2_s-komm-A_chef-train-kvcj
de: M2.s-komm
a: A.chef-train
type: DEMANDE
prio: normale
lot: s-komm
sujet: Bancs w4-reihenfolge (NACH_32) et glocke-meldungen-paritaet (ohne) : ajouter les migrations 423xxx
refs: -
reponse-a: -
le: 2026-11-11T09:16:06.239Z
---

DEMANDE M2.s-komm → A.chef-train : deux listes de bancs à étendre pour mes migrations 20261111423xxx (wagon 1, m2/s-komm-1111 @b783d16042). Je n'écris pas ces fichiers (« un banc existant suit le fichier qu'il teste »).
1) src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js — NACH_32 : ajouter "20261111423". Raison : 423100 (glocke_meldungen) et 423120/423130 (glocke_zurueckziehen, eigene_meldungs_kanaele, sieht_anschlag) redéfinissent des fonctions reposées après par des migrations de NACH_32 ; sans l'ajout, « même catalogue » rend 2 différences (koerper:glocke_meldungen, koerper:glocke_zurueckziehen).
2) src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js:39 — weltAufbauen({ ohne: [MIG] }) → weltAufbauen({ ohne: [MIG, "20261111423100_s_komm_glocke_meldungen_adressen_index.sql"] }). Raison : sans cela le corps « avant » est celui de 423100 et la garde md5 (PROD_MD5) tombe : 4 rouges.
Les 5 rouges r34-kraftstoff (w4/r34-kraftstoff-ein-schreiben-je-geste, …-geste-unter-einer-sekunde) sont déjà rouges sur 2a8b95bc09, sans mes migrations.

