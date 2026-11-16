# stat-kosten (B.stat) — LAUF 4

Base : a1f95e4a4 (prod train 22). Branche : coord/stat-kosten. Points : ST-01..05 (C.aud-stat), R2 (C.aud-remontee).

| Point | Fichier | Banc | Mutants |
|---|---|---|---|
| ST-05 | statistik/firmenkosten.js (début du fixe = eintritt) | audit-st-05 | 3/3 tués |
| ST-02 | statistik/logic.js basisWert erloes ≥ 0 | audit-st-02 + st02b | 3/3 |
| ST-04 | statistik/logic.js branche Leistungszeitraum → clé wirkungFuer | audit-st-04 | 3/3 |
| ST-03 | statistik/logic.js anteilsFenster : mois ∩ von/bis | audit-st-03 | 3/3 |
| ST-01 | statistik/sammler.js parts égales entre ziele (Anfrage, Belegdifferenz, Rückzahlung, Postfach) | audit-st-01 | 3/3 |
| ST-06 | statistik/logic.js positionenDerPeriode : Satz sans rythme du MOIS de sa date à celui de guelltigBis/bis, base bornée (satzBasisImFenster), Inventar = moteur (basis.jeSatz) | audit-st-06 + st06b | 4/5 (+1 équivalent) |
| ST-07 | lib/geld.js : schonAbgezogen baisse offen ; avoir entier baisse le facturé | audit-st-07 | 3/3 |
| K11 | = ST-01 | src/__tests__/k11-tankbeleg-mehrfach-ziel | (ST-01) |
| R3 | statistik/logic.js echteKraftstoffMonate : le réel tait l'estimation dans SON mois | lib/__tests__/r3-… + r3b | 4/4 |
| R2 | lib/geld.js (befund.istFuer + lohnZaehlt), statistik/lohnPforte.js, StatistikBereich, firmenkosten, useFirmenErgebnisse, GfCockpit, dokumentation LESER.statistik (lohnQuellenLesen, banc r2c, 4/4 mutants) ; App.jsx : patch stat-kosten-app-r2.patch (jeton demandé à A) | lib/__tests__/r2b-buildgeld-folgt-zeitbefund | 4/4 |

## État
- 2026-11-06 : livré, bancs verts, 19/19 mutants tués. En attente relecture C.aud-stat / C.aud-remontee.
- 2026-11-06 (2) : + ST-06, ST-07, K11, R3, R2 GfCockpit. App.jsx en attente de jeton (patch prêt).
- 2026-11-06 (3) : R2 dokumentation/repository.js:780 ; patch App.jsx (7 lignes + 1 littéral de banc statistik) prêt, appliqué et testé à blanc (lint 0, bancs App-texte 107/107).
- 2026-11-06 (4) : L-M13/14/15 firmenkosten.js — coût Büro = paie Büro (bueroAbwesenheitDazu + bueroKategorienJeMa, Büro-Personal hors seau kategorien). Bancs audit-lohn-reste2-statistik 5/5, lm13b 2/2, mutants 4/4.
- 2026-11-06 (5) : jeton App.jsx (A) : 6104 6223 6239 17008 17185 posées ; 505 + 17014 (ligne partagée K08) dans stat-kosten-app-r2.patch, refait sur coord/kosten-k02 — à appliquer APRÈS la fusion de kosten-k02.
- 2026-11-06 (6) : L-M7 / L-M12 transférés par B.paie (une seule correction, la mienne) : bancs audit-lohn-statistik-unbestaetigt + audit-lohn-reste-statistik-ohne-abrechnung portés (lohn/__tests__/audit/, _audit-welt.js identique à paie-reelle/lohn-buero) 12/12.
- 2026-11-06 (7) : refus C.aud-lohn (f71a6e5f5, App.jsx:17014 sans porte) corrigé : fusion de coord/kosten-k02 (K08, f0e46f4ed) puis 17014 + import 505 posés sur la ligne de K08, rien retiré. Banc rejeu audit-lohn-rejeu-buildgeld-appelants : rouge sans 17014, vert avec. k08b rouge = banc 1/2 de kosten-k02 (rouge aussi sans mon changement).
- 2026-11-06 (8) : base train 23 dcccbfb32 (fusion, sans conflit) + refusion kosten-k02 d2f5aba96. 2071/2071 verts (statistik, lohn/audit, audit-kosten, koordination, dokumentation, r2b/r2c/r3/k11). merge-tree 0 : kosten-k02, lohn-buero, fuhrpark-f1, unterkunft-f2 ; paie-reelle 1 = conflit prod t23 × paie-reelle (App.jsx:531), pas de moi.
- 2026-11-06 (9) : FINI. Tête a160100a3 (dcccbfb32 + kosten-k02 be5af704e). patch-id sur dcccbfb32 e8e12cb94ae7fe9c36063f8f575ed11550baeb24. Bancs 2071/2071, eslint App.jsx 0.
- 2026-11-07 (t24) : rouge k3-t4-datencenter-mineurs sur k3/deploy-t24d caa4fb306. Cause : lot rouges-toleres 0f7f3e2bc (ZielWahl <select> → JosanWahl, Wortlaut 459), pas le trio. Le banc suit : JosanWahl doublé dans ce fichier (rend ses <option>), assertion inchangée. Vert sur ma branche et sur caa4fb306 ; mutant (libellé retiré de l'option) tué.
- 2026-11-07 (t24 vt10f) : colonne Kfz = aussi « frei · Kfz-Reparatur » (F1-4 ne dit pas que Kfz tombe à 0) ; dérivation de l'oracle réparée (1er import _ln-abgleich-aus.js comme le banc maître ; source Fuhrpark lue par erstelltRolle) ; orakel.json DÉRIVÉ sur dc7b28fa8 + stat-kosten (seules les catégories bougent : frei 1300 / steuern 300). Train : vt10f + statistik + fuhrpark + audit-kosten + lohn/audit + datencenter + koordination 3399/3399. Mutants kfz et import tués.
- 2026-11-07 (t24 vt2609) : rouge vt2609-welt (B06 Kfz 373.97 → 2573.97, jalon 05.12) sur k3/deploy-t24d 7f36fbb0e = suite voulue de F1-4. Modèle de colonne Kfz de la dérivation complété (art « reparatur ») ; orakel.json DÉRIVÉ sur 7f36fbb0e : B06 +2200 (Panne Getriebe), B07 +250 (Bremsen, 07.12), summe kfz +2450 / sonstigeRest −2450, totaux inchangés. vt2609 + vt10f + statistik + fuhrpark + audit-kosten + lohn/audit + koordination 3133/3133. Mutants (règle moteur, modèle dérivation) tués.
