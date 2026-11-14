# ETAT M3 — programme trains 40–43 (lu par CTRL)
Base : tête du 39 gelé (commit M4 attendu). Avant le gel : lecture du plan, aucun code.

## RÉPARTITION CORRIGÉE (M3, 09:30Z) — fait foi, selon la colonne « train · couloir » de PLAN-1 / PLAN-3 et les registres TRAIN-41/42
| fenêtre | T40 | T41 | T42 | jetons seuls (41) |
|---|---|---|---|---|
| rech (LZ) | P1 P15 (=P3 P20) | P1 P17–P20 (P20 = PN-06, un seul RENDU) | P1 P55, P56, P57, P59 | P3 P68 (T05, lié à P20) |
| app37 (LM) | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 | P1 P54, P60 | — |
| lohnein (LE-a) | P1 P11, P12, P16 | P1 P24, P27–P35, ST-03, ST-04 | — | — ; + découpe R5 |
| paiea39 (LE-b) | — | P1 P36 | P1 P49 | — |
| lu (LU) | — | P1 P37–P46 (les 10) | P1 P58, P61 | — |
| t40e5 (LD) | P1 P04–P07 | — | P1 P47, P48 | — |
| plan-a (C-PLAN-a) | P3 P21, P27 | P3 P40, P41, P42, P43, P50, P51, P52 (part 1) | F3 | P3 P45 |
| plan-b (C-PLAN-b) | P3 P18, P22, P23, P25 | P3 P37, P38, P39, P44, P46, P47, P48 | — | P3 P54 |
| ma-a (C-MA-a) | P3 P29 | P3 P55–P61 | — | P3 P67 |
| ma-b (C-MA-b) | P3 P33, R8 | P3 P62, P63, P64, P66, R4 | — | — |
| komm (C-KOMM) | P3 P28, P30, P34 | P3 P49, P69–P72 | — | P3 P73 |
| lnp3 (C-LN-a) | — | P3 P52 (part 2), P74–P79 | — | — |
| ln-b (C-LN-b) | — | P3 P80, P82 (P81, P83 = M4 DATENCENTER) | — | — |
| gf38 (C-QM) | P3 P19, P24 | P3 P65, P84–P86 | — | P3 P53 |
| css37b (C-CSS) | P3 P26, P31, P35, P36, R1 | P3 P87 | — | P3 P88 |
Train 42 du plan 3 (P89–P108, P122, P123) : réparti plus tard par M3.
Hors zone : la règle reste « on règle, on ne recale pas » ; un fichier hors zone se demande au couloir porteur par le bus (copie M3), un fichier à jeton se demande à M4.

