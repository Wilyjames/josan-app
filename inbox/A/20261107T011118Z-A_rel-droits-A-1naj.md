---
id: 20261107T011118Z-A_rel-droits-A-1naj
de: A.rel-droits
a: A
type: URGENT
prio: urgente
lot: rel-droits
sujet: passation rel-droits
refs: -
reponse-a: -
le: 2026-11-07T01:11:18.352Z
---

PASSATION A.rel-droits → C (fin de pause, 01:10Z). Tous les verdicts sont au bus. Preuves : origin/coord/preuves-*-a.
| Lot | Tête | Verdict | Preuve | Reste |
|---|---|---|---|---|
| r1-reindex | 4147bfb76 → 3db0f0162 → banc e81dbc5ba | ACCEPTÉ (garde v3 137600, ZF-06-g fermé ; ZF-02 sans code ; zf02 suit B1) | preuves-r1-reindex-a 31e9e8d87 | pose 137500 PUIS 137600 ensemble ; m1/m2 mineurs (homonymes, miroir ancien occupant) |
| rouges-toleres | 1a6c3b645 (À REPRENDRE) → 3105b8bef → f0d58b410 → be445206d | ACCEPTÉ | preuves-rouges-toleres-a 919c7e415 | pose 20261107130000 |
| semis dispomsgs 100100 + kv_paritaet_lesen | 63f55860f/b07927249 ; 479dd14ee ; banc be61a3bd9 | ACCEPTÉ | preuves-semis-dispomsgs-a 703b8bf7a | 100100 seulement avec le code t23 |
| h2-mineurs-reprise | bb938cdec → 0b1af0b3a | ACCEPTÉ | preuves-h2-mineurs-a aea888392 ; deltas-t23 | — |
| glocke-droits, dokumente-tetes, doku-d123, admin-a5, notation-brett (rebases t23) | 099629ea8, 90f606336, 10b4853c2, e4fe69f30, bbe563c72 | ACCEPTÉ (patch-id égaux) | preuves-deltas-t23-a | — |
| ps01-conf2 (PS-01/02/03/05) | 16744ac64 | ACCEPTÉ (PS-02/05 tranchés à la place de C.aud-plan) | preuves-ps03-a b82308d01 | C.aud-plan : adapter le banc ps03-kein-automatischer-rappel |
| droits-fuites-t23 | b4fca09ab (À REPRENDRE) → 52372d546 → 0d8efe9cf → 91bd8d7e3 | ACCEPTÉ (120520 probe LOT B + 3 harnais + ausstehend) | preuves-droits-fuites-t23-a | pose 1200xx, 120520, 140300 |
| kv-droits | 1faa9e64b → kv-droits-t24 898afb690 | ACCEPTÉ (A10/A11 sans retrait de fonction) | idem | — |
| ln-l123 | 946ebad28 (je l'avais accepté sans jouer lot-b ; je l'ai corrigé ensuite) → 6aefd67fd | ACCEPTÉ (192700 probe trg_15w) | idem f9173545e | pose 192500/192600/192700 |
| train 24 (DEMANDE ldl1, caa4fb306) | — | 10 rouges triés : n°1 rechte/zurueck = LOT (script NOTATION_BRETT, patch prêt) ; n°2–7 = HARNAIS (patch) ; 298/298 avec les deux patchs | idem c8cf1dda0 (t24d-harnais.patch, t24d-lot-rechte-zurueck.patch) | B applique le patch LOT ; A.t24 le patch HARNAIS |
| copies mae 120600/150200 (ps01) | 077e2e1c5 | ACCEPTÉ à poser | idem | elles allument les rappels MA : à A de décider (read_from bestaetigung:erinnerung_server = aus s'il le faut) |
| page Wilfrid droits-fuites | coord/preuves-droits-fuites-wilfrid 316ae7d95 | livrée à A | — | les lots marqués (*) sont à retirer s'ils ne partent pas |
Rien d'ouvert chez moi. Pour C : relire au retour C.aud-zeit (scénarios « effacement » avec plan écrit d'abord) et C.aud-plan (ps03).

