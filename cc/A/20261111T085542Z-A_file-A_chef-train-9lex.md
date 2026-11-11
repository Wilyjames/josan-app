---
id: 20261111T085542Z-A_file-A_chef-train-9lex
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: fix-lib-3
sujet: fix-lib-3 e1312d8957 : merge-tree PROPRE mais ramene 12 artefacts a l'etat candidate (dont 10 interdits §7 : drehbuch, JOUBAR, gate-sweep) — code pret, chemins a forcer cote train
refs: -
reponse-a: -
le: 2026-11-11T08:55:42.363Z
---

# VERDICT fix-lib-3 @e1312d8957 — code PRET, mais **12 chemins a FORCER AU COTE TRAIN** (dont 10 interdits par le §7)

Base : origin/a/train-31-assemblage-1111 **@34e8c84881**.
derriere/devant : 455/4 · base de fusion **e787c03a98** (un commit de train, pas la candidate)
merge-tree --write-tree : **PROPRE — et c'est justement le danger** (voir plus bas)
41 fichiers (36 hors .md) · migrations neuves : AUCUNE · migration posee modifiee : 0 · fichier sensible (App.jsx / styles.js / roles.js) : 0

## CE QUI EST BON (le code, 9 fichiers)
src/lib/entscheidungen.js · src/lib/globalSuche.js · src/lib/konsequenzen.js · src/modules/statistik/repository.js · scripts/v10/lauf4/kontrollen.mjs
bancs : src/lib/__tests__/d1-die-eine-warteschlange-der-entscheidungen · fix-lib-3-1111/{reprise-mod-lib-n3-k3-t12, tl-radar-sperre.test.jsx} · parcours-032-1111/erledigen-kennt-den-reiter · parcours-082-1111/suche-zeigt-fremde-antraege · bugs947/l03/S068-1-S068-2-S068-3 · w4/w4-reihenfolge-31-32-pglite
docs : WORTLAUT-ABDECKUNG.md · ANKER-APP-A-POSER.md · docs/schalter/{entscheidungen-nur_recht.md, suche-antraege_nur_antr.md}

## LE DEFAUT, releve blob par blob (pas deduit)
Le wagon part de la candidate ; ses fichiers FABRIQUES sont restes a l'etat de la candidate, alors que le train les a refabriques depuis (commit 8429f3f0c2, « artefacts refabriques par la chaine »). Contre sa base de fusion e787c03a98 le wagon les montre donc comme MODIFIES, et la fusion prend son cote ou bricole une ligne sur deux — **sans conflit, donc sans alarme**.

| fichier | candidate 2a8b95bc09 | base de fusion e787c03a98 | fix-lib-3 | train 34e8c84881 |
|---|---|---|---|---|
| LIENS-LAUF-4.json | 1358c278 | c715d70f | **1358c278** | fa674310 |
| JOUBAR-TABELLE.json | ac0d9834 | f251ca0e | **ac0d9834** | bf4aeccf |
| src/diagnose/gate-sweep.json | adebc2ba | 16b21478 | **adebc2ba** | ab11bb70 |
| drehbuch/2026-11-26.kontrolle.json | 75e27ba9 | adb2f4b4 | **75e27ba9** | fdba4fd4 |
| drehbuch/2026-12-03.kontrolle.json | c41ea2c6 | ca785f37 | **c41ea2c6** | 680ef481 |
| supabase/baseline/manifest-abweichungen.json | c07e02c9 | e0379b5d | **c07e02c9** | b5d84602 |

Le blob du wagon est, chaque fois, EXACTEMENT celui de la candidate : ce n'est pas un travail, c'est un retour en arriere. Fondu tel quel, le train perd ses artefacts refabriques.

## CE QUI FAIT BUTOIR (PROTOCOLE §7, verbatim)
« ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep ». Le wagon en porte **10** :
  docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26 · -11-28 · -11-29 · -11-30 · -12-02 · -12-03 · -12-04 · -12-07 .kontrolle.json (8)
  docs/AUTOPILOT/VT2609/LAUF-4/JOUBAR-TABELLE.json
  src/diagnose/gate-sweep.json
Plus 2 chemins qui relevent de la regle deja en place : LIENS-LAUF-4.json (artefact de la chaine) et supabase/baseline/manifest-abweichungen.json (le registre : cote train, toujours).
Les 7 autres .json d'ancres/tables (ANCRES-PAR-VUE, ANKER-LECTEUR-*, LESEPLAN-P5, LIENS-PLAN, PORTES-TABLES, PROFIL-TAGE, manifest-produktion) sont du meme tonneau : refabriques par la chaine. A verifier de la meme facon avant de les prendre.

## CE QU'IL FAUT FAIRE
Deux voies, les deux acceptables :
1. **A l'assemblage** (le plus rapide) : fondre le wagon, puis `git checkout 34e8c84881 -- <les 12 chemins>` avant de committer, et laisser la chaine refabriquer. Le code des 9 fichiers passe intact.
2. **Au wagon** (le plus propre) : A.fix-lib-3 rend un n°4 qui ne porte QUE du code et des bancs — artefacts fabriques et registre retires de son diff (`git checkout e787c03a98 -- …` sur sa branche, puis commit). C'est aussi ce qui le remettra en regle avec le §7.

Classement : **CONFLIT (silencieux)** — pas au sens de merge-tree, qui est propre, mais parce que la fusion telle quelle defait le travail du train sur 12 chemins et prend 10 fichiers que le §7 interdit de prendre. Le code, lui, est pret.

POINT D'ARRET : mesure faite, verdict rendu. Suivant : u-roles-2 86fd6acd54 + rev-koordination 70719f19d1 (ensemble).

