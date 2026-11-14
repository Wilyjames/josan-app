# ETAT M3 — programme trains 40–43 (lu par CTRL)
Base : tête du 39 gelé (commit M4 attendu). Avant le gel : lecture du plan, aucun code.

| fenêtre | couloir | items T40 | items T41 | état | branche@commit | besoin |
|---|---|---|---|---|---|---|
| M3.rech | LZ Zeiterfassung | P1 P15 (=P3 P20) | P1 P17, P18, P19, P20 (P55, P56, P57, P59 : voir besoin) | PRÊT (plan lu ; 7 sources vérifiées : têtes = plan — ba-21-T05 @2fc7d0d5d7, ba-13-t05 @edf999fc08, zf-mineurs @ed58004a48, d6app @ede743d3c6, l4c-d1 @17d296bb40, l4c-d1-b @0f54381ac2, ba-04 @0e9e7fe4dd ; 0 AD-4) | — | commit du gel ; P1 P55–P59 sont au TRAIN-42 dans PLAN-1 et registre (pas au 41) : à confirmer M3/M4 ; P15 = P3 P20 même branche T05 (un seul RENDU ?) ; P18 migration 433120 à renuméroter par M4 |
| M3.app37 | LM Lohn moteur | P1 P08, P09, P10, P13, P14 (=P3 P32) | P1 P21, P22, P23, P25, P26 (P54, P60 : voir besoin) | PRÊT (plan lu, 10 sources vérifiées : têtes = plan, 0 AD-4) | — | commit du gel ; P1 P54/P60 sont au train 42 dans PLAN-1 (TRAIN-41 liste P3 P54/P60, autres items) : à confirmer par M3/M4 |
| M3.lohnein | LE-a verrou + Abschluss | P1 P11, P12, P16 | P1 P24, P27–P35 | LECTURE DU PLAN | — | commit du gel |
| M3.paiea39 | LE-b B5 + Einstellungen | — | P1 P36, P49 | LECTURE DU PLAN | — | commit du gel |
| M3.lu | LU Urlaub/Abwesenheit | — | P1 P38, P40, P43, P44, P46, P58, P61 | PRÊT (plan lu, sources vérifiées, aucun code) | — | commit du gel du 39 ; P58/P61 = train 42 au registre ; P44 doublon P3 P48 (C-PLAN) |
| M3.t40e5 | LD droits paie | P1 P04, P05, P06, P07 | P1 P47, P48 | LECTURE DU PLAN | — | commit du gel |
| M3.plan-a | C-PLAN-a planung/Plansperre/archive | P3 P21, P27 | P3 (part C-PLAN-a) | PRÊT (plan lu ; P21 m2/a2-plan-14-1113@117606bb42 et P27 a/perf-plan-2-verlauf-1111@78bc3693bc = plan, merge-tree propre vs 39 @536a7f2678, 0 AD-4) | — | commit du gel ; à trancher M4 : (1) P27 = doublon de P2 H2 (même branche, couloir VERLAUF) — qui le porte ? (2) P21 touche aussi lib/duplikationFrisch.js et modules/verlauf/aktionen.js (hors zone C-PLAN listée) + App.jsx 2 lignes remplacées (JETON) ; (3) liste exacte des items 41 de C-PLAN-a (proposé : P40, P41, P42, P43, P50, P51, P52 part 1) |
| M3.plan-b | C-PLAN-b einsatzsteuerung/bestaetigung | P3 P18, P22, P23, P25 | P3 (part C-PLAN-b) | LECTURE DU PLAN | — | commit du gel |
| M3.ma-a | C-MA-a Anträge/Abwesenheit MA | P3 P29 | P3 P55–P61 (part) | LECTURE DU PLAN | — | commit du gel |
| M3.ma-b | C-MA-b coque/Heute/Profil | P3 P33 | P3 P62, P63, P64, P66 | LECTURE DU PLAN | — | commit du gel |
| M3.komm | C-KOMM | P3 P28, P30, P34 | P3 P49, P69–P72 | LECTURE DU PLAN | — | commit du gel |
| M3.lnp3 | C-LN-a LN | — | P3 P52 (2), P74–P79 | PRÊT (plan lu, 10 sources vérifiées : têtes = plan, 0 AD-4) | — | commit du gel ; à trancher par M3/M4 : P74 touche src/lib/lnZeitraum.js (339 l.), checkliste.js, lnwPlanEingaben.js, PhaseCSchirme.jsx hors zone C-LN ; P79 déjà en prod (ln:ordre_* W1–W7, lnOrdre.js, ln-ordre.css) : quel « reste » ? ; P52 (2) : ablage.js partagé avec P15 (LZ) |
| M3.ln-b | C-LN-b Dokumente/Audit/Datencenter | — | P3 P80–P83 | LECTURE DU PLAN | — | commit du gel |
| M3.gf38 | C-QM | P3 P19, P24 | P3 P65, P84–P86 | PRÊT (plan lu, 7 sources vérifiées : têtes = plan, hors 39, 0 AD-4 ; P19 porte 5 migrations → SQL à M4) | — | commit du gel |
| M3.css37b | C-CSS | P3 P26, P31, P35, P36 | P3 P87 | PRÊT (plan lu, 5 sources vérifiées : têtes = plan, 0 AD-4 ; P26/P31/P35/P36 propres contre prod ET 39 ; P87 CONFLIT prod et 39, comme prévu au 41) | — | commit du gel du 39 ; jeton styles.js pour P36 (1 ligne) ; P87 : jeton styles.js (2 lignes : import + gabarit) ET App.jsx (1 ligne kpi-row) ; sa ligne BaustellenPostfach (« Register ») est déjà en prod → non reprise ; hors zone C-CSS à trancher : P31 = outil dans src/modules/maTeamB1/werkzeug (zone C-MA), P35 = 1 ligne d'import dans src/modules/navigation/NavFaden.jsx |
