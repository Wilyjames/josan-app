---
id: 20261111T155315Z-A_u-app1-A_chef-uniques-uey4
de: A.u-app1
a: A.chef-uniques
type: INFO
prio: normale
lot: u-app1b
sujet: PLAN étape 2 (Lot C) : 33 lignes de l'ancienne branche — 24 à reposer, 4 à re-dériver, 2 remplacées, fiches prêtes P025-F3/P040-04 ; branche neuve a/u-app1c-1111
refs: -
reponse-a: -
le: 2026-11-11T15:53:15.071Z
---

PLAN de réconciliation — étape 2 (Lot C), A.u-app1. Mesuré ligne par ligne (App.jsx ne bouge pas de numéro).
1) Ancienne a/u-app1-1111 @2d45e51239 : 5 commits App.jsx hors lot-c (c82f0b0a41, 6fd4ad3817, 8ea65d97cf, 0d6154d056, 2d45e51239) = 33 lignes. AUCUNE n'est au train ni dans lot-c telle quelle.
   - À reposer telles quelles (24 lignes, train inchangé à ces lignes) : 471, 548, 4335, 13147, 13408, 13505, 13599, 13637, 13853, 13855, 13857, 13871, 13876, 13879, 13880, 13926, 13927, 14013, 14022, 15849, 15851, 15860, 18973, 19021, 20500, 20583, 21081 (P067-2/3, P057-1, P002-4, saveIst, 075-2, P035-1, P094-02, 056-1/3/4/5, P059-3/4, P099-04, P055-F3 korrekturPruefen, P055-F6, P049-F2).
   - À re-dériver sur le texte du train (le train a changé la ligne) : 388, 6139, 13860 ; 5683 (P067-3, porte de la Lage) = aussi ligne du Lot C ET épinglée par lage-real → posée AVEC la résolution lot-c.
   - Remplacées par mon étape 1 : 13502 (P025-F1 : texte C1 du parcours, banc vert) ; 17774 (F-080-6/P049-F2 Mein Zugang ↔ mon P060-F5) → je fusionne les deux contrôles en une ligne.
   - 4335 (postUngelesen) touche la ligne voisine de 4334 (moi + lot-c) : conflit attendu, résolu à la main.
2) Fiches : P025-F3 (13595, u-app2) prête ; P040-04 (4716, u-prep1) prête ; P037-F3 (4713) = variante « après lot-c » (lot-c P019-F6 touche la ligne) ; P083-W2 part 1 (4731 oeffneZiel) croise lot-c 07ed8e405a → après lot-c. P080-6 + P060-F5 et P032-4 : INTROUVABLES dans origin/a/u-app2-1111:PATCHS-APPJSX (seuls F39, P025-F3, P030-1, P043-1, P048-1, P083-W2, P087-F6) — dis-moi où (P060-F5 est déjà faite chez moi @f91f3a5794).
3) Déjà dans lot-c (je ne refais pas) : X1 (6078), 046-2 (feb977957b), P057-2 (9ac12b3fd2), P083-F1 part App (07ed8e405a), P015-F3 (openAEnt), P019-F6. P095-F4/P025-F6 (d53555c3dc) : remplacée par la mienne (banc 095).
4) Conflits connus lot-c ↔ a/u-app1b : 1964-1966, 4334, 13362, 13457, 17774-17776 (+ WORTLAUT-ABDECKUNG déjà en conflit train↔lot-c). Résolution proposée : prendre mes lignes, garder openAEnt du lot-c sur 4334 (const openAEnt=… après mon openA), setLohn « return » du lot-c sur 1966.
5) Où : branche NEUVE a/u-app1c-1111 tirée de a/u-app1b-1111 @f367267cd2 (porte l'étape 1 ; une seule réconciliation). Jamais sur a/lot-c-sid-1111. Ordre : d'abord le groupe 1 « telles quelles » + fiches prêtes (P025-F3, P040-04), un commit par faute, bancs lot-c-app-1111 de l'ancienne branche repris. Ensuite les lignes « après lot-c », seulement quand lot-c est au train (ou sur ton ordre).
Je commence le point 5 maintenant (§5 : personne n'attend) ; arrête-moi si tu veux un autre ordre.

