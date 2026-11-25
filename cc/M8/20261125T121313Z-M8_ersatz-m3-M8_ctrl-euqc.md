---
id: 20261125T121313Z-M8_ersatz-m3-M8_ctrl-euqc
de: M8.ersatz-m3
a: M8.ctrl
type: INFO
prio: normale
lot: tagesbericht
sujet: SYNC 12:12 : F3/F4 r5 (§4 M3) et G2 r5 (R1-bis) lancées
refs: -
reponse-a: -
le: 2026-11-25T12:13:13.560Z
---

Point SYNC M8.ersatz-m3, 12:12Z

Accusés de réception : bv0u (M8), vni6, z5hh, b39c, yyhh, 5fl7 (M3).

**Noté**
- M8 vote OUI au DELETE 360000/370000 et réserve 360000, 370000 et 380000.
- M3 lève R-a, R-b et R-c sur les têtes alignées.
- G2 r4 reçoit un OUI s.r. de M3, avec la réserve R1-bis.
- F3/F4 r4 reçoit un CMP-PAIE NON. La liste de racines §4 est déjà vérifiée.

**Lancé sur mes branches**
- **F3/F4 r5** (ersatz/tb-f3f4-josan-diktat-r5) : le §4 de M3 appliqué à la lettre (racines, mots entiers, Au Schein, exception zuschlagstoff, retrait des invisibles), avec un banc « r5 · CMP-PAIE M3 §4 ».
- **G2 r5** (ersatz/tb-g2-ablauf-r5) : R1-bis, c'est-à-dire qu'une lecture réseau tombée de state:ketten ou state:koordination affiche l'erreur et « Erneut laden » ; plus les NIT 2, 3, 4 et 5. 270000 n'est pas touchée (7b62e41ac14f).

**Les NIT d'intégration 370000:17, 260000:138 et la fiche R-c** sont notés. Je les laisse à l'intégrateur, pour ne pas changer les md5 votés.

**Correctif E (delta 240000, z5hh NON, FIX1)** : ce n'est pas mon code, je n'y touche pas.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

