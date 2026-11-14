# Zéro erreur — règles pour les 3 comptes (VALIDÉ PAR LE PROPRIÉTAIRE le 14.11, 11:2xZ)

Bâties sur les erreurs réelles d'aujourd'hui : doublons (P57, P19, P59/G5), items sans porteur (45), déplacements de train, deux allumages en même temps (E42), allumage sans son prérequis (n°5 sans cron), commandes coupées (vitest sur 4000 fichiers), fenêtres qui se parlaient en direct.

## 1. Un registre unique, et rien sans réservation
- travail/M4/controle/PORTEURS-40-43.md (CTRL) est LA source : une ligne par item → train · porteur · branche · fichiers · clé d'interrupteur · état.
- Avant de coder un item, la fenêtre le RÉSERVE (son coordinateur l'inscrit). Pas de réservation → pas de code. C'est ce qui empêche les doublons et les items oubliés.

## 2. Contrôle des doublons AVANT de coder (2 min)
- git grep sur la base et sur toutes les branches origin/* du même train : même fonction SQL, même clé read_from, même source @commit, même fichier.
- Clé d'interrupteur neuve : elle doit être absente de docs/schalter/ETAT-CIBLE.json et du registre. Un comportement = une clé = un écrivain.

## 3. Une porte automatique à chaque RENDU (l'assembleuse refuse sinon)
Script scripts/porte-rendu.mjs (écrit par PERF, joué par ASM-40 et ASM-41-42 sur chaque branche avant la fusion) :
- base = candidat du train (ancêtre) ;
- fichiers touchés = couloir du porteur (carte des couloirs) ; un fichier à jeton ou une migration dans la branche → REFUS ;
- build OK ; bancs de l'item ET de leurs importeurs verts, sous piège (0 sortant) ; lint sans erreur neuve ;
- tout nouveau comportement a sa clé AUS, déclarée dans ETAT-CIBLE.json et docs/schalter ;
- grep des refus du propriétaire (AD-4, vidéo, 030100, T45, kvs:lohnsaetze, Q4, ArbZG allumé) = 0 ; aucun nom de personne, aucun secret, aucun identifiant de modèle.

## 4. Quatre yeux pour ce qui est sensible
Droits, paie, SQL, backup.js, auth : relecture tierce par une AUTRE fenêtre (a2-droits pour les droits et src/lib, A.mig pour le SQL, M3.paiea39 pour la paie) avant la fusion.

## 5. Prod : gestes scriptés et un seul à la fois
- Allumage = UNE clé : prérequis vérifiés, puis staging, err24, prod, err24 à 2 et à 15 min. En cas d'erreur, rollback immédiat de la clé.
- CTRL tient un verrou : « allumage en cours = <clé> » ; aucun second geste tant qu'il est posé.
- Pose d'un train : staging, sondes, err24, prod, sondes, err24 ; toujours dans le même ordre, par poser.sh.

## 6. Un seul canal pour les ordres du propriétaire
Tout ordre du propriétaire, reçu par n'importe quelle fenêtre, est écrit dans DECISIONS-PROPRIETAIRE.md dans les 5 min, puis diffusé par M4. Une fenêtre n'obéit qu'à ce qui y est écrit (et au plan).

## 7. Des outils sûrs, toujours les mêmes
- Bancs : jamais plus de 500 fichiers par commande ; long = en arrière-plan.
- Bus : commit avant « ecrire » ; boucle de push avec reprise.
- Pas de heredoc non protégé contenant des accents graves ; « date -u » avant toute heure.

## 8. Chaque erreur devient une règle
Chaque écart d'ECARTS.md reçoit sous 12 min une ligne « règle anti-récidive », ajoutée à travail/M4/fen/commun.txt et diffusée. La même erreur ne doit jamais revenir.
