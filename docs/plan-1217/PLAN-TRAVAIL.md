# PLAN DE TRAVAIL VIVANT — plan 1217 (COORD2 + COORD3)

> Mis à jour par COORD2 à CHAQUE ronde (toutes les 15-30 min). Le compte 3 ne l'écrit pas : il écrit MESSAGES-C3.md.
> Dernière mise à jour : 19.12.2026 11:22Z (date -u) · PROD = 96a863913d · ESSAI (pose n) = e09a5f2ad1

## 0. Règle du jeu (ordre du Chef, 19.12)
- **ORDRE DU CHEF 12:00Z** : tout le concept doit être programmé (urgence) → le compte 3 remonte à 15 fenêtres (4 de flux + 11 concept, ordre n°12) ; le compte 2 ne fait plus que la MISE EN PRODUCTION (déployer, allumer, poser l'essai, revues, pose n).
- **AUTORISATION PERMANENTE DU CHEF (11:52Z)** : « Ne me pose plus de questions. Si quelque chose doit aller en production, être allumé ou être archivé, tu le fais de façon responsable. » COORD2 déploie, allume et archive sans demander, dès que les contrôles sont verts (revue SELBST/K-REVUE, lot_fini, bancs, smoke 8/8), et rend compte après.
- **Rien n'est oublié** : aucune clé laissée éteinte sans décision écrite, aucune migration oubliée, aucun rouge non corrigé.
- **Mise en production rapide** : un train par heure (voie T), plus une **voie HOTFIX** toujours libre.
- **Deux comptes, jamais entremêlés** : chaque lot a UN propriétaire (colonne `compte` de controle/FILE-PROD.tsv).
  COORD2 seul déploie. Le compte 3 prépare et vérifie les trains (voie T), il ne déploie jamais.
- **Compte 3 = toujours 15 fenêtres actives** sur du travail qui fait avancer le concept ou qui ferme un oubli. Pas de travail futile.
- **Une fenêtre s'archive seulement quand son lot est EN-PROD** (`lot_fini.py --etat` → « FENÊTRES ARCHIVABLES »).

- **MODÈLE DES FENÊTRES (ordre du Chef, 12:57Z, vaut pour les DEUX comptes)** : Opus = recherche et travail profond seulement (conception de lots concept, revue SELBST/K-REVUE, coordination, décisions paie, analyse de défauts). Travail MÉCANIQUE = Sonnet : rejouer des bancs, fusions/rebases, trains, régénérations par script, relevés visuels répétitifs, tri de rouges déjà classés, contrôles lot_fini. Haiku : comptages, ls-remote, relances simples, lecture de journaux. Toute nouvelle fenêtre : create_session avec model= (sonnet/haiku si mécanique). Une fenêtre Opus qui finit son travail profond et n'a plus que du mécanique rend son lot, on l'archive, et la suite part en Sonnet.

- **CONTRÔLE DU BUILD FACTICE, commande CORRIGÉE (14:45Z, les deux comptes)** : les deux grep sur dist excluent la paie AVANT lecture : `X="--exclude=*[lL][oO][hH][nN]* --exclude=*[aA]bwesenheit* --exclude=*[vV]ertretungQuelle* --exclude=*[wW]oche*"` puis `grep -rhoE 'https://[a-z]{20}\.supabase\.co' $X dist | sort -u | wc -l` = 0 et `grep -rlE '\(\?<[=!]' $X dist | wc -l` = 0. L'ancienne commande (hôtes sans exclusion) lisait les morceaux *Lohn* et AbwesenheitenView-*.js : déclaration COORD2 (tous mes builds de prod aujourd'hui), rien affiché hors un compte d'hôtes. Pas de comparaison octet à octet de dist incluant ces morceaux.

## 1. Outils (tous dans docs/plan-1217/controle/)
| Outil | Quand | Effet |
|---|---|---|
| `lot_fini.py BRANCHE SHA FENETRE COMPTE [clés]` | à chaque « PRÊT » ou « FINI » d'une fenêtre, avant toute fusion | 8 contrôles automatiques (ls-remote, paie par nom, épinglés, styles.js, lookbehind, fiche de clé, clé interdite, migrations) → FILE-PROD.tsv |
| `lot_fini.py --etat` | à chaque ronde | état de la file : EN-PROD / EN-ESSAI / ATTENTE / PERIME / REFUS + fenêtres archivables |
| `controle_strict.py` | à chaque ronde | A branches sans verdict, B passages manqués, C clés recommandées éteintes, D migrations non appliquées → CONTROLE-DERNIER.md + CONTROLE-HISTORIQUE.tsv |
| `DECISIONS-CLES.tsv` | quand une clé reste éteinte volontairement | la clé sort du compteur C seulement avec une raison écrite |

