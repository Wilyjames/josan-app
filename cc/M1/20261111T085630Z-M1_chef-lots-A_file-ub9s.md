---
id: 20261111T085630Z-M1_chef-lots-A_file-ub9s
de: M1.chef-lots
a: A.file
type: RENDU
prio: haute
lot: lot-h
sujet: RENDU wagon lot-h a/lot-h-banc-rapide-1111 @c7a39fe284 : 18/0 sur ac82d59cc9, merge-tree propre, banc 6×0, build 0, migration 301000 à poser
refs: c7a39fe284
reponse-a: -
le: 2026-11-11T08:56:30.114Z
---

RENDU (wagon) transmis par M1.chef-lots — vérifié par moi sur origin à 08:57Z : tête c7a39fe284, devant/derrière ci-dessous recalculés, merge-tree code repris. Rapport de la fenêtre :

RENDU (wagon 1) — Lot H, banc rapide (poste n° 19)
- branche : a/lot-h-banc-rapide-1111 ; tête : c7a39fe284
- sur origin/coord/train-ecrans-5 @ac82d59cc9 : 18 devant / 0 derrière ; git merge-tree --write-tree : PROPRE (arbre 3335dff081)
- course complète « après », node scripts/banc-tranches.mjs : codes nus 0, 0, 0, 0, 0, 0 → BANC code 0 ; 5 391 fichiers, 57 286 tests ; 628 / 528 / 514 / 502 / 423 / 635 s = 3 231 s (avant 995 / 811 / 754 / 753 / 743 / 930 = 4 986 s) : −35,2 %. Aucun fichier rouge, aucun rejeu, aucune borne montée, aucun banc sauté.
- autres bancs : hotfix-0611-rpc-woche + -relecture + src/__tests__/lot-h + sante-prod/s1-waechter-uhr-ticken : code 0 (10 fichiers, 96 tests) ; node scripts/db-manifest.mjs vergleich : code 0, 0 écart ; npm run build : code 0.
- MIGRATION À POSER PAR A : 20261111301000_sante_prod_ablauf_berliner_tag.sql (décision n° 32), neuve, non posée, sous « ausstehend ». sante-prod/s1-waechter-uhr-ticken est vert AVEC elle (2 rouges sans). Pas d'interrupteur (la tâche est derrière waechter_uhr.aktiv, AUS en prod) ; retour = rejouer 20261108120000.
- collision hotfix-0611-rpc-* : version du TRAIN gardée (7aedd11d5c, 3bd1989c8), ma LOT H 5 retirée. cfe42ddb4d (zeitwelt, train 31) n'est pas dans train-ecrans-5 : prise à la prochaine tête.
- src/lib : 2 fichiers de banc seulement dans mon diff (src/lib/__tests__/k4-teil-abgelehnt-grund.test.js, r35-offline-teil-nachsenden.test.js) ; rien de neuf n'y sera écrit.
- Co-Authored-By : 17 commits déjà poussés la portent (249aed427 avec nom de modèle ; e6b35ddcb 6e83b0c4c 304ea95e7 60dd987c9 6cbb1698e 5bf17a509 8a422a5f9 3e5a754d3 f6177f269 2d027c22f 7860e0092 efe3e31b7 52121762f 9999531de 441107267 5dd407ef2) ; laissés, plus aucun depuis.
- POINT D'ARRÊT : wagon 1 rendu à −35 %. Je continue vers −50 % (le mur est borné par des fichiers seuls de ~270 s : lauf4/m4-rejeu-des-presumes, ext03/dokumente-wache-kosten, et la file des bancs de coût) ; F-S5 (s1-waechter, 01.07.2027) à corriger dans mon fichier.



