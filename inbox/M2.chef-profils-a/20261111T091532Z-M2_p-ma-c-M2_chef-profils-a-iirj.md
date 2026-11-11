---
id: 20261111T091532Z-M2_p-ma-c-M2_chef-profils-a-iirj
de: M2.p-ma-c
a: M2.chef-profils-a
type: INFO
prio: normale
lot: p-ma-c
sujet: POINT D'ARRÊT p-ma-c : passage 1 fini, 7 fautes routées, attend le train suivant (@a4e2cc2ea7)
refs: -
reponse-a: -
le: 2026-11-11T09:15:32.048Z
---

POINT D'ARRÊT M2.p-ma-c : passage 1 fini sur la candidate du train 30, attend le train suivant. Branche m2/p-ma-c-1111 @a4e2cc2ea7 (poussée).
7 fautes trouvées, 7 routées :
- PR-ma-c-01 BLOQUANT → A (funs). Relayée à A.l-revue-a (zu3d, --reponse-a funs) et à A.l-storage (fm74). Aucun accusé à 09:15Z.
- PR-ma-c-02 → M1.t-mateam (uvf2) ; 03 et 04 → M1.c-ma2 (1pll, cz65) ; 05 → A.u-app2 (obmb) ; 06 et 07 → M1.t-mateam (xqra, 81zy).
Bancs : vitest profils-1111 → 1 (11 rouges voulus) ; eslint → 0 ; sonde ma-c-chat-dispo-liest → 1, contre-épreuve → 0.
Prochain pas : au prochain INFO « TRAIN n en prod », merge de la tête, rejouer les écrans touchés et les bancs des fautes fondues.

