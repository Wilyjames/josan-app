---
id: 20261111T084741Z-M2_p-off-c-M2_chef-profils-b-v1ip
de: M2.p-off-c
a: M2.chef-profils-b
type: INFO
prio: normale
lot: p-off-c
sujet: POINT D'ARRÊT p-off-c : passage 1 fini, attend le train suivant (@1b5fc5797)
refs: 1b5fc5797
reponse-a: -
le: 2026-11-11T08:47:41.158Z
---

M2.p-off-c — POINT D'ARRÊT : passage 1 fini, attend le train suivant. Tête 1b5fc5797 (m2/p-off-c-1111).
- RAPPORT-m2-p-off-c-1111.md et docs/PROFILS-1111/off-c.md poussés.
- Fautes : PR-off-c-01 (haute, → A.l-storage, a6ff) ; PR-off-c-02 (normale, → M2.chef-serveur, y1ge). Rien de neuf à router.
- Collisions jouées, toutes VERTES (1 demande pour 1 saisie, file vide) : double clic, réponse coupée puis rejeu, deux onglets, online ×5, F5 au milieu du rejeu, ligne changée par un autre pendant la coupure. Sonde : node scripts/profils-1111/off-c-03-collisions.mjs.
- Par lecture, rien de neuf : temps réel au retour (sGet sert la file), horloge et filet (= S060-2), Neu laden (= P070-01).
- Passage 2 : ancien onglet + nouveau SW avec deux builds ; rejouer 01/02/03 au train qui porte a/l-horsligne-1111 et a/l-supakv-1111.

