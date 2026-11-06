# AUDIT-lohn — LAUF 4, cible prod a1f95e4a4 (train 22)

État : EN COURS (volet Büro & absences rendu ; droits, calcul chantier, exports/clôture/retenues en cours).
Bancs : `bancs/` → à copier sous `src/modules/lohn/__tests__/audit/` puis `npx vitest run <fichier>`.

| id | gravité | fichier:ligne | scénario | banc |
|----|---------|---------------|----------|------|
| L-B1 | **Bloquant (paie)** | src/modules/lohn/nachweis.js:437-441 | Werkstudent, 80 h + 2 j Krank non payé, 15 €/h : les heures Krank entrent dans l'AZK-Ist → octobre 1040 € au lieu de 1280 €, novembre 1520 € au lieu de 1280 € (Krank non payé finalement payé à M+1, mois M amputé). Lohn-Monat et DATEV reprennent ce calcul. | bancs/audit-lohn-azk-krank-unbezahlt-im-ist.test.js — ROUGE 3/3 |
| L-B2 | **Bloquant (paie) — arbitrage Wilfrid** | src/modules/lohn/buero.js:1240 | Büro Teilzeit_80, 2 j Krank, grille krank=false → 160 € payés au lieu de 0. Forçage `krank: true` (consigne #25 6480248442, commit 717ac5de0) contre Wortlaut n°64/n°179/n°157②. | bancs/audit-lohn-buero-absenzen.test.js (1er test) — ROUGE |
| L-M1 | Majeur | buero.js (`kategorienAusDaten`, `bueroNichtAbrechnen`) | Büro Stundenlohn sorti le 15.12 : férié du 25.12 payé 160 € (ni Eintritt ni Austritt lus). | bancs/audit-lohn-buero-absenzen.test.js (2e) — ROUGE |
| L-M2 | Majeur | src/modules/lohn/bueroKalender.js:176 | Entrée le 15.10 : 80 h « nach Vertrag » proposées du 1er au 14.10 (validation humaine encore requise). | bancs/audit-lohn-buero-absenzen.test.js (3e) — ROUGE |
| L-m1 | Mineur | Urlaubsanspruch | 24/12 j sans prorata entrée/sortie en cours d'année. | recette dans volet |
| L-m2 | Mineur | buero.js:1240 | Fiche Büro sans `vertrag` → clé « vollzeit » absente de la grille → Urlaub payé quel que soit le réglage. | recette dans volet |
| L-m3 | Mineur | buero.js (Fixgehalt) | En Fixgehalt, grille et exception « unbezahlt » sans effet. | recette dans volet |
| T-1 | témoin vert | buero.js Fixgehalt Teilmonat | 17/31, 14/28, 15/31 corrects. | bancs/temoin-audit-lohn-buero-fixgehalt-teilmonat.test.js |

Détail : volet-buero-absences.md.
Non lus (volet Büro) : bueroPersonal, bueroPlausi, abwesenheitHinweise, sonderfall*, azkEinstellungen*, azkMonatsentscheidRegel (survolés) ; écrans et DATEV Büro non rejoués.
