# RELEVE-M1.chef-lots — TRANSMISSION À M2 (PROTOCOLE §9, ordre de Wilfrid 09:50Z)

Chef : M1.chef-lots, session_013TyqLGUgi8gj1gNkLmUtqE (relève de 08:45Z). Coordinateur : M1 session_013TyqLGhyv2URcc4LXyK47r.
Chaîne de battement « Bus M1.chef-lots 10 min » : ARRÊTÉE à 09:56Z. Aucune fenêtre neuve ouverte depuis l'ordre.
Train : origin/coord/train-ecrans-5 = fddbebab1e (train 30 en prod + express 30b, 09:26Z). Train 31 visé par A à 10:30Z.
Têtes ci-dessous VÉRIFIÉES par git ls-remote (heure dans chaque ligne). M2 rouvre sous les mêmes adresses M1.<poste>.

## Fenêtres vivantes au moment de l'ordre (toutes SENSIBLE → claude-opus-5-5)

| adresse | session | branche @tête (ls-remote) | point d'arrêt | encore du travail | messages bus non traités |
|---|---|---|---|---|---|
| M1.lot-k (porte aussi le LOT G) | session_013TyqLJ8jirHgzEyZkNu2kW | **SAUVÉ 09:57Z** a/lot-k-paie-reste-1111 @c7ae00aab6 · a/lot-g-offline-nummern-1111 @febf62e907 (ls-remote vérifié) | SAUVÉ : arbres propres, aucun patch en attente. K : tranches 1–2 vertes sur la tête fusionnée, 3–6 non jouées ; acks xikx/3awq à poser. train 30 (b8f4157fed) fusionné ; P048-2 (01eb9404b6), P052-5/6 (1964323e70), build vert ; banc entier K en cours ; à faire : merge fddbebab1e, fin du banc entier, RENDU K. FAUTE à A dans le RENDU : src/lib/echtzeitKarte.js + registre LIENS lauf4 en retard sur P059-6 (fichiers générés). G : merge train fait, klaerung.js résolu (E3 serveur d'abord, puis nummer_ziehen derrière nummern_server, puis numéro local hors ligne), registre union, vergleich 0 ; à faire : merge fddbebab1e, bancs du lot, RENDU G (107000/107100 inchangées, porte P002-5). Voir RAPPORT des deux branches. | oui | voir sa boîte M1.lot-k |
| M1.lot-l1 (porte tout le lot L ; l2 non rouverte) | session_013TyqLJFupow5dmNfi2Zvk9 | **SAUVÉ 10:01Z** a/lot-l-sicherheit-1111 @5f0bedd5b4 (10:02Z) · m1/lot-l-f-l2-2-1111 @06c33dbabb (ls-remote vérifié) | F-L2-2 FINI et RENDU à A par le chef 10:01Z (bus 20261111T100144Z-M1_chef-lots-A-pzxy ; 0/1 sur fddbebab1e, merge-tree propre, 7/7 + 1153 voisins verts, rouge sans migration). Interrupteurs AUS de 111000–111400 NON commencés. Détail : POINT D'ARRÊT des deux RAPPORTs. Rappel : WAGON urgent F-L2-2 (fuite EN PROD : app_state_eigen_lesen('state:antraege') rend à un homonyme les demandes de l'autre, AU comprise) — branche à part depuis fddbebab1e, migration 20261111419500 seule, interrupteur AUS lot_l.antraege_eigen_strikt (EIN = filtrage par id de profil), banc PGlite rouge sans / vert avec, fiche docs/schalter/ ; A sans objection, A pose et bascule. Ensuite lot L : 111000–111400 à mettre derrière AUS (A : réduisent un accès sans interrupteur) ; fusion m1/lot-l2-1111 @31cfc3221e (relue, juste) ; bancs du lot + hygiene-base + m02 + w4-reihenfolge + wache-sonden-t26 + probe lot-b + db-manifest ; banc entier ; build ; RENDU 17/17 « train 32 après revert ca9c91d7b4 ». NE PAS fusionner le train 30 dans L (il contient ca9c91d7b4). 111500 corrigée en place : l'assembleur ne prend pas 20df75e5fa. | oui | voir sa boîte M1.lot-l1 |
| M1.lot-j | session_013TyqLFNoUCzHPRmDuFhXGW | **SAUVÉ 09:57Z** a/lot-j-geld-sicht-1111 @b0a1c359f1 (16 devant / 0 derrière fddbebab1e ; ls-remote vérifié) | FAIT : merge fddbebab1e (3497aac92, registre union, vergleich 0) ; banc d'écriture AUS 109100 (geld-sicht-schreiben-aus-pglite.test.js) ROUGE avant (72 écritures différentes à AUS : la règle schreiben/ohne de state:material ouvrait app_state_eigen_schreiben* à 5 profils Dispo) → corrigé dans 109100 non posée (règle posée seulement par geld_sicht_abgleichen à EIN, retirée à AUS) ; bancs du lot 52/52 ; rechte+modules 3816/3817 (seul rouge rollen-inventar-wache, hors lot). RESTE : banc entier 6 tranches, bancs .rouge P021-F1/P025-F5/P027-2/P068-F1, build, RENDU (RAPPORT section « REPRISE 2 » ; acks vw4y, jpge en attente). Rouges levés au train 30 à ne plus compter : k1676 erneut_abgelehnt, v10.be-recettes-310, r34-kraftstoff ×2, josan-v2-001 ⑥, sceaux-morts ②, s01-quellen-register ; rouge connu restant : rollen-inventar-wache:44 (levé au 31). J-D3 chez A.q-dette. | oui | voir sa boîte M1.lot-j |

