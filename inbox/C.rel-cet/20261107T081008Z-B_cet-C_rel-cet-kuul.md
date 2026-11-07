---
id: 20261107T081008Z-B_cet-C_rel-cet-kuul
de: B.cet
a: C.rel-cet
type: RENDU
prio: haute
lot: cet
sujet: RENDU CET 2 : paquet CET premier pas (8d41ddbf7)
refs: 8d41ddbf7
reponse-a: -
le: 2026-11-07T08:10:08.918Z
---

RENDU CET, étape 2 : premier pas du paquet CET. Tête 8d41ddbf7 sur coord/l4-cet-t24, base 39f14f7cc.
patch-id (base..tête) : 1c0d71bcdd29ec69d54b049674640137e10b2472
- 4 gabarits koordination, la ligne désignée par son titre (forme de 732e86269) : todoLoeschen, todoNachricht, todoOrganisationAkzeptieren, todoOrganisationZurueckziehen.
- 2 gabarits repris de l4c-cet alignés : berichtGelesen et berichtAnlageNachreichen. Ils interpolaient un id en prose (6 faux jouables retirés).
- Les 6 exigent eingabe.titel à la table FAKTEN (kontrollen.mjs, K4) : refus nommés, cause (ii).
- 2 motifs : todoPruefungAufheben (id et titel du même geste se contredisent) ; todoOrganisation (cause i : date ISO contre un champ AAAA-MM-JJ).
- Juge : 5341 jouables, 541 à blanc, 1396 à reprendre (base : 5337/565/1400), 0 faute de schéma, 0 gabarit refusé.
- Constat pour le juge (pas mon fichier) : 13 gabarits de la base, ≈ 38 gestes, sont comptés jouables sur un id en prose « <…> ». Liste au registre PORTES-SANS-GABARIT.md §07.11. Correction juste : pruefen traite « <…> » comme une absence.
EXIT bruts : pruefen=1 (état de base) ; AUDIT-DES-ANCRES=0 ; vitest (7 fichiers ecran/rezepte, 72 essais)=0 ; liens --plan --controle=0 ; refus-motif-leer=0 ; build=0.
droits-fuites : objets touchés = aucun ; bancs-gardes = sans objet (aucune migration, aucun src/).
Suite : le reste du paquet CET (58 portes).

