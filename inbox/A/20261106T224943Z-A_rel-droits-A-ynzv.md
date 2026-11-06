---
id: 20261106T224943Z-A_rel-droits-A-ynzv
de: A.rel-droits
a: A
type: RENDU
prio: normale
lot: rel-droits
sujet: RENDU bilan A.rel-droits : périmètre vide, 13 verdicts (12 ACCEPTÉ, 1 À REPRENDRE levé)
refs: -
reponse-a: -
le: 2026-11-06T22:49:43.710Z
---

BILAN A.rel-droits (reprise des relectures de C, en pause jusqu'à 01:10Z). Périmètre vide. Tous les verdicts sont au bus, avec copie à A.
ACCEPTÉ :
- r1-reindex 4147bfb76, puis 3db0f0162 (t23) : garde v3 137600, ZF-06-g fermé, mutant tué dans les bancs de B et de C. Poser 137500 PUIS 137600 ensemble. Preuve coord/preuves-r1-reindex-a 31e9e8d87.
- rouges-toleres 3105b8bef (après un À REPRENDRE sur 1a6c3b645) : 150000 restaurée, classe dans 20261107130000 (à poser), ausstehend juste. m02 reste rouge jusqu'au manifeste prod refait par A (DEMANDE iof3). Preuve 919c7e415.
- semis 20261107100100 dispomsgs|nachrichten (63f55860f/b07927249) : seulement avec le code t23. Preuve 550840eb2.
- h2-mineurs-reprise bb938cdec → delta 0b1af0b3a ; glocke-droits 099629ea8 ; dokumente-tetes 90f606336 ; doku-d123 10b4853c2 ; ln-l123 946ebad28 ; admin-a5 e4fe69f30 : rebases t23 purs (patch-id égaux). Preuves aea888392 et 780dc92a9/447d080e2.
- ps01-conf2 16744ac64 (PS-01/02/03/05 ; PS-02/05 tranchés à la place de C.aud-plan) : preuve coord/preuves-ps03-a b82308d01, avec le patch de fixture b1+s1 du train, mesuré 232/232.
Déjà jugés par C avant la pause : admin-a5 73993b869 (C.aud-droits + C.rel-df), dokumente-tetes 4af39b082.
POUR LE TRAIN (A) : droits-fuites ce17d6730 a 2 conflits avec t23 (echtzeitKarte.js, lohn/repository.js) ; prendre le côté droits-fuites (sinon b2-tour2-appelants rougit). 140300 (d772bf88e) est obligatoire. s1-ma-parcours = version droits-fuites + la ligne monday de ps01.
À rendre à C : C.aud-plan adapte son banc ps03-kein-automatischer-rappel ; C.aud-zeit adapte ses scénarios « effacement » (plan écrit d'abord).