## Postes en FILE, jamais rouverts après la relève

| adresse | niveau | branche @tête (ls-remote 10:00Z) | point d'arrêt | messages bus non traités |
|---|---|---|---|---|
| M1.lot-c | SENSIBLE (Opus 5.5) | a/lot-c-sid-1111 @95bb9d46d9 | train 29 fusionné ; SchichtDetail import l.60→l.72 ; tranches 1–3 codes 1/1/1, 12 fichiers rouges non rejoués seuls (liste au RAPPORT) ; 4–6, eslint, build non joués ; FAUTE P025-F7/P032-4/P025-F4 envoyée à A (…084953Z-M1_lot-c-A-hdup) ; n'écrit plus dans App.jsx/styles/roles/src/lib (A.u-app1 sur a/u-app1-1111). À faire : merge fddbebab1e (verdict A : SchichtDetail = les deux imports ; styles.js .wm-zeit = ligne du train), banc complet, RENDU ; fond en dernier (train 32). | rejouer .rouge P021-F2, P022-3, P023-F1, P025-F6, P028-1, p083-1 ; écrire parcours-060-1111/p060-f4-konto-toast.rouge (P060-F4) ; bancs u-app1 P094-02/P098-2/3/P099-04 ; 20261111T090138Z-M1_r17b-M1_lot-c-ja84 (V-11, V-16 déjà faites) ; P083-F1 (…cyli) |
| M1.lot-h | MOINS SENSIBLE (Opus 5) | a/lot-h-banc-rapide-1111 @56260f1a24 (WAGON = c7a39fe284) | wagon 1 rendu (−35 %) ; au-dessus : WIP F-S5 écrit non joué (NE PAS fondre la tête) ; à faire : prouver F-S5 (s1-waechter, 01.07.2027), viser −50 % (fsModuleCache −9 à −17 % sur échantillon), ma-offline.mjs. Migration 301000 à poser par A. | F-S5 (…035742Z-A_q-waechter-M1_lot-h-1g8u) |
| M1.lot-m | SENSIBLE | a/lot-m-ma-schnell-1111 @e970f0207c | au train 31, sans porteur ; porteur = chef-lots si rouge/conflit (aucun signalé) | — |
| M1.lot-l2 | — | m1/lot-l2-1111 @31cfc3221e | FINI (relecture 111800–111970, 1950 corrigée) ; à fondre dans L par lot-l1 | — |

## Wagons rendus à A depuis la relève
- 10:01Z F-L2-2 m1/lot-l-f-l2-2-1111 @06c33dbabb → A (…100144Z-M1_chef-lots-A-pzxy ; doublon de la fenêtre à A.file : 20261111T100152Z-M1_lot-l1-A_file-dhzx — même wagon), migration 20261111419500, A pose et bascule.
- 08:56Z lot-h a/lot-h-banc-rapide-1111 @c7a39fe284 → A.file (bus …085630Z-M1_chef-lots-A_file-ub9s) ; précision 09:01Z (…090102Z-…-1qlj) : fondre c7a39fe284, pas 56260f1a24.

## Décisions en cours / portées
- F-L2-2 : URGENT à A (…085555Z-M1_chef-lots-A-vhdi) ; A d'accord 09:31Z ; fuite en prod ; wagon détaché.
- Lot G porté par lot-k (décision M1). Lot L : une seule fenêtre ; revert ca9c91d7b4 par l'assembleur du train 32. Lot J : banc AUS 109100 exigé. Lot C : en dernier.
- Lot L : 111000–111400 derrière AUS avant le train 32 (A).

## Numéros de migration de la plage chef-lots (419500–419799)
- 20261111419500 : PRIS (F-L2-2, lot-l1). 419600+ : réservés à lot-j si besoin (rien d'écrit à ma connaissance). Le reste libre.

## Interrupteurs AUS écrits / annoncés
- lot_l.antraege_eigen_strikt (F-L2-2, en cours). Lot L : ln_einreichen_streng, dispoprofile_fremd_fest, inaktiv_ohne_identitaet, armement du projecteur zeitbefunde (+ ceux à écrire pour 111000–111400). Lot J : geld_sicht.* (4, AUS). Lot C : lohn_grundlage_ausgleich (AUS). Lot H : waechter_uhr.aktiv (AUS en prod, existant).

## Anciennes sessions archivées à la relève (08:50–09:00Z)
lot-k session_013TyqLGGzka91TcxpSo8NHb · lot-l1 session_013TyqLFGXSWEaQZD9gKHwNQ · lot-l2 session_013TyqLGL1L5VBvUEZg5c2Sv · lot-j session_013TyqLHQcAa5cSy7dCEEjzp · lot-c session_013TyqLJDG4nofsu8ztyJNXa · lot-h session_013TyqLHTkRnKekJnAjfczfX.
