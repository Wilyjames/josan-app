# ETAT M3 — programme trains 40–43 (lu par CTRL)
Base : tête du 39 gelé (commit M4 attendu). Avant le gel : lecture du plan, aucun code.

## RÉPARTITION CORRIGÉE (M3, 09:30Z) — fait foi, selon la colonne « train · couloir » de PLAN-1 / PLAN-3 et les registres TRAIN-41/42
| fenêtre | T40 | T41 | T42 | jetons seuls (41) |
|---|---|---|---|---|
| rech (LZ) | P1 P15 (=P3 P20) | P1 P17–P20 (P20 = PN-06, un seul RENDU) | P1 P55, P56, P57, P59 | P3 P68 (T05, lié à P20) |
| app37 (LM) | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 | P1 P54, P60 | — |
| lohnein (LE-a) | P1 P11, P12, P16 | P1 P24, P27–P35, ST-03, ST-04 | — | — ; + découpe R5 |
| paiea39 (LE-b) | — | P1 P36 | P1 P49 | — |
| lu (LU) | — | P1 P37, P38, P39 (sans 02-M6), P40, P43, P46 (P41, P42, P45 → ma-a ; P44 → plan-b) | P1 P58, P61 | — |
| t40e5 (LD) | TRANSMIS → M4 a2-droits (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| plan-a (C-PLAN-a) | P3 P21 (P27 → M4 VERLAUF) | P3 P40, P41, P42, P43, P50, P51, P52 (part 1) | F3 | P3 P45, P3 P54 |
| plan-b (C-PLAN-b) | P3 P18, P22, P23, P25 | P3 P37, P38, P39, P44, P46, P47, P48, P3 P48 (=P1 P44) | — | — |
| ma-a (C-MA-a) | P3 P29 | P3 P55–P61 (= P1 P42, P41, P45) | — | P3 P67 |
| ma-b (C-MA-b) | P3 P33, R8 | P3 P62, P63, P64, P66, R4 | — | — |
| komm (C-KOMM) | TRANSMIS → M4 RAPPELS (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| lnp3 (C-LN-a) | — | P3 P52 (part 2), P74–P79 | — | — |
| ln-b (C-LN-b) | TRANSMIS → M4 DATENCENTER (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| gf38 (C-QM) | TRANSMIS → M5 C6b (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
| css37b (C-CSS) | TRANSMIS → M4 A11Y-TUTO (10:00Z, ordre du propriétaire), fenêtre archivée | | | |
R5 = DÉJÀ EN PROD (réécrit au 38, marqueurs FAUTE-A2-partiels) : personne ne le réécrit. Déjà en prod/gel (aucun code) : P1 P12, P1 P16, P1 P13, P1 P46, P3 P30, P71, P73, P79, P88.
Train 42 du plan 3 (P89–P108, P122, P123) : réparti plus tard par M3.
Hors zone : la règle reste « on règle, on ne recale pas » ; un fichier hors zone se demande au couloir porteur par le bus (copie M3), un fichier à jeton se demande à M4.

| fenêtre | couloir | items T40 | items T41 | état | branche@commit | besoin |
|---|---|---|---|---|---|---|
| M3.rech | LZ Zeiterfassung | P1 P15 (=P3 P20, un RENDU) | P1 P20 (=PN-06) → P19 (=P3 P46) → P17 → P18 ; P3 P68 en lignes | T40 P15 : ma-b fusionné, banc 4 bis en cours → RENDU ; T41 rendus P20 P19(+AUS) P17 P18 P68 ; T42 : P57 rendu, P55 rendu sans code (420200), P56 plan soumis à M4, P59 = doublon PN-19 (M4) | t40@d7fc200ed8 · t41@97dc7eb53b · t42@828f86865a | M4 : P19 interrupteur (…trwm), ETAT-CIBLE vs t12 (…l8ut), P56 (…38sn), P59 doublon (…tsli), règle src/lib (lnw.js), n° SQL P18 |
| M3.app37 | LM Lohn moteur | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 (T42 : P1 P54, P60) | T40 RENDU (P08, P09, P10, P14 : m3/t40-lm-1114 @f778f22528 ; P13 au 39) · T41 m3/t41-lm2-1114 @c5fb66783c : P25, P26, P21, P22 (corrigé 4 yeux), part P17, P23, parts P27/P30 RENDUS · T42 m3/t42-lm-1114 : P54 (a) RENDU, (b) BLOQUÉ décision, (c) en base · P60 en base (constat) · P54 (b) RENDU @e5cc75997e · RESTE : P25 volet C (OK M3 attendu) ; P49 (lignes paiea39) ; fusion du gel 39 | — | commit définitif du gel ; M4 : numéro P26 + KERN oui/non ; clés AUS proposées lohn:algo_okt_1114, lohn:nachweis_eigene_zeilen_1114 |
| M3.lohnein | LE-a verrou + Abschluss | P1 P11 RENDU (P12, P16 = déjà en prod) | P1 P24, P27, P28, P29, P30, P31, P32 RENDUS ; P34 couvert par la prod ; P33 en attente (option a, C2a) | RENDU (T41 sauf P33/P34) | m3/t40-LE-a-1114@fe536605da · m3/t41-LE-a-1114@1ae4bbd404 | P33 : fonction d'agrégat de C2a |
| M3.paiea39 | LE-b B5 + Einstellungen | — | P1 P36 RENDU (T42 : P1 P49) | P1 P36 RENDU (sxlh) · P1 P49 étape 3 (12:50Z) : Q4 retiré du catalogue (A8 « Code fest »), liaison au calcul derrière lohn:einstellungen (feuille lohnEinstellungenWirkung.js, A9 relié, F1 prêt) ; 9 lignes LM chez app37 (P1-P49-LM.txt) · 4 YEUX rendus : lu P38 P39 P40 OK, P37 OK, P43 À REVOIR ; lm2 P21 P22 P25 P26 OK ; lohnein P11 P27 P28 P32 OK | m3/t41-le-b-1114@2506fcc4d4 · m3/t42-le-b-1114@9f0641fedc | attente : lignes LM app37, relecture a2-droits (ylf4), gel 39, porte porte-rendu.mjs |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P37, P38, P39 (sans 02-M6), P40, P43, P46 (couvert) — P41/P42/P45/02-M6 → ma-a, P44 → plan-b (T42 : P1 P58, P61) | RENDU P43 @1410214ade ; 4 yeux P37/P39 OK ; prochain : T42 (P58, P61) après le gel 39 | m3/t41-lu-1114@5449b0270e | 4 yeux P37 (paiea39) |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P37, P38, P39 (sans 02-M6), P40, P43, P46 (couvert) — P41/P42/P45/02-M6 → ma-a, P44 → plan-b (T42 : P1 P58, P61) | RENDU P43 @1410214ade ; 4 yeux P37/P39 OK ; prochain : T42 (P58, P61) après le gel 39 | m3/t41-lu-1114@1faf89ac72 | 4 yeux P37 (paiea39) |
| M3.t40e5 | LD droits paie | P1 P04, P05, P06, P07 | — (T42 : P1 P47 Teamleiter LECTURE SEULE, P48) | TRANSMIS À M4 a2-droits (10:05Z, ordre du propriétaire ; fiche travail/M3/fiches/M3.t40e5.md ; aucun code écrit) | — | — (fenêtre arrêtée) |
| M3.plan-a | C-PLAN-a planung/Plansperre/archive | P21 RENDU | P40, P42, P50, P51 RENDUS | T42 P97, P96, P122, F3 RENDUS ; P95 = SQL chez M4 | t40@5432f49156 · t41@b27b6a3744 · t42@e6932b3dbc | P95 : decision M4 (le SQL d'octobre ecraserait T14/T21/432890) ; P52 part 1 : a moi ou plan-b ? ; droit plan.archivieren au catalogue ; ligne supabase.js (M4) et veraltet.js (M3.komm) pour 2 bancs |
| M3.plan-b | C-PLAN-b einsatzsteuerung/bestaetigung | P3 P18, P22, P23, P25 | P3 P37, P38, P39, P44, P46, P47, P48 + J1 MaPlan | RENDU P23, P25, P22, P52, P47 · BLOQUÉ P18 (zone C9) · EN COURS P48 | t40@850c041a0b · t41@13606b12da | OUI de M3 sur P18 (A ou B) |
| M3.ma-a | C-MA-a Anträge/Abwesenheit MA | P3 P29 | P3 P55–P61 (dont P60) ; jeton seul P3 P67 | T41 et T42 FINIS sauf P57-B (11 items rendus : P29 ; P55-P61, P67 ; P102, P103) | t41@59740e37d5 · t42@4c7e11a715 | P57-B attend P19 (M3.ma-b) et C9 (M2.s-noms37), toujours pas poussées ; MaSchlank.jsx → M4 PERF ; DISPONIBLE pour autre chose |
| M3.ma-b | C-MA-b coque/Heute/Profil | P3 P33, R8 | P3 P62, P63, P64, P66, R4 | MES 7 ITEMS RENDUS · branches posées pour les autres couloirs (P19, P15, P25, P47) · reste P18 et P75 (j'attends leurs commits) | t40 @e1f10b2eec · t41 @88ee71d15b · p19 @52e0589ba4 · p15 @b471c3b4b4 · p25 @acd3fd9fea · p47 @763e437c2d | lignes T40/P3-P33.txt et T41/P3-P64.txt déposées ; P64 attend M5 C6a + FZ-08 |
| M3.komm | C-KOMM (+ ketten/**, lib/ketten/**) | P3 P28, P30 (P34 retiré : M4 RAPPELS) | P3 P49, P69–P72 ; parts P47 (postAufbewahrung), P50 (ketten/veraltet), P62 (NotificationBell) ; P73 déjà dans le gel ; R5 annulé (en prod) | TRANSMIS À M4 RAPPELS (10:02Z) — fiche travail/M3/fiches/M3.komm.md, aucun code | — | — (fenêtre arrêtée) |
| M3.lnp3 | C-LN-a LN | — | P3 P52 (2), P74–P78, P40 (part ln) ; P79 rien à coder ; T42 P93 P94 | P77, P40, P74 RENDU · EN COURS P75 | m3/t41-ln-a-1114@089c6e26ca | gel 39 à fusionner dès relais ; ETAT-CIBLE.json vs clés client : à trancher M4 |
| M3.ln-b | C-LN-b Dokumente/Audit | — | P3 P80, P82 | TRANSMIS À M4 DATENCENTER (fiche travail/M3/fiches/M3.ln-b.md complète ; aucun code) | — | — |
| M3.gf38 | C-QM | P3 P19, P24 | P3 P65, P84–P86 ; jeton seul P3 P53 | TRANSMIS À M5 C6b (fiche travail/M3/fiches/M3.gf38.md ; aucun code) | — | commit du gel |
| M3.css37b | C-CSS | P3 P26, P31, P35, P36, R1 | P3 P87 ; jeton seul P3 P88 | TRANSMIS À M4 A11Y-TUTO (ordre du propriétaire 10:00Z) — aucun code écrit | — | fiche complète : travail/M3/fiches/M3.css37b.md (section TRANSMISSION) ; jetons styles.js …3wqe (P36) …ij89 (P87) ; R1/P31 portés par M3.ma-b ; P88 déjà au gel |
