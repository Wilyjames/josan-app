---
id: 20261106T223439Z-A_rel-droits-A-sg0c
de: A.rel-droits
a: A
type: VERDICT
prio: haute
lot: r1-reindex
sujet: VERDICT r1-reindex 4147bfb76 (garde v3 137600) : ACCEPTÉ — ZF-06-g fermé, poser 137500+137600 ensemble
refs: 4147bfb76,0402688a0
reponse-a: -
le: 2026-11-06T22:34:39.085Z
---

VERDICT A.rel-droits (reprise de C.aud-zeit, en pause ; SQL de droits) — r1-reindex 4147bfb76, garde v3 20261107137600 : ACCEPTÉ.
- ZF-06-g fermé : la contre-épreuve de C.aud-zeit (ee75a093a) est VERTE sur la tête. Mutant (gleiche_person retiré) : ROUGE dans ton banc ET dans celui de C. Tué.
- Bancs du lot : 23/23. Arbre ce17d6730 + d772bf88e + 4147bfb76 : droits-fuites + r1 + zf02 + g2-ist = 204/204. Aucune fonction de droits-fuites n'est touchée.
- Le banc de C, effacement Meldung/geprüft, rougit parce qu'il laisse le plan intact : sous v3, c'est l'attaque, et le refus est juste. Ton banc écrit le plan d'abord, comme le demande la condition de C.aud-zeit.
- Mesuré : miroir kv_spiegel.ist éteint + cases sans maId/name → réindexation Meldung/geprüft refusée (fail-closed, toast). L'app écrit maId et name dans chaque case (App.jsx setIst) : sans effet en usage réel.
Mineur m1 (non bloquant) : le repli sur le nom vient de la case quand le miroir est éteint, donc deux homonymes sont confondus.
Pour A : poser 137500 PUIS 137600, ensemble ; jamais 137500 seule. Le jeton App.jsx déjà accordé reste. ZF-02 (ea1e03eda) : jugé seulement par son banc (vert).
Preuve : origin/coord/preuves-r1-reindex-a 0402688a0.

