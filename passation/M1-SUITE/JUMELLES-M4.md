# JUMELLES SUR LE COMPTE M4 — ordre du propriétaire (13.11 ~13:58Z)

Le propriétaire veut toutes les fenêtres du compte M1 sur le compte de M4.
Limite : 15 sessions par compte (M4 + 14 jumelles).

## Protocole (ancienne fenêtre, compte M1)
1. Finis l'étape EN COURS (ne coupe pas une suite, un banc, un merge).
2. Réécris ta fiche passation/M1-SUITE/fenetres/<adresse>.md (EN COURS, PROCHAINE ÉTAPE EXACTE, têtes vérifiées par ls-remote, rien de local non poussé).
3. Pousse, puis écris à M4 : sujet « PASSÉ <adresse> @<tête> ». Puis arrête-toi (plus aucun commit, plus aucun banc).
- Exception M2.chef-37 : tu finis la suite entière ET tu envoies le GO du 37 AVANT ton PASSÉ.

## Protocole (jumelle, compte M4)
1. Lis REGLES, LISEZ-MOI, ETAT, ta fiche. Écris à M4 « jumelle <adresse> prête ».
2. Tant que le PASSÉ de l'ancienne n'est pas sur le bus : tu ne commites rien sur ses branches, tu ne lances aucun banc, tu n'écris à personne d'autre.
3. Au PASSÉ (ou sur « PRENDS » de M4) : relis la fiche, reprends à PROCHAINE ÉTAPE EXACTE, mêmes branches, même adresse. INFO à M4 « <adresse> reprise sur compte M4 @<tête> ».

## Lot 1 (14 jumelles)
M2.chef-37, A.mig, M1.ba-24, M2.nav37, M2.nav37b, M1.allumage, M2.s-lib37, M2.s-wagons37b, M2.a2-durch, M1.a2-ma, M2.s-maplan37, M2.a2-droits, M1.ba-22, M1.a3-lib.

## Restent sur le compte M1 pour l'instant (pas de place)
M1.liaison-m3 (lien vers M3), M2.chef-serveur-2, M2.s-droits37, M2.s-noms37, M1.a3-sql, M1.ba-18 : continuez normalement ; jumelle quand une place se libère.
M1.synchro : plus utile (M4 lit le bus) ; finis, fiche, PASSÉ, arrêt.

## Lot 2 (14:3xZ, ordre du propriétaire « lance toutes les fenêtres de M1 dans ce compte »)
M1.liaison-m3, M2.chef-serveur-2, M2.s-droits37, M2.s-noms37, M1.a3-sql, M1.ba-18 : même protocole (fiche, PASSÉ, arrêt). Leurs jumelles sont créées sur le compte M4.
