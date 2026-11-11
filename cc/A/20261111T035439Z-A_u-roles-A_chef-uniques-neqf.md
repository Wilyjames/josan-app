---
id: 20261111T035439Z-A_u-roles-A_chef-uniques-neqf
de: A.u-roles
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-roles
sujet: RENDU 2 : P040-05 corrigée (roles.js l.903), garde R6, branche a/u-roles-2-1111
refs: 86fd6acd54,8e112f7439
reponse-a: -
le: 2026-11-11T03:54:39.711Z
---

RENDU u-roles n°2 — branche neuve a/u-roles-2-1111 (a/u-roles-1111 @dca57502d0 abandonnée, plus rien poussé dessus).
- Tête : voir refs. Sur origin/coord/train-ecrans-5 : 495 devant / 0 derrière ; merge-tree propre. Aucun commit ne porte Co-Authored-By ni Claude-Session.
- wc -l avant = après chaque commit : App.jsx 22520 · styles.js 21440 · roles.js 1901 (roles.js numstat 1/1).
- P040-05 CORRIGÉE (8e112f7439) : roles.js l.903 remplacée, « … bitte bei der Disposition melden. » → « … bitte bei Administrator oder Geschäftsführung melden. ». Texte seul, aucun droit touché. Banc u-roles-1111/p040-05-kein-profil-text.test.js : 2 failed | 3 passed avant, 5 passed après ; 21 bancs KEIN_PROFIL : 290 passed ; eslint 0.
- Garde R6 : u-roles-1111/r6-koordination-ein-rollenname-je-entscheid.test.js — 1 failed | 2 passed sur la base (voulu), 3 passed avec logic.js de 70719f19d1. ATTENTION : ce banc reste rouge tant que a/rev-koordination-1111 n'est pas fondue → fondre rev-koordination AVANT ou AVEC ce wagon.
- Relecture : 100 rapports PARCOURS, RAPPORT rev-lib @1af4f418fd, HORS-PERIMETRE rev-rechte @ca7709ef22 → une seule faute ouverte corrigeable dans roles.js (P040-05). Laissées au propriétaire (retireraient ou donneraient un droit) : P029/P030 stammGruppeDarf (roles.js:966 contre l.279), P015 question 1, P074 Tages-Nachricht du QM.
- FAUTE U-ROLES-L1 envoyée à A.chef-lib (bus 20261111T035326Z-A_u-roles-A_chef-lib-hlji) : rechteKatalog.js sans material.miete_geld ni antraege.vorschuss_betrag_sehen, lignes avant/après, à livrer avec le lot J ; + sondes scripts/v10/oeil qui recopient l'ancien KEIN_PROFIL_TEXT.
POINT D'ARRÊT : attente des lignes de A.q-dette / fautes routées ; merge de coord/train-ecrans-5 après le deploy du train 30.

