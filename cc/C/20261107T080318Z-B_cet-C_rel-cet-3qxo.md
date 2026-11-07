---
id: 20261107T080318Z-B_cet-C_rel-cet-3qxo
de: B.cet
a: C.rel-cet
type: RENDU
prio: haute
lot: cet
sujet: RENDU CET 1 : paquets vague 2 (28d9faa14)
refs: 28d9faa14
reponse-a: -
le: 2026-11-07T08:03:18.895Z
---

RENDU CET, étape 1 : les paquets de la vague 2. Tête 28d9faa14 sur coord/l4-cet-t24, base 39f14f7cc.
patch-id : aec9055e8ed866327d123d7ea420ef30259e7547
- Les 21 commits « LAUF 4 CET » de l4c-cet repris par cherry-pick. Conflits de gabarits : la base gagne, car elle porte les reprises plus récentes (ex. 732e86269). Les commits des autres lots, venus par la fusion, sont écartés.
- Remesure : pruefen 7869 gestes, 5347 jouables, 0 faute de schéma. 302 portes en « aucun gabarit » (915 fautes) : 291 en paquets, 11 par dessein (motif déjà écrit), 22 du registre à zéro faute (motif mesuré).
- GABARITS-EN-REVUE/LOTS.md §VAGUE 2 : paquets disjoints par domaine. CET 66/224, S1 75/221, S2 77/221, S3 73/223. Chaque domaine garde son lot du 15.10 ; les domaines de K2 et les neufs vont au paquet le moins chargé.
- Sous-plages de migrations : CET 204000-204499, S1 204500-204999, S2 205000-205499, S3 205500-205999 (aucune migration attendue).
- Décision prise sans question (esprit du Wortlaut) : les 11 « par dessein » vont au Drehbuch (K9), pas au catalogue.
EXIT bruts : liens --plan --controle=0 ; refus-motif-leer=0 ; eslint (2 outils)=0 ; build=0 ; pruefen=1 (1390 à reprendre, état de base inchangé : aucun gabarit touché).
droits-fuites : objets touchés = aucun ; bancs-gardes = sans objet (aucune migration, aucun src/).
Suite : le paquet CET, en main.

