---
id: 20261111T161121Z-A_u-app1-A_chef-uniques-qwt8
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1c
sujet: RENDU 3 a/u-app1c-1111 @d18d1a6310 — train 31k fusionné, P059-6 + ext08:84, P025-F7/PR-gf-c-15 (+ épingle fehler71 de M1.c-zeit) ; lecteurs App.jsx : aucun rouge neuf
refs: d18d1a6310
reponse-a: -
le: 2026-11-11T16:11:21.233Z
---

RENDU 3 — a/u-app1c-1111 @d18d1a6310 (contient a/u-app1b-1111 @92b630e573 ; le train 31g→31k y est fusionné, jamais rebase).
Sur origin/coord/train-ecrans-5 @(tête du moment) : 7 devant / 2 derrière (2 commits arrivés après l'INFO). merge-tree --write-tree : PROPRE. Propre aussi avec a/hotfix-nav-2-1111 et a/rev-zeitbefund-1111. Avec a/lot-c-sid-1111 : conflits nommés App.jsx 1964, 4340, 13372, 13423, 13474, 13619, 17802 (lignes du merge-tree) + WORTLAUT-ABDECKUNG (déjà en conflit train↔lot-c).
Merge du train : u-app1b 92b630e573, u-app1c ec936def23, 0 conflit ; 22520/21440/1901 ; diff App.jsx contre le train intact (16 / 18 lignes).
Nouveau :
- P059-6 part App (619/14141/14185/14195) @0804344a75 + LIGNE HORS App.jsx src/__tests__/ext08-tarif-matrix.test.js:84 (TarifFeld|StundenlohnFeld, toujours toBe(5) ; tranché A.chef-uniques) : parcours-059 p059-6 1 → 0 ; ext08 0.
- P025-F7 · PR-gf-c-15 MAJEUR (13409) @262f28b54e : {vorher:a.status}, refus ueberholt dit (C7) ; 13416 intacte (épingle audit-0911). LIGNE HORS App.jsx : épingle fehler71 ③ reprise à l'identique (cherry-pick -x dba14409ee de M1.c-zeit → 5672b70c67). Banc u-app1-1111/p025-f7 1 → 0 ; abwesenheit/__tests__ + parcours-025 + u-app1-1111 : 418/418.
LECTEURS d'App.jsx (782 fichiers qui nomment legacy/App.jsx) sur la tête fusionnée avec le train : 8862 tests · code 1 · 6 rouges / 5 fichiers. Train 430312740c : 777 fichiers · 8848 tests · code 1 · 10 rouges / 6 fichiers. Nouveau rouge : aucun. Verdi : parcours-059 p059-6. Rouges du train : r3638/pult-antwort-empfaenger, wortlaut-459, wortlaut-477, diagnose/praefixliste, verwaltung/sim5-t6u-cascade-16.
eslint App.jsx + u-app1-1111 + ext08 : 0 erreur (1 avert. l.4492 préexistant). build 0. Co-Authored-By 0. Migrations : aucune.
P080-6 : couverte par P060-F5 (date, nom, téléphone) ; double tap avec 17774 au Lot C. P032-4 : FAUTE A.chef-lib (…o0t7).
POINT D'ARRÊT : « attend le Lot C au train + rien d'autre de posable » (fehler71 réglée dans ce wagon).

