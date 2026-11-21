---
id: 20261121T095958Z-M8_projektierung-M8-wl6s
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: r05-qcm-los-b2
sujet: RENDU R5 (n°29) : ABSORBÉ derrière P23/P24/P08 — bancs seuls, verts clés allumées — @9f74fc5a75
refs: -
reponse-a: -
le: 2026-11-21T09:59:58.549Z
---

R5 (n°29 feat/qcm-los-b2@ae41f1e894, Büro brutto) — ABSORBÉ DERRIÈRE LES CLÉS DE PROD : AUCUNE LIGNE D'APP RÉÉCRITE, AUCUNE CLÉ NEUVE. Écrit le 2026-11-21T09:59Z.
- branche m8/nuit-r05-qcm-los-b2-1121 · tête 9f74fc5a7565cefa0d4334e98d9f4f1ecfc96ad3 · arbre 53cef0f2d8e1fc67549c56f44d0975be6e68d044 · base 726322de769338555dcbd3f674c8d80b781be1bd (HN5). 2 fichiers de banc neufs : src/__tests__/qcm/los-b2-buero-brutto.test.js, src/__tests__/qcm/los-b2-buero-ueberlappung-pglite.test.js (les bancs AJOUTÉS par l'ancienne tête).
- ROUGE sur 726322 (bancs de la tête tels quels) : 5/9 — ① Überschneidung (porte), ③ Rückfrage « einsatz », ④ Hinweis dans l'export, serveur ① et ③ (P0001 buero_ueberlappung).
- MESURE : avec les clés de prod allumées, les MÊMES bancs, sans une ligne d'app, sont VERTS 9/9 sur 726322 :
  · W1D.1 porte + écran : P1 P23, lohn:buero_ueberlappung_server (lohnSchalter1114.js ; buero.js l.312/363/439 et BueroTab l.443 portent déjà bueroUeberlappungGrenze) ;
  · W1D.1 serveur : migration de prod 20261113432990_e7_w1d1_buero_ueberlappung_server.sql (P08), même clé ;
  · W1D.3 Rückfrage : P1 P23, lohn:buero_einsatz_rueckfrage_1114 (bueroRueckfragen prend déjà einsaetze, sd) ;
  · K18.25 : P24, lohn:brutto_hinweis (bruttoHinweis.js ; LohnBereich l.978/1019/1282, export.js l.50).
- CE LOT = BANCS SEULS : les deux bancs de la tête, joués CLÉS ALLUMÉES (le banc client les pose par lohnEntscheidSetzen / _readFromFuerBank, le banc PGlite pose read_from côté serveur), + un TÉMOIN clés éteintes (chevauchement accepté, pas de « einsatz », pas de Hinweis = la prod). Le banc PGlite vise désormais la migration de prod (QCM_B2_OHNE=1 l'ôte).
- VERT : npx vitest run les 2 bancs + src/modules/lohn entier + lauf4/kontrollen.test.js → 0 (393 fichiers, 3559 tests).
- DIFF DE COMPORTEMENT contre l'ancienne tête : aucun, une fois les trois clés de prod allumées ; clés éteintes, la prod d'aujourd'hui. Non repris : la migration 20261031142900 de la tête (remplacée par P08), et les versions de la tête de didem-13 / buero-eintragen-rejeu (bancs modifiés que la prod a fait évoluer ; règle REECRITURE).
- Pas d'écran touché → pas de chaîne LAUF 4 à jouer ; datencenter / audit-schirm / palette non concernés (aucune ligne d'app). Aucune écriture de paie, aucune migration, aucun nom ni montant.
- Allumage : les trois clés existent déjà (P23/P24/P08) ; c'est leur allumage (G3) qui livre R5. Je passe à R11.

