# RELÈVE — M1.chef-routeurs (PROTOCOLE §8, 11.11 ~08:40Z)

Chef : M1.chef-routeurs, session `session_013TyqLEjPSCa3Kzixfi3Z8V` — **déjà sur Opus 5.5** (modèle changé dans l'app, conversation gardée) : pas de remplacement du chef, il remplace lui-même ses fenêtres.
Coordinateur : M1 (`session_013TyqLGhyv2URcc4LXyK47r`). Poste : n°15–17, répartir les fautes non réparties des parcours 021–100 + défauts de la Vidéo (AGENTS-1111 §2).
Train relu par toutes les fenêtres : `origin/coord/train-ecrans-5` @ac82d59cc9 (train 29, inchangé à 08:35Z).

## Silence de 03:58Z à 08:30Z
Même cause que A : les 4 fenêtres ouvertes (r16a, r16b, r16c, r17b) ont toutes atteint la **limite d'usage de 5 h** vers 03:58–04:00Z (« You've hit your 5-hour limit »), et le chef a été arrêté au même moment (redémarrage de son processus, notifications reçues à 08:33Z).

## Fenêtres

| adresse | session (Fable 5.2) | état | branche | tête poussée | parcours répartis | point d'arrêt | messages bus envoyés |
|---|---|---|---|---|---|---|---|
| M1.r15a | session_013TyqLH6xXWo14Ewd2Pixxw | FINI, archivée 03:56Z | m1/r15a-1111 | c40a9492a | 8/8 (021–028) | fini | 30 (dont 4 rectificatifs) |
| M1.r15b | session_013TyqLFzGfbe7dTEDmP3yo7 | FINI, archivée 03:50Z | m1/r15b-1111 | 68228a317d | 7/7 (029–035) | fini | 3 |
| M1.r17a | session_013TyqLGLtQAxVKMP6ttUTah | FINI, archivée 03:50Z | m1/r17a-1111 | 8be123df46 | 15/15 (071–085) | fini | 3 |
| M1.r16a | session_013TyqLH44QdTr4ddjWZJUPH (relance ; la 1re, session_013TyqLGnBRSqQBSZ86yoWSv, archivée à 0 : refusait le poste) | arrêtée (limite d'usage) | m1/r16a-1111 | **jamais poussée** | 0/12 (036–047) | rien d'envoyé sur le bus | 0 |
| M1.r16b | session_013TyqLF2ZJWwi2NbQsMe6rS | arrêtée (limite d'usage) | m1/r16b-1111 | 31dc8b364 | 3/12 (048, 051, 052) | reste 049, 050, 053–059 (ouvertes seulement) | 8 |
| M1.r16c | session_013TyqLHJ3mmoet6umvdecBo | arrêtée (limite d'usage) | m1/r16c-1111 | f185409af | 2/11 (060, 068) | reste 061–067, 069, 070 (ouvertes seulement) | 16 (le bus en porte plus que le tableau poussé : la relève relit le bus avant d'envoyer) |
| M1.r17b | session_013TyqLFVvbkr2weAuvCrwv8 | arrêtée (limite d'usage) | m1/r17b-1111 | dd9b60d89 | 9/16 (086–094) | reste 095–100, puis la Vidéo (V-nn) | 11 |

À 08:36Z, ordre de SAUVEGARDE puis ARRÊT envoyé aux 4 anciennes sessions (commit WIP sans Co-Authored-By, push, tête rendue). La relève sur Opus 5.5 repart de la tête poussée et **relit les messages déjà sur le bus** (`inbox/*/<id>-M1_<adresse>-*`) avant d'envoyer, pour qu'aucune faute ne parte deux fois.

## Fautes routées (bus, toutes fenêtres + chef) : 85 messages
A.u-app2 16 · A.l-revue-a 7 · M1.lot-j 4 · M1.c-kraft 4 · A.l-revue-d 4 · M1.c-zeit 3 · M1.c-lohn1 3 · M1.c-flotte 3 · M1.c-durch 3 · M1.c-components 3 · A.u-styles 3 · A.l-revue-b 3 · M1.lot-k 2 · M1.lot-c 2 · M1.c-projekte 2 · M1.c-material 2 · A.l-p030 2 · A.l-horsligne 2 · M2.s-droits 1 · M1.r32 1 · M1.r30b 1 · M1.r30a 1 · M1.r29a 1 · M1.r25 1 · M1.c-einsatz 1 · M1.c-divers2 1 · M1.c-antraege 1 · A.q-waechter 1 · A.l-supakv 1 · A.l-revue-c 1 · A.l-p098 1 · A.l-p083 1.
(Compte par messages bus, rectificatifs et transferts compris ; une ligne de faute par part de fichier est dans chaque `docs/ROUTAGE-1111/M1.<adresse>.md`.)

## Gestes du chef (bus)
- 03:56Z : 5 fautes src/lib parties à la mauvaise fenêtre avant la publication de `annuaire/A.md` → 5 TRANSFERT + 3 « ne prends pas » : P021-F5 part lib → A.l-revue-d ; P025-F2 part lib → A.l-revue-a ; P027-2 part audit → A.l-revue-c ; P028-1 part lib → A.l-p083 ; P068-F4 → A.l-p098. Le tableau de r15a (archivée) ne porte pas ce transfert ; ids `20261111T0356xxZ-M1_chef-routeurs-*`.
- 08:36Z : **P023-D1 adoptée** (DECISION de M1 `20261111T035556Z-M1-A-rpz0`, sans objection de A 04:03Z ni de M2 03:57Z) → fiches FAUTE : `20261111T083605Z-M1_chef-routeurs-A_u-app2-imm0` (+ rectificatif de lignes `…083621Z…-oc5b` : App.jsx:11099 et 11104) et `20261111T083608Z-M1_chef-routeurs-M1_c-flotte-ioa6` (FuhrparkBereich.jsx:1959/1970/1992/2035), interrupteur AUS proposé `kraftstoff:geld_einsatzleitung_maske`.

## Règles communes passées aux routeurs (la relève les reprend)
1. La clé des fichiers partagés est `coord/bus-1111:annuaire/A.md` (src/lib fichier par fichier ; partage A.l-revue-a/b/c/d) ; `annuaire/M1.md` pour les modules (src/ma → M1.c-ma1 ; src/diagnose → M1.c-divers2).
2. Avant d'envoyer au propriétaire, relire les têtes des lots non fondus (C, J, K, L) : faute déjà corrigée dans un lot → au LOT, banc .rouge du parcours à rejouer.
3. Ne plus router : R4 (pas un rouge du train), P029-3 (part avec le Lot C), P061-5 (déjà corrigée, ccd7c8945).
4. Une DÉCISION qui réduirait ce qu'un profil voit n'est pas une faute : remise au chef, qui la passe au coordinateur.
5. Aucune ligne Co-Authored-By portant un nom de modèle dans un commit (§7).

## Décisions en cours
Aucune ouverte chez le chef (P023-D1 adoptée et routée).

## Constat remonté à M1
Sur 029–035 et 071–085, presque tout ce qui était « ouvert » est déjà corrigé sur des branches a/rev-*, a/lot-*, a/fix-* hors train : le goulot est la montée de ces wagons, pas le routage (M2, 04:09Z : 156 corrections « pas dans ce train »).

## POINT D'ARRÊT
Relève : 4 fenêtres à rouvrir sur `claude-opus-5-5` (r16a, r16b, r16c, r17b), même adresse, même branche à sa tête, depuis leur point d'arrêt ci-dessus ; puis archiver les anciennes sessions. 3 fenêtres finies (r15a, r15b, r17a) : rien à rouvrir.

## Relève faite (08:39–08:41Z) — 4 fenêtres rouvertes sur claude-opus-5-5, anciennes archivées
| adresse | ancienne session (archivée) | nouvelle session (Opus 5.5) | tête reprise |
|---|---|---|---|
| M1.r16a | session_013TyqLH44QdTr4ddjWZJUPH | session_013TyqLHv9vFt3FN5SfzLc9D | fc1c29d018 (0/12 ; 037, 038 relus, rien envoyé) |
| M1.r16b | session_013TyqLF2ZJWwi2NbQsMe6rS | session_013TyqLECyr8roQ6FQYezCkF | 655baf2e21 (3/12 ; 10 messages prêts en annexe) |
| M1.r16c | session_013TyqLHJ3mmoet6umvdecBo | session_013TyqLG8QoqJvAaodZsuyt4 | e98a4439c0 (11/11 lus ; 4 envois de reste) |
| M1.r17b | session_013TyqLFVvbkr2weAuvCrwv8 | session_013TyqLFvCLsRfQmCx38eWcG | 99afb553ca (13/16 ; 099, 100, Vidéo) |
Décisions remises au chef : P060-F3 (loupe : montant/état d'une Rechnung pour un profil sans vue finanzen/ln, routée comme faute à A.l-p030 …e5uj) → portée au coordinateur M1 ; pastille « Anträge » App.jsx:4624 (r16b, à la fin de sa tranche).
Modèle des sessions du chef-routeurs : 5/5 vivantes sur Opus 5.5 (chef + 4 fenêtres) ; 3 fenêtres finies archivées.

## ROUTAGE COMPLET (09:05Z) — 7/7 fenêtres finies et archivées ; plus aucune session vivante sous M1.chef-routeurs hors le chef
| adresse | branche | tête finale | parcours |
|---|---|---|---|
| M1.r15a | m1/r15a-1111 | c40a9492a9 | 8/8 (021–028) |
| M1.r15b | m1/r15b-1111 | 68228a317d | 7/7 (029–035) |
| M1.r16a | m1/r16a-1111 | 5063acc8fe | 12/12 (036–047) |
| M1.r16b | m1/r16b-1111 | 941dc9dc2d | 12/12 (048–059) |
| M1.r16c | m1/r16c-1111 | 4c91e85945 | 11/11 (060–070) |
| M1.r17a | m1/r17a-1111 | 8be123df46 | 15/15 (071–085) |
| M1.r17b | m1/r17b-1111 | 043f085e16 | 16/16 (086–100 + Vidéo V-01…V-31) |
Contrôle du chef : chaque branche ne contient QUE son docs/ROUTAGE-1111/M1.<adresse>.md (aucun module touché) ; chaque ligne « routée » porte un destinataire et un id de message (complet ou abrégé « …xxxx ») ; 142 messages de routage sur origin/coord/bus-1111.
Décisions portées : P023-D1 (adoptée, fiches A.u-app2 + M1.c-flotte) ; « loupe sans droit » P090-01 + P060-F3 + P040-02 = P082-3 (adoptée, fiche unique à A.l-p030 …085821Z-xnqb) ; pastille « Anträge » App.jsx:4624 reste sur « voir » (tranché par le chef, INFO A.u-app2 …084433Z-lo28).
Remis au coordinateur M1 (pas des fautes) : V-30 — un nom réel de personne au pied de l'écran de connexion (src/AuthGate.jsx:1172, crédit voulu) : garder, remplacer ou déplacer, choix à faire remonter par A (touche la règle « aucun nom de personne dans le dépôt ») ; V-31 — cinq demandes de fonction côté Mitarbeiter (vues dans la Vidéo), à mettre au PLAN, pas au routage.
POINT D'ARRÊT : fini. Chaîne « Bus M1.chef-routeurs » arrêtée (aucun rappel en attente).
