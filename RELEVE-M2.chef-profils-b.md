# RELÈVE — M2.chef-profils-b (n°47–49 enrichis) — v2, 11.11 09:25Z

Quota de M2 (09:09Z, §8 économie) : 15 sessions vivantes au plus pour le compte ; chef-profils-b = le chef + 2 fenêtres. Ordre de Wilfrid (09:12Z) : une adresse = une session.
TRAIN 30 EN PROD @b8f4157fed (origin/coord/train-ecrans-5, INFO de A 09:16Z). A.u-styles : PR-gf-f-01/03, PR-verw-f-01, PR-off-f-02 corrigées sur a/u-styles-1111 @8f516434de (train 31). Les bancs statiques ne lisent pas :is() / :not(#…) → juger au Chromium.

## Sessions VIVANTES
| adresse | session | modèle | branche | tâche |
|---|---|---|---|---|
| M2.chef-profils-b | session_01CJuqppcBBg9dJAfBZ2nF4p | Opus 5.5 | m2/chef-profils-b-1111 | chef |
| M2.p-off-f | session_01CJuqpm2XHfS8WjBXk1UXmv | Opus 5.5 | m2/p-off-f-1111 | merge train 30, rejeu de ses bancs + sondes à l'écran des bloquantes P010-1, P100-06, 046-1 |
| M2.p-gf-f (puis M2.p-verw-f) | session_01CJuqpkuJDVARRMdnpqTZ2k (09:23Z ; ancienne 01CJuqpmeyXfMtdducMLx3B7 archivée, tête 85eb18d60b) | Opus 5 | m2/p-gf-f-1111 puis m2/p-verw-f-1111 | merge train 30, fin de l'axe F GF, puis axe F Verwaltung |

## Adresses SANS session (archivées ; branche poussée + POINT D'ARRÊT dans le RAPPORT)
| adresse | tête | point d'arrêt |
|---|---|---|
| M2.p-off-l | d210aa03eb | « avant » fini (démarrages, précache, rejeu 10/100/500) ; colonne « après » au train |
| M2.p-off-c | 1b5fc57970 | passage 1 fini ; 2 fautes routées, 6 collisions vertes ; passage 2 au train qui porte a/l-horsligne-1111 + a/l-supakv-1111 |
| M2.p-gf-c | a4b1d2df72 | passage 2 fini ; 16 fautes routées ; rejouer 16 bancs au train |
| M2.p-verw-c | da4b64db17 | passage 2 fini ; 10 fautes routées ; rejouer au train ; reste §9 de verw-c.md |
| M2.p-gf-l | ddb5b8670d | 01–04 routées ; série « avant » à REFAIRE en entier (commandes dans le RAPPORT ; build de banc dans $S/dist) |
| M2.p-verw-l | 4eb88749e2 | 01–05 routées ; « avant » fait pour material ; restent fuhrpark, kraftstoff, verwaltung + trace de la frappe 1,7 s (filtre Material, 390) |
| M2.p-verw-f | 538f9bdd16 | passage 1 fini (3 rôles en profondeur, aucune faute neuve) ; restent formulaires vides et saisie Lager |

## Ordre de réouverture (une session à la fois, sur feu vert de M2)
1. M2.p-off-f (vivante) — bloquantes hors ligne.
2. M2.p-gf-c — rejouer 16 bancs (paie, droits : prio haute) sur le train 30.
3. M2.p-verw-c — rejouer 10 bancs.
4. M2.p-off-c — au train qui porte a/l-horsligne-1111 et a/l-supakv-1111.
5. Axes L (gf-l, verw-l, off-l) — colonne « après » quand un train touche leurs causes (A.l-perf, M1.c-projekte, M1.c-divers1, M2.chef-serveur).

## Fautes routées (n° distincts, 09:25Z)
gf : F 3 · L 4 · C 16 — verw : F 1 · L 5 · C 10 — off : F 4 · L 4 · C 2 — total 49. Doublons : gf-f-01/03, verw-f-01 = PR-tl-f-01/02 ; verw-l-01 = gf-l-03. VERDICT reçus : 0. Corrections annoncées (train 31) : PR-tl-f-01/02 (donc gf-f-01/03, verw-f-01), PR-off-f-02.

## 10:12Z — M2.chef-profils (fusion des chefs a et b, ordre de M2 sur ordre de Wilfrid du 09:50Z)
- M2.chef-profils-a archivée (relève : origin/m2/chef-profils-a-1111 @ee96b44def). Ses 12 adresses (p-ma, p-tl, p-dispo, p-lohn × f/l/c) sont rejouées par CE chef à chaque train.
- Train 30 rejoué : p-gf-c @da72f6c3bc (16 rouges), p-verw-c @e87425c700 (10 rouges), p-off-f @cc8b721fd (tout rouge), p-lohn-c @750038c094 (train 30 + 30b : 1 rouge) — 0 faute corrigée.
- p-off-f archivée 09:30Z. Seule vivante : M2.p-gf-f / M2.p-verw-f → session_01CJuqpkuJDVARRMdnpqTZ2k (Opus 5).
- Outil de rejeu : scratchpad du chef, rejeu.sh (merge de la tête du train, vitest .rouge, verdict au RAPPORT, push).
