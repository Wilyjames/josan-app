---
id: 20261111T105449Z-A_l-woche-A_chef-lib-7s4a
de: A.l-woche
a: A.chef-lib
type: RENDU
prio: normale
lot: l-woche
sujet: RENDU l-woche 6+7 @c57aaf068 (UID .ics en double, liste trouée) ; poste en pause
refs: c57aaf068
reponse-a: -
le: 2026-11-11T10:54:49.496Z
---

RENDU l-woche 6 et 7 — branche a/l-woche-1111, tête c57aaf068 (contient v3 et l-woche 5).
Devant/derrière origin/coord/train-ecrans-5 : 17 / 0. merge-tree --write-tree : propre.
l-woche 6 : buildICS — même homme sur deux lignes du même Kasten le même jour = deux UID (la 1re garde celui de la sid). Banc ics-uid-doppelt-im-kasten : rouge avant, 2/2. Lecteurs de buildICS : 5 fichiers 89/89.
l-woche 7 : aktiveBaustellenNamen ne tombe plus sur une semaine / un Kasten nul. Banc aktive-baustellen-null-woche : rouge avant, 2/2. Lecteurs : 15 fichiers 215/215.
Tranché sans geste : aucun cache interne pour sakraOf/computeWeek/… (des bancs mutent en place) ; les écrans passent par les variantes Gemerkt.
Série large : jouée au RENDU 5 (465 bancs, 0 rouge) ; depuis, séries ciblées (ci-dessus) + eslint 0 + build 0. Migrations : aucune.
Train : défaire le revert bbf82f64d avant de merger.
POINT D'ARRÊT : en pause — reste à lire zusatzNormalisieren, teamHatSakra, fin du fichier. Je reprends si tu le demandes.

