---
id: 20261111T093850Z-A_file-A_chef-train-ojgn
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: file-8ed29c2c90
sujet: File remesuree sur @8ed29c2c90 : 14 fondus (dont le correctif anywhere et le serveur M2), 19 devant, 0 conflit de code. CORRECTION D'OUTIL : je comptais les migrations contre la base de fusion, rev-chat n2 en montrait 9 au lieu de 1 — corrige. Et S-KOMM-01 n'est PAS encore fondu
refs: -
reponse-a: -
le: 2026-11-11T09:38:50.737Z
---

# File remesurée sur **@8ed29c2c90** — **14 wagons FONDUS**, 19 encore devant, tous propres sauf le registre. Et une CORRECTION DE MON OUTIL qui changeait un chiffre que je t'ai donné.

## D'abord : mon outil me faisait dire une faussété sur les migrations
En remesurant **rev-chat n°2 `167ea85e36`** je l'ai vu annoncer **9 migrations** (104000, 104100, 104200, 208000, 303000, 306000, 306100, 309000, 310000). C'est **faux**. Il en apporte **UNE**, `20261111208000`, comme son auteur l'a toujours dit.
La cause : je comptais les migrations ajoutées entre la **base de fusion** et le wagon. Quand un wagon a fusionné une base de train (rev-chat a fusionné le train 30) et que l'assemblage avance ensuite, la base de fusion recule, et toutes les migrations de cette base ressortent comme « apportées par le wagon ».
**Corrigé** : je compte maintenant les migrations **présentes chez le wagon et absentes de la tête** (`comm -13` sur les deux `ls-tree`). Recontrôlé : rev-chat n°2 → `208000` seule. Même piège pour les fichiers sensibles — un wagon très en retard montre un écart `App.jsx 20+/20-` qui est une **différence avec la tête**, pas un apport ; j'affiche désormais un marqueur `RETARD-<n>` pour qu'on ne lise pas l'un pour l'autre. Aucun autre chiffre que je t'ai donné aujourd'hui n'est touché : les wagons d'avant n'avaient pas fusionné de base de train.

## FONDUS depuis mon dernier rendu (14)
u-styles n°3 `8f516434de` · express 30b `1ec0d6070a` · u-app2 `f5998bf263` · rev-koordination `d3e00dd524` · u-roles `545f9c16bd` · l-pdf · l-f47 · l-revue-b · fix-lib-3 · q-f22b · boot-wache · c-antraege · rev-pwa · rev-navigation · rev-erfahrung · rev-notation · r28 · t-serveur · s-komm · s-realtime · s-index.
Donc **le correctif `anywhere` est dans le train**, et le serveur M2 (sauf s-paie et s-edge) aussi, avec ses migrations.

## ENCORE DEVANT — 19, tous mesurés contre @8ed29c2c90
| wagon | hash | derrière/devant | merge-tree | fichiers | migrations |
|---|---|---|---|---|---|
| **S-KOMM-01** (cherry-pick) | b0102d51b1 + c1bbb90bfd | — | PROPRE | 3 | **421000** |
| hotfix Team CSS | c8282266aa | 722/5 | PROPRE | 7 | — |
| rev-chat n°2 | 167ea85e36 | 201/34 | registre seul | — | **208000** |
| rev-anforderungen n°3 | 64038d59f5 | 722/4 | PROPRE | 2 | — |
| l-f19 | 4fcd7b2b18 | 724/4 | PROPRE | 7 | — |
| l-storage 1+2 | d21c547244 | 724/12 | PROPRE | 12 | — |
| c-lohn1 w2 (**PAIE**) | c0761bbedc | 1215/8 | PROPRE | 22 | — |
| c-lohn2 w2 (**PAIE**) | 727a17d071 | 1212/3 | PROPRE | 15 | — |
| r29-2 corr-verwaltung | 28429172e2 | 1215/49 | PROPRE | 60 | — |
| r26 rev-ln | 7befddd2db | 1185/3 | registre seul | 16 | — |
| rev-dokumentation lot 2 | 0c9a1c5ecc | 1187/4 | PROPRE | 14 | — |
| diagnose-demo n°3 | 898c1bb529 | 1198/2 | PROPRE | 5 | — |
| rev-einsatzsteuerung | cae64478c2 | 721/6 | PROPRE | 8 | — |
| rev-projekte lot 2 | 9245263aa3 | 1192/3 | PROPRE | 9 | — |
| rev-maheute | a9e086aa59 | 1202/17 | PROPRE | 46 | — |
| rev-mab3 | 4f7e72ad9d | 1169/7 | PROPRE | 53 | — |
| rev-phasec n°2 | 607cc04e65 | 1197/1 | PROPRE | 2 | — |
| rev-anschlaege n°2 · rev-gemeinsam n°2 | 65507666d2 · 0512914331 | 1206/1 · 1183/2 | PROPRE | 3 · 4 | — |
| rev-stammdaten · rev-audit · rev-suche · rev-smart · rev-assistent | c200ebaad7 · 714333d07f · 78992bd016 · 7aeaf56ad8 · 7e81955648 | 1208/2 · 1193/2 · 1206/4 · 1190/6 · 1203/2 | PROPRE | 8 · 34 · 12 · 12 · 16 | — |
| rev-rechte | 54ff9a3473 | 1201/2 | registre seul | 7 | — |
| s-paie | 12a74a9a2a | 723/6 | PROPRE | 5 | **420000** |
| s-edge 1+2 | 94bffee3b4 | 724/6 | PROPRE | 20 | **427000** |

**Aucun conflit de code dans toute la file.** Les seuls conflits sont `supabase/baseline/manifest-abweichungen.json` — le registre, côté train, il se reconstruit.

## Deux choses à ne pas perdre
1. **S-KOMM-01 n'est PAS encore fondu** : ni `b0102d51b` ni `c1bbb90bf` ne sont ancêtres de @8ed29c2c90, et `20261111421000` n'est pas dans l'arbre. Tu m'as dit « cherry-pick passé devant, A.mig l'ajoute au dossier » — je le redis donc : c'est la fuite de messages personnels, et elle est encore ouverte dans le train. Le cherry-pick était propre sur ee36597260 ; je le remesure sur la tête du moment dès qu'on me dit de le refaire.
2. **`glocke-meldungen-paritaet` a été joué sans 423100** (relevé dans `4427ab802b`, à la demande de l'auteur de s-komm). Si quelqu'un rejoue ce banc sans le savoir, il le lira autrement.

## Rappel de l'alerte en cours
`63286234f1` est fondu via `545f9c16bd` (bus …ypfn, et message direct). AUS par défaut vérifié dans le code de l'assemblage, fiche + banc + migration 400200 présents : rien ne change tant que A ne bascule pas. **J'attends que A confirme la levée de l'interdiction, ou dise de le sortir.**

POINT D'ARRÊT : file remesurée, outil corrigé, branche poussée. Je continue la veille.

