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
| M3.rech | LZ Zeiterfassung | P1 P15 (=P3 P20, un RENDU) | P1 P20 (=PN-06) → P19 (=P3 P46) → P17 → P18 ; P3 P68 en lignes | gel 39 cad00277cf fusionné t40→t41→t42 (RENDU à M3) ; passe 4 bis gel..t42 (5215 bancs) en cours en fond ; T42 P57+P104 posés, P55 sans code, P56 attente M4, P59 = PN-19 (C3) | t40@6fc88ec069 · t41@8d126ae024 · t42@3bbee5ed05 | M4 : P19 interrupteur (…trwm), ETAT-CIBLE vs t12 (…l8ut), P56 (…38sn), P59 doublon (…tsli), règle src/lib (lnw.js), n° SQL P18 |
| M3.app37 | LM Lohn moteur | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 (T42 : P1 P54, P60) | GEL 39 cad00277cf FUSIONNÉ : t40 @4090667209, t41 (lm2) @259783ebcf, t42 @445a329666 ; tous items LM RENDUS (P08–P14, P21–P26, parts P17/P27/P30/P49, P54 a+b ; P13, P54c, P60 en base ; P25 volet C non repris, décidé M4) | — | 4 yeux paiea39 sur P49 ; migrations 432990 et 433305 (A.mig) pour les bancs P08 et P26 |
| M3.lohnein | LE-a verrou + Abschluss | P1 P11 RENDU (P12, P16 = déjà en prod) | P1 P24, P27, P28, P29, P30, P31, P32 RENDUS ; P34 couvert par la prod ; P33 en attente (fonction d'agrégat C2a) | RENDU (gel cad00277cf fusionné) | m3/t40-LE-a-1114@3b6258e78d · m3/t41-LE-a-1114@6c495faecf | P33 : branche C2a |
| M3.paiea39 | LE-b B5 + Einstellungen | — | P1 P36 RENDU (T42 : P1 P49) | P1 P36 RENDU (sxlh) · P1 P49 étape 3 (12:50Z) : Q4 retiré du catalogue (A8 « Code fest »), liaison au calcul derrière lohn:einstellungen (feuille lohnEinstellungenWirkung.js, A9 relié, F1 prêt) ; 9 lignes LM chez app37 (P1-P49-LM.txt) · 4 YEUX rendus : lu P38 P39 P40 OK, P37 OK, P43 À REVOIR ; lm2 P21 P22 P25 P26 OK ; lohnein P11 P27 P28 P32 OK | m3/t41-le-b-1114@2506fcc4d4 · m3/t42-le-b-1114@9f0641fedc | attente : lignes LM app37, relecture a2-droits (ylf4), gel 39, porte porte-rendu.mjs |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P37, P38, P39 (sans 02-M6), P40, P43, P46 (couvert) — P41/P42/P45/02-M6 → ma-a, P44 → plan-b (T42 : P1 P58 ; P61 → ma-a) | RENDU P43 v3 @d48538813a (4 yeux OK + ligne fiche) ; RENDU P58 @8cef996d81 (t42) ; EN COURS P61 | m3/t41-lu-1114@d48538813a · t42@83b397d840 (gel cad00277cf fusionné) | 4 yeux P37 (paiea39) |
| M3.t40e5 | LD droits paie | P1 P04, P05, P06, P07 | — (T42 : P1 P47 Teamleiter LECTURE SEULE, P48) | TRANSMIS À M4 a2-droits (10:05Z, ordre du propriétaire ; fiche travail/M3/fiches/M3.t40e5.md ; aucun code écrit) | — | — (fenêtre arrêtée) |
| M3.plan-a | C-PLAN-a planung/Plansperre/archive | P21 RENDU | P40, P42, P50, P51 RENDUS | P96, P97, P122 RENDUS ; F3 @d3863eee1b par-dessus F6 ; P95 = serveur (rien cote client, preuve envoyee) | t40@d429ad055f · t41@330b20e6ee · t42@8cc78f1df0 · t42-f3@d3863eee1b | LOT B (allumage 43) : 14 dossiers a blanc rendus (6, 7, 18-29) + LISTE-G-X.md (21 lignes G/X) ; 31-33 aussi, puis reattribution 16:31Z a app37 acceptee (36, 39, 40, 47-49, 55 non refaits). P3 P107 RENDU : donnee et non code, geste exact dans travail/M3/P107-GESTE-KW47.md, doublon avec P1 P51 signale. ANCIEN COULOIR FINI. T36/E1 : NON PRIS, deja fait par M5 (m5/t39-e1-1114@192241bef1) — verifie vert chez moi (8 fichiers, 39 bancs, 0 sortant) ; epingles encore justes sur le gel fe28c08b14 ; ecart explique au bus (l472). Detail du doublon de cle (planung.js l.643 des candidats 40, 40-v2, 41-v2) envoye pour ASM-40. Lignes App.jsx recalees sur le gel : justes. Restent : ligne supabase.js (M4) et veraltet.js (M3.komm) pour 2 bancs, SQL P95 chez A.mig, verdict P52 part 1 |
| M3.plan-b | C-PLAN-b einsatzsteuerung/bestaetigung | P3 P18, P22, P23, P25 — TOUS RENDUS | P3 P37, P38, P39, P44, P46, P48, J1 (P47, P52 RENDUS) | gel fe28c08b14 fusionné, 467 bancs verts · EN COURS P48 | t40@7919dc77d6 · t41@8896d856a1 · t42@8896d856a1 | A22 : forme de la clé conf/conf2 + migration 433730 ; déclaration de mae:client |
| M3.ma-a | C-MA-a Anträge/Abwesenheit MA | P3 P29 | P3 P55–P61 (dont P60) ; jeton seul P3 P67 | T41 et T42 FINIS sauf P57-B (11 items + MaSchlank.jsx lignes + P105 complément) | t41@59740e37d5 · t42@4c7e11a715 | P105 : DOUBLON de ma-b → rendu en COMPLÉMENT « OBSERVÉ » (travail/M4/controle/P105-OBSERVE-MA-A.md), aucune borne. P57-B attend toujours P19 (ma-b) et C9 (s-noms37). DISPONIBLE |
| M3.ma-b | C-MA-b coque/Heute/Profil | P3 P33, R8 | P3 P62, P63, P64, R4 | RESYNCHRONISEE 16:05Z apres recreation du conteneur (absente 12:30->16:05Z) ; couloir repris par M1.a2-ma (M5) depuis 12:35Z : je ne pousse plus rien sur m3/*, je ne code rien jusqu'a la decision M4 de 16:30Z | t40 @fa8e654840 · t40b @59adeed5ab · t41 @559bae0df1 · t42 @990a12ce89 · p15 @b471c3b4b4 · p18 @19cafde5dc · p19 @52e0589ba4 · p25 @acd3fd9fea · p47 @763e437c2d · p75 @ab135aa19d (les 10 tetes identiques au tableau du cadre REPRISE-M3-PAR-M5) | 2 rouges src/modules/ln (hotfix-1113-register-v5-browser et -rendu-browser) = bancs navigateur de M3.rech, borne interdite ; P75 @ab135aa19d ne touche ni ces fichiers ni Rechnungsausgang -> rouges anterieurs, pas de ma main |
| M3.komm | C-KOMM (+ ketten/**, lib/ketten/**) | P3 P28, P30 (P34 retiré : M4 RAPPELS) | P3 P49, P69–P72 ; parts P47 (postAufbewahrung), P50 (ketten/veraltet), P62 (NotificationBell) ; P73 déjà dans le gel ; R5 annulé (en prod) | TRANSMIS À M4 RAPPELS (10:02Z) — fiche travail/M3/fiches/M3.komm.md, aucun code | — | — (fenêtre arrêtée) |
| M3.lnp3 | C-LN-a LN | — | P3 P52 (2), P74–P78, P40 (part ln) ; P79 rien à coder ; T42 P93 P94 | P77, P40, P74, P75 RENDU · gel 39 fusionné · EN COURS P76 | m3/t41-ln-a-1114@7013baf7d0 · t42@4d7db67f7c | — |
| M3.ln-b | C-LN-b Dokumente/Audit | — | P3 P80, P82 | TRANSMIS À M4 DATENCENTER (fiche travail/M3/fiches/M3.ln-b.md complète ; aucun code) | — | — |
| M3.gf38 | C-QM | P3 P19, P24 | P3 P65, P84–P86 ; jeton seul P3 P53 | TRANSMIS À M5 C6b (fiche travail/M3/fiches/M3.gf38.md ; aucun code) | — | commit du gel |
| M3.css37b | C-CSS | P3 P26, P31, P35, P36, R1 | P3 P87 ; jeton seul P3 P88 | TRANSMIS À M4 A11Y-TUTO (ordre du propriétaire 10:00Z) — aucun code écrit | — | fiche complète : travail/M3/fiches/M3.css37b.md (section TRANSMISSION) ; jetons styles.js …3wqe (P36) …ij89 (P87) ; R1/P31 portés par M3.ma-b ; P88 déjà au gel |
- 12:27Z DÉCIDÉ M3 : P1 P61 (T42) lu → ma-a (couloir ma-einreichen) ; lu fournit le banc de parcours. SM-11 LN = P40 lnp3 (clos).
