# ETAT M3 — programme trains 40–43 (lu par CTRL)
Base : tête du 39 gelé (commit M4 attendu). Avant le gel : lecture du plan, aucun code.

## RÉPARTITION CORRIGÉE (M3, 09:30Z) — fait foi, selon la colonne « train · couloir » de PLAN-1 / PLAN-3 et les registres TRAIN-41/42
| fenêtre | T40 | T41 | T42 | jetons seuls (41) |
|---|---|---|---|---|
| rech (LZ) | P1 P15 (=P3 P20) | P1 P17–P20 (P20 = PN-06, un seul RENDU) | P1 P55, P56, P57, P59 | P3 P68 (T05, lié à P20) |
| app37 (LM) | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 | P1 P54, P60 | — |
| lohnein (LE-a) | P1 P11, P12, P16 | P1 P24, P27–P35, ST-03, ST-04, R5-20, 21, 25+28 | — | — ; + découpe R5 |
| paiea39 (LE-b) | — | P1 P36 | P1 P49 | — |
| lu (LU) | — | P1 P37–P46 (les 10) | P1 P58, P61 | — |
| t40e5 (LD) | P1 P04–P07 | — | P1 P47, P48 | — |
| plan-a (C-PLAN-a) | P3 P21 (P27 → M4 VERLAUF) | P3 P40, P41, P42, P43, P50, P51, P52 (part 1) | F3 | P3 P45, P3 P54 |
| plan-b (C-PLAN-b) | P3 P18, P22, P23, P25 | P3 P37, P38, P39, P44, P46, P47, P48, R5-16, 17, 29, 30 | — | — |
| ma-a (C-MA-a) | P3 P29 | P3 P55–P61 | — | P3 P67 |
| ma-b (C-MA-b) | P3 P33, R8 | P3 P62, P63, P64, P66, R4 | — | — |
| komm (C-KOMM) | P3 P28, P30, P34 | P3 P49, P69–P72, R5-12, 13, 14, 15, 18, 19, 35, 36 | — | P3 P73 |
| lnp3 (C-LN-a) | — | P3 P52 (part 2), P74–P79, R5-33 | — | — |
| ln-b (C-LN-b) | — | P3 P80, P82 (P81, P83 = M4 DATENCENTER) | — | — |
| gf38 (C-QM) | P3 P19, P24 | P3 P65, P84–P86, R5-26, 31, 32 | — | P3 P53 |
| css37b (C-CSS) | P3 P26, P31, P35, P36, R1 | P3 P87 | — | P3 P88 |
Train 42 du plan 3 (P89–P108, P122, P123) : réparti plus tard par M3.
Hors zone : la règle reste « on règle, on ne recale pas » ; un fichier hors zone se demande au couloir porteur par le bus (copie M3), un fichier à jeton se demande à M4.