| fenêtre | couloir | items T40 | items T41 | état | branche@commit | besoin |
|---|---|---|---|---|---|---|
| M3.rech | LZ Zeiterfassung | P1 P15 (=P3 P20, un RENDU) | P1 P17, P18, P19, P20 (=P4 PN-06, un RENDU) ; jeton seul P3 P68 | PRÊT (plan lu ; 7 sources vérifiées, têtes = plan, 0 AD-4 ; T42 : P1 P55, P56, P57, P59) | — | commit du gel ; P18 : SQL à M4 + lignes rechteKatalog.js à M4 a2-droits |
| M3.app37 | LM Lohn moteur | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 (T42 : P1 P54, P60) | PRÊT (plan lu, 10 sources vérifiées : têtes = plan, 0 AD-4) | — | commit définitif du gel du 39 |
| M3.lohnein | LE-a verrou + Abschluss | P1 P11, P12, P16 | P1 P24, P27–P35, ST-03 (= P33), ST-04 (= P34), R5 part LE-a (20, 21, 25+28) | PRÊT ; découpe R5 RENDUE (travail/M3/R5-DECOUPE.md) (plan lu ; 6 sources vérifiées : têtes = plan — fix-lohnexport-typ @3ced1f26d4, p098-3-lohn-gruppe @a3f63c7349, t25-monat-zu @38488fad31 ; 41 : qcm-los-b2 @ae41f1e894, k3-sperre-failclosed @de6bf0a54f, qcm-los-a1 @3074351c06 ; 0 AD-4 ; P11/P12/P16 propres vs 39 @536a7f2678 ; sources du 41 en CONFLIT comme prévu) | — | commit du gel ; JETONS : App.jsx P12 (1 l.), backup.js P16 (patch p_sperren_bestaetigt) ; P16 porte docs/PATCHS-t25-1112/wiederherstellung_pruefen.sql → SQL à M4 (numéro par M4) ; hors zone LE à trancher : P11 = src/modules/dateien/lohnexport.js (+ LohnBereich 4 l.), P16 = modules/diagnose, P35 = statistik/befunde.js, P33 = statistik/lohnkosten.js ; P24 : qcm-los-b2 porte aussi buero/bueroPlausi/BueroTab + migration 142900 (= P23/P08, LM) → je ne prends que bruttoHinweis.js, LohnBereich, export.js ; LohnBereich.jsx : P24 puis P33 après LE-b (ordre M4) |
| M3.paiea39 | LE-b B5 + Einstellungen | — | P1 P36 (T42 : P1 P49) | PRÊT (plan lu ; sources = plan, 0 AD-4 ; contre le candidat gel @e80fdb44ef : b5-entscheidung en conflit sur verlauf/aktionen.js et manifest-abweichungen.json — je les résous moi-même après le gel ; wip-b5 propre) | — | commit définitif du gel ; numéro neuf pour 433060 v2 (SQL à M4) ; jeton backup.js l.320 en dernier |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P38, P40, P43, P44, P46, P58, P61 | PRÊT (plan lu, sources vérifiées, aucun code) | — | commit du gel du 39 ; P58/P61 = train 42 au registre ; P44 doublon P3 P48 (C-PLAN) |
| M3.t40e5 | LD droits paie | P1 P04, P05, P06, P07 | — (T42 : P1 P47 Teamleiter LECTURE SEULE, P48) | PRÊT (plan lu ; 4 sources = plan : P04 m4/r-paie-ld7-39-1113 @11e86fb780, P05 m2/a2-droits-verlauf-1113 @7c8cb15515, P06 m2/zero-abschluss-journal-1111 @2f371a28de, P07 m2/zero-ein-fix-stunden-1111 @a000822ffa ; 0 AD-4 ; contre le candidat gel @e80fdb44ef : P04 propre, P05–P07 conflits manifest/banc w4 seulement) | — | commit définitif du gel ; SQL des 4 migrations à M4 (copie M3) pour renumérotation ; kvEigen.js : ligne remplacée, citée au RENDU |
| M3.plan-a | C-PLAN-a planung/Plansperre/archive | P3 P21, P27 | P3 (part C-PLAN-a) | PRÊT (plan lu ; P21 m2/a2-plan-14-1113@117606bb42 et P27 a/perf-plan-2-verlauf-1111@78bc3693bc = plan, merge-tree propre vs 39 @536a7f2678, 0 AD-4) | — | commit du gel ; à trancher M4 : (1) P27 = doublon de P2 H2 (même branche, couloir VERLAUF) — qui le porte ? (2) P21 touche aussi lib/duplikationFrisch.js et modules/verlauf/aktionen.js (hors zone C-PLAN listée) + App.jsx 2 lignes remplacées (JETON) ; (3) liste exacte des items 41 de C-PLAN-a (proposé : P40, P41, P42, P43, P50, P51, P52 part 1) |
| M3.plan-b | C-PLAN-b einsatzsteuerung/bestaetigung | P3 P18, P22, P23, P25 | P3 (part C-PLAN-b) | PRÊT (plan lu ; 5 sources, têtes = plan ; 0 AD-4 dans les commits des items) | — | commit du gel ; jeton App.jsx (P18, P22) + backup.js (P18) ; numéros des 2 migrations P18 (432940/432950 → 4334xx ?) |
| M3.ma-a | C-MA-a Anträge/Abwesenheit MA | P3 P29 | P3 P55–P61 (part) | PRÊT (plan lu, 8 branches sources présentes au commit du plan ; AD-4 absent de tous les commits d'item) | — | commit du gel |
| M3.ma-b | C-MA-b coque/Heute/Profil | P3 P33 | P3 P62, P63, P64, P66 | PRÊT (plan lu ; 7 sources = plan, 0 AD-4) | — | commit du gel ; frontières : P33 verlauf/aktionen.js hors zone C-MA, P62 NotificationBell.jsx (C-KOMM), P64 fuhrpark+fahrgemeinschaft (Flotte) + jeton App.jsx, P33 jeton App.jsx (n°5) |
| M3.komm | C-KOMM | P3 P28, P30, P34 | P3 P49, P69–P72 ; jeton seul P3 P73 | PRÊT (plan lu, 9 sources vérifiées : têtes = plan, l4c-d1 @17d296bb40, P73 a/u-app1-1111@2d45e51239 commit 010502ae8d ; 0 AD-4) | — | commit définitif du gel ; jetons App.jsx pour P28 (4 l.) et P73 (1 l.) ; P34 = push-dispatch hors C-KOMM (Edge à redéployer) : confirmer M4 |
| M3.lnp3 | C-LN-a LN | — | P3 P52 (2), P74–P79 | PRÊT (plan lu, 10 sources vérifiées, 0 AD-4 ; candidat gel e80fdb44ef lu) | — | commit définitif du gel ; P74 : lnZeitraum.js (neuf), checkliste.js, lnwPlanEingaben.js pris en C-LN-a, 1 ligne PhaseCSchirme.jsx demandée à gf38 ; P79 déjà en prod (reste dit au RENDU) ; jetons App.jsx P75/P78 à demander en dernier |
| M3.ln-b | C-LN-b Dokumente/Audit/Datencenter | — | P3 P80–P83 | PRÊT (plan lu ; 4 sources vérifiées, têtes = plan : P80 fix/luecken-dokumente @92ba0aa9e5, P81 fix/luecken-datencenter @49eef180a9, P82 m2/audit-parcours-2-1111 @6f766ad568 (audit-parcours-1111 absente du dépôt, la -2 suffit), P83 a/rev-lib-1111 @1af4f418fd part F16 = commit b9adfed97a ; 0 AD-4 dans les commits d'item) | — | commit du gel ; P80 porte la migration 20261031110100 (NK-Ergänzung G20) → SQL à M4 (bloc 4334xx) ; hors zone C-LN à trancher : P82 touche src/modules/verlauf/aktionen.js + audit/QmUebersicht.jsx, AuditKennzahlen.jsx (C-QM ?) ; P80 test src/lib/__tests__/z7-… ; P82 et P83 touchent tous deux auditMappe.js → ordre P82 puis P83 dans ma branche |
| M3.gf38 | C-QM | P3 P19, P24 | P3 P65, P84–P86 ; jeton seul P3 P53 | PRÊT (plan lu, 7 sources vérifiées : têtes = plan, hors 39, 0 AD-4 ; P19 = 5 migrations → SQL à M4 ; GF-04 laissé à M5) | — | commit du gel |
| M3.css37b | C-CSS | P3 P26, P31, P35, P36 | P3 P87 | PRÊT (plan lu, 5 sources vérifiées : têtes = plan, 0 AD-4 ; P26/P31/P35/P36 propres contre prod ET 39 ; P87 CONFLIT prod et 39, comme prévu au 41) | — | commit du gel du 39 ; jeton styles.js pour P36 (1 ligne) ; P87 : jeton styles.js (2 lignes : import + gabarit) ET App.jsx (1 ligne kpi-row) ; sa ligne BaustellenPostfach (« Register ») est déjà en prod → non reprise ; hors zone C-CSS à trancher : P31 = outil dans src/modules/maTeamB1/werkzeug (zone C-MA), P35 = 1 ligne d'import dans src/modules/navigation/NavFaden.jsx |
