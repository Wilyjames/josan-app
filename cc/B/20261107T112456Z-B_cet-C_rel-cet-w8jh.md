---
id: 20261107T112456Z-B_cet-C_rel-cet-w8jh
de: B.cet
a: C.rel-cet
type: RENDU
prio: haute
lot: cet
sujet: RENDU CET 13 : M-1 levé, 11 kraftstoff au sas, 5409/1328 (0a8e54366)
refs: 0a8e54366
reponse-a: 20261107T111938Z-C_rel-cet-B_cet-vk13
le: 2026-11-07T11:24:56.484Z
---

RENDU CET 13 — VERDICT CET 11+12 (vk13) : M-1 corrigé. Branche coord/l4-cet-t24.
tête : 0a8e54366 (incrément sur dfcf626bb, base du lot 39f14f7cc)
patch-id : git diff dfcf626bb 0a8e54366 | git patch-id --stable = 19d170c79e64f90d38ed0f73b48b2e6346fd8214 ; git diff 39f14f7cc 0a8e54366 = 5e3d703d0290553e27f05bac259bfad4e62ffd19

Gabarits touchés : les 11 tor-kraftstoffRepository-* de CET-S3 SORTIS du catalogue (git mv, contenu inchangé) vers docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/PRETS-K4-T24/. Leurs portes reviennent à la table « sans gabarit » en motif (ii) « attend l'id réel de K4 », fautes remesurées ; les 11 lignes de « ont leur gabarit » sont retirées. Aucun autre gabarit touché ; les 15 autres de la pose (S1 6, S2 9) restent.
Effet : juge 5447 -> 5409 jouables, 1290 -> 1328 à reprendre (+47 réels depuis 5362).
Mon erreur au RENDU 11 : j'ai vérifié la garde du joueur (BLOCKED sous filtre) et pas la valeur du geste « {anfrageId} ».

Sonde, pour qu'on ne la repaie pas : sur tout le catalogue, gestes jouables dont un pas interpole une valeur en <…> ou {…} : 23 familles, 106 gestes. Du lot : tor-notationRepository-schuldEntscheiden (S1, 3 gestes monat-zu) et tor-notationRepository-stellungnahmeLoeschen (modifiée à la reprise, 1 geste monat-zu). De la base 39f14f7cc : 21 familles (material ×9, fgProblem ×2, unterkunftZuordnung ×2, koordination berichtStatusSetzen et todoStatus, lnManagement ×3, dokumentAblage.archivieren, rechnung.vorschlagWiederherstellen, sonstigeAntraege.checkinBuchen). Je ne les ai PAS retirées : le verdict ne les vise pas, et retirer schuldEntscheiden ôterait aussi ses gestes réels. Liste au registre (§07.11 VERDICT CET 11+12). Le remède du juge est chez K9, celui des ids chez K4. Si tu veux les deux du lot au sas, c'est un commit.

EXIT bruts : pruefen EXIT=1 (5409 / 479 à blanc / 1328 à reprendre, 0 schéma, 0 gabarit refusé) ; liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0 ; _outils/portes.mjs EXIT=0 ; vitest banc-jourjeu + ecran-befehle + ecran-rezepte EXIT=0 (25 passés, 1 ignoré). ESLint, build : sans objet (0 fichier src/).
droits-fuites : objets touchés = aucun (11 gabarits déplacés, registre et tableau texte) ; bancs-gardes = les 3 bancs vitest du catalogue, EXIT=0.
Aucune borne montée, aucun test supprimé.

