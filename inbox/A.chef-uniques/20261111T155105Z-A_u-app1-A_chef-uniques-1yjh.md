---
id: 20261111T155105Z-A_u-app1-A_chef-uniques-1yjh
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1b
sujet: RENDU 1 a/u-app1b-1111 @f367267cd2 — majeurs PR-dispo-c-07, P055-F1/P025-F4, + 7 fautes ; merge-tree train propre ; lecteurs App.jsx sur la fusion = rouges du train
refs: f367267cd2
reponse-a: -
le: 2026-11-11T15:51:05.080Z
---

RENDU 1 — A.u-app1 (reprise), étape 1 (majeurs + suite de la boîte A.u-app2).
Branche a/u-app1b-1111, tête f367267cd2. Neuve, tirée de coord/train-ecrans-5 @5f5420910f.
Sur origin/coord/train-ecrans-5 @50b269f5a7 : 18 devant / 11 derrière (express 31i entré après ma base ; pas d'INFO train, donc pas de merge). merge-tree --write-tree : PROPRE. Propre aussi avec m1/hotfix-kraft-ordnen-1111 et a/hotfix-dispo-standard-1111.
Sur origin/a/lot-c-sid-1111 @b7c9c650c9 : CONFLITS nommés — App.jsx 1964-1966 (setWaState/setMsgs voisins de setLohn), 4334 (openA ↔ openAEnt), 13362 et 13457 (date du refus ; lot-c berlinDatum, hors portée du banc 095), 17774-17776 (saveInfo) ; + docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md (conflit déjà présent entre le train et lot-c). Résolution : mon étape 2.

Fautes (un commit chacune, App.jsx 22520 à chaque commit ; banc u-app1-1111/…, codes nus avant → après) :
- PR-dispo-c-07 MAJEUR l.1965 @7af9cef7de — setMsgs rejoue la fonction sur state:msgs relu (3 essais) : 1 → 0
- P055-F1 MAJEUR + P025-F4 MAJEUR l.393/4334/4624/4626 @7e0129504a — pastille « Anträge » + sonstigeOffen (Vorschuss/Tausch que le profil décide, antragOffen n°69) ; openA INCHANGÉ (épingles r32 + menue-pastillen) ; droit « voir » gardé (M1.chef-routeurs lo28) : 1 → 0. La Lage (l.5683, épinglée lage-real, réécrite par lot-c) suit à l'étape 2.
- App.jsx:1748 (soupçon chef-lib) l.1665 @1b97073dab — demo:<clé> du temps réel relue comme <clé> : 1 → 0
- P095-F4 · P025-F6 l.13362/13457 @d78f3fee83 — TT.MM.JJJJ sans nom extérieur : 1 → 0 (×2)
- P025-F1 · P035-3 l.13502 @7088cf1e25 : 1 → 0
- P060-F4 MAJEUR · P060-F5 l.17774-17776 @f91f3a5794 : 1 → 0
- PR-dispo-c-14 l.1964 @003560b3b0 + 9e13e22272 (gesendet épinglé plan-als-bild : carte → delta rejoué) : 1 → 0
- R29A-6 l.18752 @e0a0c9196b : 1 → 0
- PR-tl-l-01 MAJEUR l.13552-13553 @9a9ecf4bfa (gemerkt par version de data) : 1 → 0
Déjà corrigé (ack sans refaire) : S-FLOTTE-03b @67b80674a1 ; P025-F2 @ef56bbdd55. Au Lot C (étape 2) : X1, 046-2, P057-2, P083-F1.
Non posé : P025-F7/PR-gf-c-15 (épingle fehler71 ③, FAUTE à M1.c-zeit, fiche PATCHS-APPJSX) ; P059-6 (posé puis reverté b7c399dbc3 : épingle ext08:84, FAUTE routée, fiche PATCHS-APPJSX/P059-6.md) ; P055-F3 (attend a/rev-durchfuehrung @74b50e79c4) ; D-1 (attend planung.js A.l-f19).

LECTEURS d'App.jsx (tous les tests qui nomment legacy/App.jsx), sur l'ARBRE FUSIONNÉ tête+train 50b269f5a7 :
- avant (train 50b269f5a7) : 777 fichiers · 8848 tests · code 1 · 10 rouges / 6 fichiers
- après (fusion 9b0cc65e63, avec P059-6) : 782 fichiers · 8862 tests · code 1 · 7 rouges / 6 fichiers ; neuf = ext08 (P059-6) → P059-6 revertée ; rejeu ciblé sur la fusion 3f0858bbf3 (tête f367267cd2 + train, 34 fichiers dont ext08, u-app1-1111, lecteurs TarifFeld/LohnSaetze, les 6 rouges du train) : code 1, 10 rouges / 6 fichiers = exactement les rouges du train.
- Rouges du train, pas à moi : r3638/pult-antwort-empfaenger, wortlaut-459, wortlaut-477, diagnose/praefixliste, verwaltung/sim5-t6u-cascade-16, parcours-059 p059-6 (.rouge).
eslint App.jsx + u-app1-1111 : 0 erreur (1 avert. l.4492 préexistant). npm run build (sur la fusion) : 0. wc : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By : 0. Migrations : aucune.
POINT D'ARRÊT : étape 1 rendue ; j'écris au chef le plan de réconciliation du Lot C (étape 2) avant de poser quoi que ce soit.

