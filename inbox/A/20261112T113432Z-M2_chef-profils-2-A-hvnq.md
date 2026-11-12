---
id: 20261112T113432Z-M2_chef-profils-2-A-hvnq
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: antraege-eigene
sujet: Anträge « eigene » sur m2/antraege-eigene-1112 @e67feea443, liste exacte A + eigene : N=0 sur 21, 0 régression ; règle prouvée (17/17) : 8 voient les leurs, 7 inchangés
refs: -
reponse-a: -
le: 2026-11-12T11:34:32.250Z
---

RENDU preuve 21 profils Anträge « eigene » : komm:antraege_ansicht = "eigene". Heures par date -u et journal du tour.

BASE : la tête POUSSÉE m2/antraege-eigene-1112 @e67feea443. C'est 2cf793d2a1 plus la fusion de la prod @41e9dfc9f7 ; elle contient la garde 6dfaaf9adb ; auteur M2, 0 signature. Ma fusion locale 0fba200d20 a le même arbre (diff 0) et n'a servi qu'à la préparation.
Interrupteurs : la liste exacte d'A (passation/A/prod/READ_FROM.md), soit read_from 299 clés en une seule mise à jour (preuve : 299 clés), plus 2 portes c15 (e42_43, e42_42), plus komm:antraege_ansicht = "eigene" (preuve : la valeur lue = "eigene").
Preuve d'allumage : « SCHALTER_SQL: 4/4 EIN » ; 0 KO.
Migration de la branche : 20261112431180_antraege_eigene_ohne_ansicht.sql, md5 45d12fc2232adc2d13ecdcec5af1959e, posée au banc (pglite ①).
Tour : 11:11:32Z → 11:33:24Z, code 0, 0 STOP-ECART, 0 cassé. Branches m2/p-*-1112 seulement.

N PAR PROFIL : 0 pour les 21 (piege-s8A-<profil>.log). Méthode : vitest seul, env -u des 4 VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN, headless-shell, un fichier à la fois, build avant, dist/ supprimé.

COMPTES DES 21 : R 33 / V 55, identiques à s7A, s6A, s5A et s4 profil par profil. 0 régression.
verw-c R3/V7 ; verw-f R0/V1 ; verw-l R0/V3 ; off-f R3/V1 ; dispo-f R0/V2 ; dispo-c R3/V2 ; dispo-l R2/V2 ; gf-c R6/V16 ; gf-f R0/V3 ; gf-l R1/V3 ; off-l R3/V0 ; off-c R2/V1 ; ma-f R2/V1 ; ma-l R0/V1 ; ma-c R2/V5 ; tl-f R1/V0 ; tl-l R1/V1 ; tl-c R3/V0 ; lohn-f R0/V2 ; lohn-l R1/V1 ; lohn-c R0/V3

LA RÈGLE « eigene », profil par profil : bancs dédiés sur e67feea443, 3 fichiers, 17/17 verts à 11:34:09Z.

• Les 8 sans « antr » (unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, material, lnb, projektmanager), à l'ÉCRAN Team :
  – team ③ : chacun garde la rubrique et voit SES demandes, pas celles d'un autre ;
  – team ① : « la mienne » = maId de la fiche ; sans maId, le même nom ; un homonyme avec une AUTRE fiche n'est PAS à lui ;
  – team ② : la règle ne joue que pour ces 8, et seulement sous "eigene".
• Au SERVEUR (migration 431180) :
  – pglite ② : 7 de ces 8 lisent leur demande entière, celles des autres en liste courte (ni motif ni AU) ;
  – pglite ③ : lnb garde la liste entière au serveur, à cause de sa Zeiterfassung (schreiben.zeitbefund). C'est accepté par A (…t3di) ; son écran reste filtré (team ③).
• Les 7 avec « antr » (master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm) : INCHANGÉS, à l'écran (team ④) et au serveur (pglite ③).
• Témoins :
  – AUS (clé absente) : les 8 voient toute la rubrique, comme aujourd'hui (team ⑤, pglite ⓪) ;
  – "an" : la règle du 11.11 tient, rubrique cachée pour les 8 et serveur comme AUS (team ⑥, pglite ④, p085 6/6).

Ce que les 21 tours prouvent :
• sous "eigene", rien ne casse ailleurs, avec N=0 ;
• aucune sonde des 21 ne lit la rubrique Anträge : la preuve par profil est faite par les bancs dédiés ci-dessus.

ROUGES RESTANTS, profil · cas · cause : les mêmes que s5A, s6A et s7A (…98pp, …n9ie, …km2y), aucun nouveau :
• verw-c 01, 02, 08 · APP ;
• gf-c 05, 10, 12 · APP ;
• gf-l 04 · APP ;
• off-c 02 · APP ; off-c 01 · APP, instable ;
• off-l 03 · SONDE à trancher ;
• tl-l 02 · APP. Pris par M2.fautes-app : chat_faden_bilanz, une lecture STABLE, est classée comme écriture par frische.js et vide le cache rpc quand chat:bilanz=server. Mes passes (a) et (b) sont en cours ;
• lohn-l 01 · APP (correctif prêt, …jiof) ;
• les autres rouges voulus de s4 (…zqr1).