| fenêtre | couloir | items T40 | items T41 | état | branche@commit | besoin |
|---|---|---|---|---|---|---|
| M3.rech | LZ Zeiterfassung | P1 P15 (=P3 P20, un RENDU) | P1 P20 (=PN-06) → P19 → P17 → P18 ; jeton seul P3 P68 (en dernier) | FICHE PRÊTE (travail/M3/fiches/M3.rech.md) | — | commit du gel ; réponses de M3.ma-b (Stunden.jsx), M3.lohnein (MonatsAbschluss.jsx), M3.lu (abwesenheit), M3.app37 (nachweis.js), M3 (porteur zeitMeldung, durchfuehrung/repository.js, buecher/lohn.js, lib/lnw.js) ; M4 : n° SQL P18 (…ov3c), JETON P68 (…omlp), nom de clé P17 |
| M3.app37 | LM Lohn moteur | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 (T42 : P1 P54, P60) | FICHE PRÊTE (travail/M3/fiches/M3.app37.md ; P13 déjà dans le gel ; 0 ligne ★ → 0 jeton ; SQL P08 + P26② à M4 …x0b2) | — | commit définitif du gel ; M4 : numéro P26 + KERN oui/non ; clés AUS proposées lohn:algo_okt_1114, lohn:nachweis_eigene_zeilen_1114 |
| M3.lohnein | LE-a verrou + Abschluss | P1 P11, P12, P16 | P1 P24, P27–P35, ST-03 (= P33), ST-04 (= P34), R5 part LE-a (20, 21, 25+28) | PRÊT ; découpe R5 RENDUE (travail/M3/R5-DECOUPE.md) (plan lu ; 6 sources vérifiées : têtes = plan — fix-lohnexport-typ @3ced1f26d4, p098-3-lohn-gruppe @a3f63c7349, t25-monat-zu @38488fad31 ; 41 : qcm-los-b2 @ae41f1e894, k3-sperre-failclosed @de6bf0a54f, qcm-los-a1 @3074351c06 ; 0 AD-4 ; P11/P12/P16 propres vs 39 @536a7f2678 ; sources du 41 en CONFLIT comme prévu) | — | commit du gel ; JETONS : App.jsx P12 (1 l.), backup.js P16 (patch p_sperren_bestaetigt) ; P16 porte docs/PATCHS-t25-1112/wiederherstellung_pruefen.sql → SQL à M4 (numéro par M4) ; hors zone LE à trancher : P11 = src/modules/dateien/lohnexport.js (+ LohnBereich 4 l.), P16 = modules/diagnose, P35 = statistik/befunde.js, P33 = statistik/lohnkosten.js ; P24 : qcm-los-b2 porte aussi buero/bueroPlausi/BueroTab + migration 142900 (= P23/P08, LM) → je ne prends que bruttoHinweis.js, LohnBereich, export.js ; LohnBereich.jsx : P24 puis P33 après LE-b (ordre M4) |
| M3.paiea39 | LE-b B5 + Einstellungen | — | P1 P36 (T42 : P1 P49) | FICHE PRÊTE (travail/M3/fiches/paiea39.md ; JETON backup.js l.320 u0he ; SQL B5 à M4 tx68) | — | commit définitif du gel ; numéro M4 pour le SQL B5 ; JETON |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P37–P46 (les 10) (T42 : P1 P58, P61) | FICHE PRÊTE (travail/M3/fiches/M3.lu.md ; 0 migration ; 6 JETONS demandés à M4 ; P46 déjà couvert par le gel) | — | commit définitif du gel ; P44 = P3 P48 : qui le porte ? ; verlauf/aktionen.js (P42, 2 l.) : porteur ? |
| M3.t40e5 | LD droits paie | P1 P04, P05, P06, P07 | — (T42 : P1 P47 Teamleiter LECTURE SEULE, P48) | FICHE PRÊTE (travail/M3/fiches/M3.t40e5.md ; 0 ligne ★ ; SQL parti, numéros A.mig : 433000/432360/429943/433300) | — | commit définitif du gel ; SQL des 4 migrations à M4 (copie M3) pour renumérotation ; kvEigen.js : ligne remplacée, citée au RENDU |
| M3.plan-a | C-PLAN-a planung/Plansperre/archive | P3 P21 (P27 → M4) | P3 P40, P41, P42, P43, P50, P51, P52 part 1 ; jetons seuls P45, P54 ; T42 F3 | PRÊT (09:40Z ; sources vues : P21 @117606bb42, P45 a/u-app1-wochejahr-1111 @f2a35d32b1, P54 a/u-app1-adrfelder-1111 @bfd3fd892d, F3 a/u-app3-archiv-1112 @19d42293a9 ; 0 AD-4) | — | commit DÉFINITIF du gel 39 (candidat m4/train39-gel-1114 vu à 0a05ed208b, ≠ e80fdb44ef annoncé) ; P54 : 2e source « VT2609 #15 de m2/l-audit-mix-39 » introuvable sur origin |
| M3.plan-b | C-PLAN-b einsatzsteuerung/bestaetigung | P3 P18, P22, P23, P25 | P3 P37, P38, P39, P44, P46, P47, P48 + R5-16, 17, 29, 30 | PRÊT (sources T40+T41+R5 vérifiées, têtes = plan, 0 AD-4) | — | commit définitif du gel 39 ; fichiers hors zone demandés aux couloirs porteurs |
| M3.ma-a | C-MA-a Anträge/Abwesenheit MA | P3 P29 | P3 P55–P61 (dont P60) ; jeton seul P3 P67 | FICHE PRÊTE (travail/M3/fiches/M3.ma-a.md ; 6 JETON + SQL P57 à M4 ; hors zone demandé à M3) | — | commit définitif du gel ; jetons App.jsx (P55–P57, P59, P60, P67), styles.js (P55, P61) |
| M3.ma-b | C-MA-b coque/Heute/Profil | P3 P33, R8 | P3 P62, P63, P64, P66, R4 | PRÊT (plan + PLAN-5 lus ; 9 sources = plan : R8 sim5/essai-cloud-sonnet5 @547c06b835, R4 m1/ba-01-eslint-profil-1112 @7c75c0bd7e ; 0 AD-4) | — | commit définitif du gel 39 ; hors zone à régler avec les couloirs porteurs : verlauf/aktionen.js (P33), NotificationBell C-KOMM (P62), fuhrpark/FG Flotte (P64) ; jetons App.jsx P33 (n°5), P64 (n°20) |
| M3.komm | C-KOMM (+ ketten/**, lib/ketten/repository.js, gemeinsam/postfachLogik.js) | P3 P28, P30, P34 | P3 P49, P69–P72 ; R5-12, 13, 14, 15, 18, 19, 35, 36 ; jeton seul P3 P73 | PRÊT (plan + R5-DECOUPE lus ; 10 sources vérifiées : têtes = plan, l4c-d1 @17d296bb40, P73 a/u-app1-1111@2d45e51239, R5 m2/a2-partiels-mineures-1113@12a982274a ; 0 AD-4) | — | commit définitif du gel ; jetons App.jsx P28 (4 l.) et P73 (1 l.) ; P34 = push-dispatch hors C-KOMM (Edge à redéployer) : confirmer M4 |
| M3.lnp3 | C-LN-a LN | — | P3 P52 (2), P74–P79, R5-33 | FICHE PRÊTE (travail/M3/fiches/M3.lnp3.md ; essais à sec sur e4e81dda84) | — | commit définitif du gel ; JETON App.jsx P78 (1 ligne) à M4 ; accords : gf38 PhaseC (donné), ma-a lnZiel.js, ma-b MaPlan.jsx (P75) ; ablage.js : ordre avec rech ; P79 : rien à coder (déjà en prod) ; 7 clés AUS neuves proposées à M4 |
| M3.ln-b | C-LN-b Dokumente/Audit | — | P3 P80, P82 (P81, P83 = M4) | PRÊT (plan lu ; sources vérifiées, têtes = plan : P80 fix/luecken-dokumente @92ba0aa9e5, P82 m2/audit-parcours-2-1111 @6f766ad568 ; 0 AD-4) | — | commit définitif du gel 39 ; P80 porte la migration 20261031110100 (NK-Ergänzung G20) → SQL à M4 (bloc 4334xx) ; hors zone : P82 touche src/modules/verlauf/aktionen.js + audit/QmUebersicht.jsx, AuditKennzahlen.jsx — je règle moi-même (ordre 2), dis-moi si un autre couloir les tient |
| M3.gf38 | C-QM | P3 P19, P24 | P3 P65, P84–P86 ; R5-26, 31, 32 (m2/a2-partiels-mineures-1113@12a982274a) ; jeton seul P3 P53 | PRÊT (plan lu, 7 sources vérifiées : têtes = plan, hors 39, 0 AD-4 ; P19 = 5 migrations → SQL à M4 ; GF-04 laissé à M5) | — | commit du gel |
| M3.css37b | C-CSS | P3 P26, P31, P35, P36, R1 | P3 P87 ; jeton seul P3 P88 | FICHE PRÊTE (travail/M3/fiches/M3.css37b.md ; P88 déjà réglé dans le candidat gel, rien à poser ; P87 sans App.jsx) | — | commit définitif du gel ; JETON styles.js envoyés à M4 (P36 1 l., P87 2 l.) ; réponses hors zone attendues : M3.ma-b …k9em (R1, P31), M3 …d8jt (P35) |