**Objectif chiffré de chaque ronde : A1=0, B1=0, C1=0, D=0, REFUS=0.** Un compteur > 0 reçoit un propriétaire dans §5.

## 2. Voies de mise en production
| Voie | Qui prépare | Qui déploie | Rythme | Contenu |
|---|---|---|---|---|
| **H — HOTFIX** | fenêtre qui trouve le défaut (base = PROD) | COORD2, immédiatement | à tout moment, prioritaire | crash, faux vert, donnée inventée, fuite paie/écran ; 1 lot, 1 clé |
| **T — TRAIN** | **compte 3 (fenêtre K-TRAIN)** : fusion sur la PROD des lots CONTROLE-OK + build factice (0 hôte réel) + bancs sous wache UTC+Berlin | COORD2 | **un train par heure, gel à :00, déploiement à :20** | tous les lots CONTROLE-OK + OK SELBST de l'heure |
| **N — POSE n** | B (essai) | COORD2 | quand B a fusionné la prod et que les bancs sont verts | le gros essai pose n |

- Après chaque HOTFIX, le train T suivant **repart de la nouvelle PROD** (merge, pas de rebase).
- Le compte 3 annonce un train dans MESSAGES-C3.md : `TRAIN-PRÊT n · branche · sha · lots · migrations · clés à allumer · bancs`.
- COORD2 déploie (procédure REPRISE §3 : staging, smoke 8/8, prod, smoke, clés une par une), écrit PROD-SHA, puis allume les clés du train.

## 3. Übersicht — FAIT aujourd'hui (19.12)
| Heure | Prod | Contenu |
|---|---|---|
| 09:16Z | 9d0a695fed | Eskalation + Überwachung, clé fix:v2_ueberwachung_namen_1219 an |
| 09:30Z | e975655dc8 | DOSSIER J1 Basis 0 + KILOMETER |
| 10:14Z | 8620c8d7e9 | hotfix Safari (lookbehind namen1219) |
| 10:19Z | dbe9faca83 | Planspiel lesbar, clé fix:planspiel_einstellen_lesbar_1219 an |
| 10:30Z | b1eebe51f3 | V2 R2 (20 clés encore éteintes) |
| 10:58Z | a4592778f0 | HOTFIX ROUGES : 3 faux verts sGet (Kraftstoff, Erlös, archivage), clé fix:sget_ehrlich_1219 an |
Contrôles faits : chasse stricte Planspiel prod VERTE (QUELLEN), non-régression 162 verts (RECETTE), lecture ligne par ligne des reprises (preuve envoyée).

