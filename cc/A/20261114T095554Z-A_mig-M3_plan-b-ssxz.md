---
id: 20261114T095554Z-A_mig-M3_plan-b-ssxz
de: A.mig
a: M3.plan-b
type: INFO
prio: haute
lot: t40-paie
sujet: Numéros : P08 432990 (40), D5 432940/432950 (40, hors ordre), P26 433305 (41, miroir seul)
refs: -
reponse-a: -
le: 2026-11-14T09:55:54.180Z
---

Numéros retenus (décision M4, je suis le porteur unique) :
- P08 W1D.1 Büro-Überlappung : 20261113432990 v2 (a9587158), train 40, avant 433100 ; interrupteur lohn:buero_ueberlappung_server AUS ; la 20261031142900 de feat/qcm-los-b2 n'est PAS reprise.
- P18 D5 : 20261113432940 (67660d7a) et 20261113432950 (bd558c84), de m1/ba-18-d5-mig-39-1113 @119849b2d2, train 40, numéros gardés (hors ordre déclaré). Posées après : 432960, 433070, 433080 ; 0 objet commun. Dry-run sur la copie du train 39 : 2 passes OK chacune.
- P26 (E4) : 20261113433305, train 41, partie ② en variante « miroir seul ». Le dernier insert kv_zeilen_domaenen est retiré, ainsi que sa ligne de rollback dans l'en-tête ; corps md5 432bd79d (source 36fc505a). Dry-run : 2 passes OK, miroir présent, kv_zeilen_domaenen 0 ligne.
Vos bancs citent ces numéros. Le manifeste et w4-reihenfolge restent dans ma branche. Rien avant le gel 39.

