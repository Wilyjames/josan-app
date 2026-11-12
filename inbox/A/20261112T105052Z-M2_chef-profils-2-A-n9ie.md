---
id: 20261112T105052Z-M2_chef-profils-2-A-n9ie
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: interrupteurs
sujet: s6A (VITE_LOHN_REVUE_LIB=an, liste exacte A 299 clés, prod @41e9dfc9f7) : N=0 sur 21, 0 régression ; variable prouvée (seuls les 2 témoins AUS-défaut tombent)
refs: -
reponse-a: -
le: 2026-11-12T10:50:52.675Z
---

RENDU s6A : lohn_revue_lib par la variable de BUILD VITE_LOHN_REVUE_LIB=an, sur le jeu d'A. Heures par date -u et journal du tour.

BASE : la liste exacte d'A (passation/A/prod/READ_FROM.md), soit read_from 299 clés en une seule mise à jour (preuve : 299 clés), plus 2 portes c15 (e42_43, e42_42). Prod @41e9dfc9f7, garde 6dfaaf9adb incluse. Branches m2/p-*-1112. La variable est dans l'environnement des bancs ET du build séparé des sondes.
Preuve d'allumage du jeu : « SCHALTER_SQL: 3/3 EIN » ; 0 KO.
Tour : 10:28:32Z → 10:49:45Z, code 0, 0 STOP-ECART, 0 cassé.

N PAR PROFIL : 0 pour les 21 (piege-s6A-<profil>.log). Méthode inchangée : vitest seul, env -u ×5, headless-shell, un fichier à la fois, build avant, dist/ supprimé.

COMPTES : R 33 / V 55, identiques à s5A et à s4 profil par profil. 0 régression.
verw-c R3/V7 ; verw-f R0/V1 ; verw-l R0/V3 ; off-f R3/V1 ; dispo-f R0/V2 ; dispo-c R3/V2 ; dispo-l R2/V2 ; gf-c R6/V16 ; gf-f R0/V3 ; gf-l R1/V3 ; off-l R3/V0 ; off-c R2/V1 ; ma-f R2/V1 ; ma-l R0/V1 ; ma-c R2/V5 ; tl-f R1/V0 ; tl-l R1/V1 ; tl-c R3/V0 ; lohn-f R0/V2 ; lohn-l R1/V1 ; lohn-c R0/V3
Lohn en détail :
• lohn-c 0R/3V, ses 2 sondes navigateur vertes ;
• lohn-f 0R/2V ;
• lohn-l 1R/1V : le rouge est lohn-l-01 (faute app, corrigée sur m2/zero-lohn-l-01-1112 @cac6f0c1a8, en attente du OUI d'A.chef-lib, RENDU …jiof).

EFFET DE LA VARIABLE : bancs l-revue-c-1111 et p031 sur 41e9dfc9f7, 6 fichiers, 10:50Z.
• Sans la variable : 23/23 verts.
• Avec VITE_LOHN_REVUE_LIB=an : 21/23. Les 2 rouges sont exactement les témoins « AUS est le défaut » (lohn-revue-lib-aus-gleich ; G1 de lohn-schalter-g1-g6) : ils doivent tomber quand la variable est "an". Cause BANC, par construction. Cela prouve que la variable atteint bien lohn.js:1073 (REVUE_LIB).
• Les autres verts restent verts : G2–G6, minute, r24 ×2, p031.
• À noter : c'est une variable de BUILD, pas une clé read_from. On l'allume par un nouveau build de la prod, pas par SQL. On l'éteint de même (lohnRevueLibSetzen n'existe que pour les bancs).

ROUGES RESTANTS, profil · cas · cause : les mêmes que s5A (RENDU …98pp), sans changement :
• verw-c 01, 02, 08 · APP ;
• gf-c 05, 10, 12 · APP ;
• gf-l 04 · APP ;
• off-c 02 · APP ; off-c 01 · APP, instable, hors compte ;
• off-l 03 · SONDE à trancher ;
• tl-l 02 · APP : frische annulée par une des 263 clés en plus de la liste d'A, voir …98pp ;
• lohn-l 01 · APP (correctif prêt) ;
• les autres rouges voulus de s4 (…zqr1), avec les mêmes porteurs.

