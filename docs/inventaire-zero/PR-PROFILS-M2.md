# PR-* des profils — état zéro (M2.ouv-profils)

Prod rejouée : origin/coord/train-ecrans-5 @9a67ffc849, 37 interrupteurs EIN au banc. Mis à jour : 21:24Z le 11.11.
États : PROUVÉE (banc vert dans l'arbre de prod) · WAGON (correctif + banc, branche depuis la prod) · FAUTE (propriétaire hors M2) · PRISE (autre fenêtre) · EN COURS.

| id | état | branche, banc ou FAUTE |
|---|---|---|
| PR-dispo-c-01 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 (pas au train ; banc/sonde verts sur la branche) |
| PR-dispo-c-02 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 (pas au train ; banc/sonde verts sur la branche) |
| PR-dispo-c-03 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 (pas au train ; banc/sonde verts sur la branche) |
| PR-dispo-c-04 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 (pas au train ; banc/sonde verts sur la branche) |
| PR-dispo-c-05 | PROUVÉE | src/__tests__/l-f19-1111/pr-dispo-c-05-kasten-geaendert-refusionieren.test.js ; sonde écran verte 0/6 |
| PR-dispo-c-06 | PROUVÉE | src/modules/bestaetigung/__tests__/rb1111-dispo-c-06-*.test.js ; sonde verte |
| PR-dispo-c-07 | WAGON | m2/zero-pr-dispo-c-07-1111 @b8685d91a7 (dispoteam/komm/MaFaden.jsx) |
| PR-dispo-c-08 | PROUVÉE | src/__tests__/l-storage-1111/pr-dispo-c-08-version-der-gesten-lesung.test.js ; sonde écran verte (R1/R2) |
| PR-dispo-c-09 | PRISE | M1.r28 : a/rev-unterkunft-1111 @3c66bbd78c (pas au train ; ATTENTION U10 régresse sur la branche, prévenu) |
| PR-dispo-c-10 | PRISE | M1.r28 : a/rev-unterkunft-1111 @3c66bbd78c (pas au train ; ATTENTION U10 régresse sur la branche, prévenu) |
| PR-dispo-c-11 | PRISE | M1.r28 : a/rev-unterkunft-1111 @3c66bbd78c (pas au train ; ATTENTION U10 régresse sur la branche, prévenu) |
| PR-dispo-c-12 | PROUVÉE | src/modules/zeitbefund/__tests__/pr-dispo-c-12-freigeben-erwartet.test.js (l'écran passe erwartet) |
| PR-dispo-c-13 | PROUVÉE | src/__tests__/l-revue-b-1111/pr-dispo-c-13-fremd-waehrend-tippen.test.js ; banc profil vert |
| PR-dispo-c-14 | PROUVÉE | src/__tests__/u-app1-1111/pr-dispo-c-14-wa-gesendet-kollision.test.js ; sonde verte |
| PR-dispo-f-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-dispo-f-02 | PROUVÉE | src/modules/bestaetigung/__tests__/rb1111-dispo-f-02-*.test.js ; sonde verte |
| PR-dispo-f-03 | PROUVÉE | src/__tests__/u-styles-1111/tl-f-02-03-slate2-und-44px.test.js ; 5,78:1 |
| PR-dispo-f-04 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-dispo-f-05 | WAGON | m2/zero-pr-dispo-f-05-1111 @d1df522e21 (dispoteam/komm/kommRahmen.css) |
| PR-dispo-l-01 | PROUVÉE | src/__tests__/l-f19-1111/pr-dispo-l-01-praesenz-einmal-lesen.test.js ; sonde profil verte sur 32b |
| PR-dispo-l-02 | PROUVÉE | src/__tests__/l-supakv-1111/pr-dispo-l-02-part-mit-zeilen.test.js ; cas profil vert (témoin rouge voulu : relecture 046-1) |
| PR-dispo-l-03 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-dispo-l-04 | WAGON | m2/zero-pr-dispo-l-04-1111 @fb45682837 (recalé sur train33-candidat) (statistik/useFirmenErgebnisse.js) |
| PR-gf-c-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-02 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-03 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-04 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-05 | PRISE | M1.r31 : a/rev-koordination-1111 @8d00163456 (sonde verte avec) |
| PR-gf-c-06 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-07 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-08 | PROUVÉE | src/__tests__/profils-1111/gf-c-08-abschluss-offene-klaerung.rouge.test.js (dans la prod, vert) |
| PR-gf-c-09 | PRISE | M1.lot-c : a/lot-c-sid-1111 @d3b50f21b8 (klaerung.js) |
| PR-gf-c-10 | PRISE | M1.c-antraege : m1/c-antraege-1111 @4ddda92845 (n°6 @174bd83be1) |
| PR-gf-c-11 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-c-12 | WAGON | m2/zero-pr-gf-c-12-1111 @05bb107d12 (stammdaten/baustellenAdressen.js) |
| PR-gf-c-13 | PROUVÉE | src/__tests__/rev-datencenter-1111/gf-c-13-bearbeiten-nur-geaendertes.test.js |
| PR-gf-c-14 | PROUVÉE | src/__tests__/profils-1111/gf-c-14-rueck-validieren-wiederholt.rouge.test.js (dans la prod, vert) |
| PR-gf-c-17 | INEXISTANTE | aucune fiche : le RAPPORT p-gf-c dit « pas de PR-gf-c-17 » |
| PR-gf-f-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-f-02 | PRISE | M1.c-stat : a/rev-statistik-1111 @75a62f2988 (n°3 @14e9ccf57e) |
| PR-gf-f-03 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-f-04 | PROUVÉE | src/__tests__/w4/p019-f7-seed-rechte-write-nur-admin-pglite.test.js (fait seed P019-F7) ; sonde verte |
| PR-gf-l-01 | WAGON | m2/zero-pr-gf-l-01-1111 @b8019ff795 (audit/mappeQuellen.js) |
| PR-gf-l-02 | WAGON | m2/zero-pr-gf-l-02-1111 @4e452a8c26 (components/FaulerBildschirm.jsx) |
| PR-gf-l-03 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-gf-l-04 | BLOQUÉ | décision d'écran (Stammdaten : 3 matrices de droits montées d'office) — BLOQUE vers M2 |
| PR-lohn-c-01 | PRISE | M1.zero-lohn500 : contrat confirmé (module a raison), banc resserré @26b25c08d0 |
| PR-lohn-c-02 | PROUVÉE | src/modules/lohn/__tests__/lohn1-pr-lohn-c-02-freigabe-nach-abschluss.test.js ; sonde code 0 |
| PR-lohn-c-03 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-lohn-c-04 | PRISE | M1.lot-c : a/lot-c-sid-1111 @d3b50f21b8 (klaerung.js) ; part écran déjà en prod |
| PR-lohn-f-01 | WAGON | m2/zero-pr-lohn-f-01-1111 @f7a07f8a07 (lohn/components/LohnBereich.jsx) |
| PR-lohn-f-02 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 |
| PR-lohn-f-03 | PROUVÉE | src/__tests__/u-styles-1111/wagon4-x3-dispo04-lohn03-tl01-tablette.test.js |
| PR-lohn-l-01 | WAGON | m2/zero-pr-lohn-l-01-1111 @895a9c97c1 (lohn/lohnMonatQuelle.js) ; 3ᵉ cas src/lib/woche.js à trancher par A.chef-lib |
| PR-lohn-l-02 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-lohn-l-03 | PROUVÉE | src/__tests__/m2-s-chantier/offene-pflicht-zaehlen-perf-pglite.test.js + m2-s-index/s-index-26-plan-lesen-pglite.test.js |
| PR-ma-c-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-ma-c-02 | PROUVÉE | src/modules/maTeamB1/__tests__/pr-ma-c-02-dispo-urteil.test.js (le banc profil cherche « setMsgs( » par regex : obsolète) |
| PR-ma-c-03 | WAGON | m2/zero-pr-ma-c-03-1111 @96fa4c97ed (maDesign2/plan/planGesten.js) |
| PR-ma-c-04 | WAGON | m2/zero-pr-ma-c-04-1111 @022f1e2c99 (sur ma-c-03 ; planGesten.js) |
| PR-ma-c-05 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-ma-c-06 | PROUVÉE | src/modules/maTeamB1/__tests__/pr-ma-c-06-entwurf-reiterwechsel.test.js (le banc profil cherche /useEntwurf/ : renommé useTeamEntwurf) |
| PR-ma-c-07 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-ma-f-01 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-ma-f-02 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-ma-f-03 | WAGON | M2.fix-profils-off-ma : m2/zero-pr-ma-f-03-1111 @73f6f6dc42 (rueckTaste dans les feuilles MA) |
| PR-ma-f-04 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-ma-f-05 | WAGON | M2.fix-profils-off-ma : m2/zero-pr-ma-f-05-1111 @2adfff04dc (styles/ma-app.js) |
| PR-ma-f-06 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-ma-l-01 | PRISE | A.l-perf : a/l-perf-1111 @3fadf21efd (hors prod) |
| PR-ma-l-02 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-ma-l-03 | WAGON | M2.fix-profils-off-ma : m2/zero-pr-ma-l-03-1111 @a237a5a4f8 (lib/faulVorladen.js) |
| PR-ma-l-04 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-ma-l-05 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-ma-l-06 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-ma-l-07 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-c-01 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-c-02 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-c-03 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-f-01 | WAGON | M2.fix-profils-off-ma : m2/zero-pr-off-f-01-1111 @00a585bd33 (public/sw.js) |
| PR-off-f-02 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-off-f-03 | PRISE | M2.hotfix-neu-laden (bus …183045Z-goky) |
| PR-off-f-04 | WAGON | M2.fix-profils-off-ma : m2/zero-pr-off-f-04-1111 @b22b51b7d7 (public/sw.js) |
| PR-off-l-01 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-l-02 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-l-03 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-off-l-04 | CÉDÉE | à M2.fix-profils-off-ma |
| PR-tl-c-01 | WAGON | m2/zero-pr-tl-c-01-1111 @9de82c5ad6 (banc seul : déjà corrigée en prod) |
| PR-tl-c-02 | WAGON | m2/zero-pr-tl-c-02-1111 @302e8737a6 (banc seul : déjà corrigée en prod) |
| PR-tl-c-03 | PROUVÉE | src/modules/zeitbefund/__tests__/pr-tl-c-03-frappe-bleibt.test.jsx ; banc profil vert en mode production |
| PR-tl-c-04 | WAGON | m2/zero-pr-tl-c-04-1111 @9e0a2100ac (recalé sur train33-candidat) (dispoteam/komm/KommTeam.jsx) |
| PR-tl-f-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-tl-f-02 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-tl-f-03 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-tl-l-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-tl-l-02 | DÉCIDÉE | VERDICT A.chef-train (…192725Z-nn8m) : lot « fraîcheur » dédié après le GO du 32d, règle 15 s ; ne pas toucher d'ici là |
| PR-tl-l-03 | DÉCIDÉE | VERDICT A.chef-train (…192725Z-nn8m) : même lot « fraîcheur », banc l-storage réécrit sur la règle 15 s |
| PR-verw-c-01 | PROUVÉE | corrigée (9146b55df2, empreinte _fp lue par l'écran) ; banc src/modules/material/__tests__/pr-verw-c-01-artikel-veraltet.test.js vert en prod 31q. Le banc profil reste rouge : il écrit sans passer par la lecture (_fp). |
| PR-verw-c-02 | PROUVÉE | corrigée (9146b55df2, clé `ruf` par ligne + lignes écrites ôtées) ; banc src/modules/material/__tests__/pr-verw-c-02-ausgabe-lot-wiederholt.test.js vert en prod 31q. Le banc profil n'envoie pas la clé. |
| PR-verw-c-03 | WAGON | m2/zero-pr-verw-c-03-1111 @d55de0799c (dateien/repository.js) |
| PR-verw-c-04 | WAGON | m2/zero-pr-verw-c-04-1111 @058d48dc79 (sur 03 ; dateien/repository.js) |
| PR-verw-c-05 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-c-06 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-c-07 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-c-08 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-c-09 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 (rendu à A 14:15Z, pas encore au train) ; banc profil vert avec ce wagon |
| PR-verw-c-10 | PRISE | M1.c-flotte : a/rev-fahrgemeinschaft-1111 @432e0667d0 (e9584e5667) |
| PR-verw-f-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-l-01 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-l-02 | PROUVÉE | src/__tests__/m2-s-chantier/pd-doku-wochen-n1.test.js vert ; banc profil vert sur 32b |
| PR-verw-l-03 | WAGON | m2/zero-pr-verw-l-03-1111 @a7dd7fb613 (scripts/lib/chunk-plan.mjs) |
| PR-verw-l-04 | PRISE | A.l-revue-b (reprise zéro de A.chef-lib, bus 094cc86a31) |
| PR-verw-l-05 | PROUVÉE | déjà prouvée en prod 31m–31o (relève chef-profils) |
| PR-verw-l-06 | BLOQUÉ | dossier m2/zero-pr-verw-l-06-dossier-1111 @d6fa86c1d1 (sonde rouge 15 364/15 469 restylés) ; lot dédié « invalidation :has » proposé au porteur de styles.js, hors 33 (décision M2) |

Compte : BLOQUÉ 2 · CÉDÉE 14 · DÉCIDÉE 2 · INEXISTANTE 1 · PRISE 19 · PROUVÉE 55 · WAGON 21 · 
