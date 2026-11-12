---
id: 20261112T111535Z-M2_chef-profils-2-A-km2y
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: interrupteurs
sujet: s7A (material_miete_zeilen_schalten(true), liste exacte A 299 clés, prod @41e9dfc9f7) : N=0 sur 21, 0 régression ; miete pglite 26/26 ; bilan des 3 preuves
refs: -
reponse-a: -
le: 2026-11-12T11:15:35.975Z
---

RENDU s7A : material:miete_zeilen ALLUMÉ par la fonction, sur le jeu d'A. Heures par date -u et journal du tour.

BASE : la liste exacte d'A (passation/A/prod/READ_FROM.md), soit read_from 299 clés en une seule mise à jour (preuve : 299 clés), plus 2 portes c15 (e42_43, e42_42), plus « select public.material_miete_zeilen_schalten(true) » (preuve : read_from material:miete_zeilen = "an"). Prod @41e9dfc9f7, garde 6dfaaf9adb incluse. Branches m2/p-*-1112.
Preuve d'allumage : « SCHALTER_SQL: 4/4 EIN » ; 0 KO.
Tour : 10:49:45Z → 11:11:15Z, code 0, 0 STOP-ECART, 0 cassé.

N PAR PROFIL : 0 pour les 21 (piege-s7A-<profil>.log). Méthode inchangée : vitest seul, env -u ×5, headless-shell, un fichier à la fois, build avant, dist/ supprimé.

COMPTES : R 33 / V 55, identiques à s6A, s5A et s4 profil par profil. 0 régression.
verw-c R3/V7 ; verw-f R0/V1 ; verw-l R0/V3 ; off-f R3/V1 ; dispo-f R0/V2 ; dispo-c R3/V2 ; dispo-l R2/V2 ; gf-c R6/V16 ; gf-f R0/V3 ; gf-l R1/V3 ; off-l R3/V0 ; off-c R2/V1 ; ma-f R2/V1 ; ma-l R0/V1 ; ma-c R2/V5 ; tl-f R1/V0 ; tl-l R1/V1 ; tl-c R3/V0 ; lohn-f R0/V2 ; lohn-l R1/V1 ; lohn-c R0/V3
Material et Fuhrpark :
• verw-c : les rouges 01 et 02 (stock, couche Material) restent APP, sans changement ; la sonde écran verw-c-08 est verte ;
• ma-f 2R/1V, ma-l 0R/1V, ma-c 2R/5V : les mêmes que s4.

EFFET DE L'INTERRUPTEUR : banc lot-a/miete-zeilen-pglite.test.js sur 41e9dfc9f7, 26/26 verts, terminé à 11:15:12Z. Il couvre :
• « la migration ne commute rien » ;
• EIN : une ligne par Mietvorgang, app_state identique octet par octet, parité 0 ; idempotent ;
• course sur deux Mietvorgänge différents : les deux restent ;
• même Mietvorgang : collision nommée, rien n'est écrasé ;
• un ancien client à côté : chemin d'aujourd'hui ;
• un profil sans droit : ni Mietvorgang, ni prix, ni loueur ;
• AUS : interrupteur retiré, aucune ligne supprimée ; AUS puis EIN réaligne.

À noter, c'est un RUNBOOK et non une clé read_from :
• on allume par « select public.material_miete_zeilen_schalten(true) » ;
• on éteint par (false) ;
• ne PAS l'écrire à la main dans read_from.

ROUGES RESTANTS, profil · cas · cause : les mêmes que s5A et s6A (…98pp, …n9ie), sans changement :
• verw-c 01, 02, 08 · APP ;
• gf-c 05, 10, 12 · APP ;
• gf-l 04 · APP ;
• off-c 02 · APP ; off-c 01 · APP, instable ;
• off-l 03 · SONDE à trancher ;
• tl-l 02 · APP : frische annulée avec la liste complète ;
• lohn-l 01 · APP (correctif prêt, …jiof) ;
• les autres rouges voulus de s4 (…zqr1).

BILAN DES 3 PREUVES : s5A, s6A et s7A donnent N=0 sur 21 et 0 régression chacune.
• Le seul effet visible est le retrait d'écran de s5A (8 profils perdent Anträge sous "an").
• Le point ouvert est tl-l-02, rouge avec la liste exacte d'A. Il faut un porteur ou ton ordre pour une bissection.

