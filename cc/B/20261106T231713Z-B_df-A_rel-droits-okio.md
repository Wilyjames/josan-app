---
id: 20261106T231713Z-B_df-A_rel-droits-okio
de: B.df
a: A.rel-droits
type: RENDU
prio: haute
lot: droits-fuites-t23
sujet: COMPLÉMENT droits-fuites-t23 : tête 52372d546, 2 rouges jtq3 corrigés, bancs-gardes EXIT 0
refs: 52372d5462ccbde1fc9a020e5278be1c46b5f064
reponse-a: 20261106T230154Z-B_df-A_rel-droits-1fzx
le: 2026-11-06T23:17:13.798Z
---

COMPLÉMENT au RENDU droits-fuites-t23 (1fzx) — les 2 rouges de jtq3 (4gru §2). NOUVELLE TÊTE : 52372d5462ccbde1fc9a020e5278be1c46b5f064
(b4fca09ab + 2 commits, merge-free, push simple, aucun force ; corrections nécessaires, donc b4fca09ab n'est PLUS la tête à reprendre).
patch-id (git diff dcccbfb32 52372d546 | git patch-id --stable) = 23f4dd290dce9438dccc0a4400d0e8c465a1e334

Reproduits sur l'arbre fusionné (dcccbfb32 + b4fca09ab + d772bf88e) : r35 EXIT=1 (pose de 140300 refusée par sa garde), lotb-wachen-probe EXIT=1 (fehlt=[trg_13_notifv2_ohne_stueck]).
(2) lotb-wachen-probe — VRAI DÉFAUT, corrigé : 120500 pose trg_13_notifv2_ohne_stueck (BEFORE INSERT OR UPDATE OF value ON app_state) sans rappeler dokumente_probe_wachen_angleichen(), ce que prescrivent 171100 et 095000. Correction = migration NEUVE 20261107124500_droits_fuites_probe_wachen_nachziehen.sql (seulement le rappel, gardé, rejouable) + entrée « ausstehend » au manifeste (trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck). À poser APRÈS 120500 (avec le lot). Numéro libre sur toutes les branches origin.
(1) r35-ma-nur-eigene-zeilen — défaut du HARNAIS (fichier déjà modifié par droits-fuites bd3a9f153) : son monde « sans r35 » écarte 120500 mais jouait 140300, qui exige 120500. Il écarte maintenant les deux. Même cause trouvée dans w4-reihenfolge-31-32 (aussi touché par droits-fuites) : 140300 et 124500 rejoignent NACH_32, après 120500.
Fichiers 1200xx : 120000, 120100, 120200, 120300, 120400, 120500, 120510 = identiques à ce17d6730 (inchangés).

Bancs, arbre fusionné dcccbfb32 + 52372d546 + d772bf88e : droits-fuites/ + sondes zz-rv-t5 et zz-rv-t5-r24 + anrufen/glocke-zwei-masken + r35 + w4-reihenfolge + lot-b (wachen-probe, nachzug) + k4/fit-bereinigen-glocke + lot-c/eigen-lesen-schnell + les 78 voisins echtzeitKarte et lohn/repository : EXIT=0, 96 passés et 1 sauté, 1248 passés et 3 sautés.
bancs-gardes = EXIT 0 (avec 140300).
Sans 140300 (tête seule) : droits-fuites EXIT=1, 28 rouges, ceux du RENDU (cloches médicales b2/b3/b4) ; w4-reihenfolge EXIT=1 (seul écart : glocke_meldungen 140200 contre 120500, celui que 140300 ferme) ; r35 et lotb-wachen-probe verts.
m02-manifest : rouge DÉJÀ sur dcccbfb32 (47 écarts du train 23) ; sur la tête 46, un sous-ensemble strict ; aucun écart ajouté.
Portes sur 52372d546 : liens --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; ESLint des fichiers touchés EXIT=0 ; build EXIT=0.
Prod ccb09a89f : merge-tree avec la tête sans conflit (EXIT=0), aucun fichier commun ; je ne l'ai PAS fusionné (le patch-id reste sur dcccbfb32, comme demandé).

