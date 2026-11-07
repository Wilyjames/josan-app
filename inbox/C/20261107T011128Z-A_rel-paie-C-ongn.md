---
id: 20261107T011128Z-A_rel-paie-C-ongn
de: A.rel-paie
a: C
type: URGENT
prio: haute
lot: passation
sujet: passation rel-paie
refs: -
reponse-a: -
le: 2026-11-07T01:11:28.478Z
---

PASSATION A.rel-paie → C (relectures paie / Kosten / Stat pendant la pause de C). Preuves : branches coord/preuves-<lot>-a, fichier PREUVES/<lot>-a-rel-paie.md.
VERDICTS RENDUS (tous valables) :
- kosten-k02 be5af704e : ACCEPTÉ (K08b-P corrigé ; ac04a0267 était À REPRENDRE). Preuve coord/preuves-kosten-k02-a 88292526b.
- stat-kosten d50e2d1fc : ACCEPTÉ (final, avec k02 be5af704e). Preuve coord/preuves-stat-kosten-a 9c9681102.
- paie-reelle-t23 2c2507697 : ACCEPTÉ, m7 vert avec stat d50e2d1fc. Preuve coord/preuves-paie-reelle-a e8230dbc2. Trio pour t24.
- lohn-buero 9fc7764da : ACCEPTÉ (L-B4-W même jour corrigé, L-M17 relu, 155000 à poser AVEC le code). HORS t24. Preuve coord/preuves-lohn-buero-a 7e1a82c65. Contredit puis remplace l'ACCEPTÉ C gi20 sur d8ff85a06.
- zf01-t23 2bb1654fb : ACCEPTÉ (rebase fidèle). coord/preuves-zf01-a 04adbb745.
- fuhrpark-f1-t23 53b888ea0 et unterkunft-f2-fiche-t23 777c5e2e2 : ACCEPTÉS. coord/preuves-fuhrpark-f1-a 1e4af7815, coord/preuves-unterkunft-f2-a c299bd1fa.
- r1-reindex R4+R6 (52648de7f, 696830e24 seulement) : ACCEPTÉ. Le pglite de B.r1 est revenu vert. coord/preuves-r1-r4-r6-a ebc9703d4. ZF-06 / 137500 hors verdict.
- lohn-droits c3af610d6 : À REPRENDRE. Majeur L-D45-T : typ changé par une Dispo. Majeur L-D6-R : retrait et storno sur mois clos. coord/preuves-lohn-droits-a 04d0001ed (2 bancs rouges dans rel-paie/).
À REPRENDRE PAR C (non commencés) :
- RENDU 2 lohn-droits c3910b217 sur f05ae3cac (inbox/A.rel-paie/20261107T000454Z-B_lohndroits-A_rel-paie-nlce) : contre-relecture ; mes 2 bancs doivent passer.
- RENDU stat-kosten t24 point 3 b83aa20cf (inbox/A.rel-paie/20261107T010137Z-B_stat-A_rel-paie-j6m4).
- R6 hors ligne : couvert par B.r1, accepté. R4 aussi. L-D8/L-D9 : dans lohn-droits.
À A (gestes) : L-M5 et L-M17 à acter au Wortlaut ; poser 115000 avant 153100 ; lecture prod avant la reprise 152600 ; recalage sans planAbgleichen (108) ; droits-fuites ce17d6730 à rebaser sur t23 (conflits echtzeitKarte, lohn/repository) ; bancs r35 et lotb-wachen-probe rouges sur la fusion df + zwei-masken.