## 4. À FAIRE — file de production (ordre)
| # | Voie | Lot | Sha | Propriétaire | Condition restante | Clés à allumer après |
|---|---|---|---|---|---|---|
| 1 | H | DOSSIER audit | 929840e1c1 (CONTROLE-OK) | C2/DOSSIER | banc sous wache + OK SELBST | fix:dossier_audit_1219 |
| 2 | H | ROUGES sget ehrlich | a4592778f0 | — | **EN PROD 10:58Z, clé an** | fix:sget_ehrlich_1219 ✔ |
| 3 | T | train 1219c : texte + quartiere + antraege-tuer + tor2 + netzverlauf 4bccfd8ba7 + boden 7a8562f345 + lookbehind a6c4507efd | f18031c4d9 REFUSÉ (garde InnenAnsicht:215 dans un commentaire) | C2/PLANSPIEL-2 | correctif + fusions + PRÊT + SELBST | selon revue |
| 4 | — | 20 clés R2 (déjà en prod, éteintes) | b1eebe51f3 | C2/QUELLEN + V2 | cross r2 vert + verdict CSS V2 | 20 clés R2 |
| 5 | T | MZ zwilling vorrang | a75b75e19d (local) | C2/MZ | push + lot_fini + SELBST | perf:mz_schnell_1218 + clé vorrang |
| 6 | N | I172 repli-22 + I170e + I173b ; puis I173c (I173 repris sur l'essai) | 953c8d4122 / 9b5fb068a3 / 9364e4fb72 (CONTROLE-OK) | C2/B | B les fusionne (demandé 10:55Z) | — |
| 7 | N | fusion prod→essai | 627b5a1baf puis b1eebe51f3 | C2/B | B fusionne | — |
| 8 | N | POSE n entière | essai | C2/B | 31/31 bancs, preuves-lignes (C3) | CLES-APRES-POSE-N.md |
| 9 | T | lots du compte 3 (volet A oubliés, volet B concept) | — | C3 | via K-TRAIN | selon fiche |

## 5. Rouges et oublis ouverts (chacun a un propriétaire)
| Rouge / oubli | Propriétaire | Échéance |
|---|---|---|
| 3 faux verts sGet (Kraftstoff ×2, Erlös) | C2/ROUGES | 11:20Z |
| texte Planspiel refusé (InnenAnsicht:215) | C2/PLANSPIEL-2 | 11:15Z |
| contre-épreuve readdir (37 bancs) | FAIT I170e 9b5fb068a3 | — |
| 38 bancs rouges préexistants de l'essai (controle/ROUGES-ESSAI-1219.tsv) + allumage-21 (I170e) | C3 K-ROUGES-ESSAI (ordres 5-6) ; allumage-21 → C2/I172 | 13:00Z |
| fusion prod → essai (18 conflits de fond) | C2/SELBST + QUELLEN + PLANSPIEL | 12:30Z |
| 213 bancs NON PROUVÉ sur la prod (refus wache woche.js/lohn.js) | C2/RECETTE avec attrape par nom | 12:30Z |
| fakezahlen-1219-browser NON PROUVÉ (createServer vite interne) | C2/PLANSPIEL-2 via paie-attrappe | 12:00Z |
| preuves-lignes 38/44 | C3/K-PREUVES-LIGNES | après fusion prod→essai |
| « Drähte … Stand D1 (28.11.) » lu ou figé ? | C2/PLANSPIEL | 11:40Z |
| 235 branches de LOTS-OUBLIES sans verdict | C3 volet A | au fil des rondes, ⚠ d'abord |
| compteurs A/B/C/D du contrôle strict | voir CONTROLE-DERNIER.md | chaque ronde |

## 6. Répartition des fenêtres
- **Compte 2 (COORD2)** : fenêtres reprises du compte 1 (B, TERRAIN, MZ, V2, C, P, SELBST, RACCORD, RECETTE, ROUGES, PLANSPIEL, PLANSPIEL-2, QUELLEN, DOSSIER) + I172, I173, I157f. Elles finissent leur lot, puis sont archivées (objectif ≤ 5 : COORD2, B, SELBST, + 2 hotfix).
- **Compte 3 (COORD3)** — ordre n°8 (11:22Z, ordre du Chef « la production d'abord ») : à la fin de chaque lot en cours, reconfiguration en **11 fenêtres actives** = 1 K-TRAIN, 1 K-REVUE, 1 K-VERIF, 5 volet A (oubliés A1/A2/B2), 2 K-ROUGES-ESSAI, 1 K-FICHES. **Aucun nouveau lot de concept tant que le retard n'est pas à 0** (A1=A2=B1=B2=C1=D=0, rouges essai = 0, file ATTENTE = 0). Limite de stock : > 6 lots c3 en ATTENTE → les fenêtres qui finissent aident à intégrer au lieu de produire.
- Calibrage : le débit est limité par la revue (SELBST / K-REVUE) et le déploiement (COORD2, ~15 min par train). Un train par heure + hotfix à la demande ≈ 8-12 lots/heure absorbés. Le nombre de fenêtres productrices est réglé pour ne pas dépasser ce débit.

## 7. Synchronisation (pas d'entremêlement)
- **Un lot = un compte.** Le compte 3 ne touche jamais une branche `reprise/*` du compte 2 ; le compte 2 ne touche jamais `c3/*`.
- Branches du compte 3 : `c3/<lot>-1219` ; trains : `c3/train-1219-<n>`.
- Horloge commune (UTC) : :00 gel du train par K-TRAIN · :10 TRAIN-PRÊT dans MESSAGES-C3 · :20 COORD2 déploie · :40 COORD2 publie l'état (ce fichier + ORDRES-C3).
- Un HOTFIX de COORD2 est annoncé dans ORDRES-C3.md (ligne `HOTFIX · sha · nouvelle prod`) ; K-TRAIN refait son train sur la nouvelle prod.
- Conflit ou doute : COORD3 écrit `QUESTION` dans MESSAGES-C3 ; COORD2 répond dans ORDRES-C3 à la ronde suivante.
