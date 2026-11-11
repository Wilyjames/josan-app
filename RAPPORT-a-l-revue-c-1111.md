# RAPPORT a/l-revue-c-1111 — poste A.l-revue-c (part C de la revue lib)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; non encore dans coord/train-ecrans-5 au départ).

## Fait
1. **Rejeu de a/rev-lib-1111 sur la part C** (commit 64805c5d0) — fichiers de la part C seulement, pris par `git diff base rev-lib -- <fichier> | git apply` (texte identique à rev-lib, sauf lohn.js G1/G6, voir ci-dessous) :
   - K4 ladeplan.js `inBloecken(arr,0)` ne boucle plus sans fin (0e5d89256)
   - K5 lnAbgleich.js `lnTag` lit un instant ISO au jour de la maison (0e5d89256)
   - N1 lnwMaterial.js + nachweis.js `zahlVon("0.125")` = 0,125 ; N2 `gemeldetTabelle` somme au millième (b4c3f5dc0)
   - T6 maSuche.js « 0171 » trouve « 49171… » (6d12f7208) ; H1/F46 ı ł ø đ æ œ pliés (ec3cc886f)
   - L1 rechte.js `rechteSetzen` : relecture en échec ≠ écriture en échec ; L2 rechteModule.js `vorschauBerechnen` sans paire « weg »/« dazu » (73ef1685f)
   - **Paie (lohn.js)** : G5/P031-F2 derrière `lohn_minute_streng` (AUS, comme 0506a4de3). **G1 et G6 (bced4c0ab) NE montent PAS tels quels** : ils changent un montant → G1 derrière `lohn_abwesenheit_rund2`, G6 derrière `lohn_zuschlag_negativ_streng`, AUS par défaut. Fiches : docs/schalter/lohn-minute-streng.md, lohn-abwesenheit-rund2.md, lohn-zuschlag-negativ-streng.md. AUS = calcul d'hier, prouvé par banc.
2. **P027-2** audit/nichtkonformitaeten.js:736 : cherry-pick -x de 29f49f8d48 (commit suivant), message sans Co-Authored-By.

## Écarté / non fait
- audit/quellen.js, planMerge.js : la différence avec rev-lib vient de la candidate (plus récente) ; rien à reprendre (P091-1 est dans a/fix-lib-1111).
- Consigne du chef reçue APRÈS le commit 1 (redémarrage) : « un seul interrupteur du même nom avec A.l-f12 (format.js) et A.l-revue-d (tarifZahl.js) » pour G1–G7 — **PAS encore accordé sur le bus**. Aujourd'hui : G1 = `lohn_abwesenheit_rund2` (lohn.js seul). À faire par la relève : s'accorder, renommer si besoin.
- Consigne « cherry-pick, jamais à la main » : le commit 1 est un merge partiel par diff de fichiers (texte de rev-lib) avec bancs NEUFS limités à la part C (les bancs d'origine importent des fichiers d'autres parts) ; seul G1/G6 de lohn.js diffère de rev-lib (interrupteurs).
- **Le commit 64805c5d0, déjà poussé, porte une ligne Co-Authored-By avec un nom de modèle et un lien de session** (réglage par défaut de l'outil, consigne reçue après). Non réécrit (aucun force-push). Les commits suivants n'en portent pas.

## Bancs (codes nus)
- `npx vitest run src/__tests__/l-revue-c-1111` → 3 fichiers, 31 tests, **0**. Rouge avant sur la base (worktree @2a8b95bc09) : 16 rouges (K4 mis de côté : boucle sans fin).
- `src/lib/audit/__tests__/corr-1111-p027-2-…` : rouge sur la base (1 failed), vert ici.
- Lecteurs de ladeplan/lnAbgleich/lnwMaterial/maSuche/rechteModule (64 fichiers, 816 tests) → **0**.
- Lecteurs de lohn/nachweis/rechte (400 fichiers, 5684 tests) → **1** : seul rouge `src/__tests__/v10.be-recettes-310.test.js` (point 5, écran MonatsAbschluss) — **rouge identique sur la base**, hors de ma part, non touché.
- `npx vitest run src/lib/audit src/lib/tutorial src/lib/demo` → 33 fichiers, 349 tests, **0** (après P027-2).
- `npm run build` : **NON JOUÉ**. rechte/rollen-inventar-wache.test.js : non rejoué seul. eslint : non joué.

## Migrations
Aucune.

## Train
493 devant / 0 derrière origin/coord/train-ecrans-5 @ac82d59cc9 (la branche part de la candidate du train 30) ; `git merge-tree --write-tree` propre.

## Boîte du bus
Traités : P031-F2 (M2.v07 …-110v), P027-2 (…-4hkk, …-c5ry, …-l5yj). Aucune faute reçue non traitée.

## Relève (11.11, après-midi)
3. **Train 30 (+30b) fusionné** (merge 384b9dd14, jamais rebase) ; bancs rejoués : verts.
4. **Interrupteur unique `lohn_revue_lib`** (décision A.chef-lib) — commit 3937e005d. Remplace les trois noms provisoires
   (`lohn_minute_streng`, `lohn_abwesenheit_rund2`, `lohn_zuschlag_negativ_streng`, jamais déployés ; leurs fiches retirées).
   Variable `VITE_LOHN_REVUE_LIB=an` ; AUS par défaut. Fiche : docs/schalter/lohn-revue-lib.md.
   Les TROIS règles sont des calculs de paie : G5 (minute > 59 → 0 h payée), G1 (arrondi d'une absence payée, + 0,01 €),
   G6 (Zuschlag à % négatif → la retenue disparaît). Aucune n'est de l'affichage.
   Preuve AUS = paie du train 30 : banc `lohn-revue-lib-aus-gleich.test.js` — empreinte sha256 de 10 960 mesures
   (netMinutes, istTagVersatz, zuschlagZahlt, zuschlaegeFuer, kategorienLohn) calculée sur le lohn.js de fddbebab1 :
   écart train↔AUS 0, train↔AN 4 378.
   Attentes de bancs changées : `lohn-schalter-*.test.js` (mes bancs) — seulement le nom du réglage (setter/getter), pas une valeur.

## Bancs après relève
- `npm run build` → **0**.
- Lecteurs de lohn/nachweis/rechte/rechteModule/ladeplan/lnAbgleich/lnwMaterial/maSuche (406 fichiers) + src/lib/audit,
  tutorial, demo + l-revue-c-1111 → 438 fichiers, 5932 tests, **0**.
- `v10.be-recettes-310` + src/lib/rechte → **0** (levé par le train 30).
- eslint sur lohn.js et mes bancs → **0**.

## POINT D'ARRÊT
Lot 1 rendu (RENDU à A.chef-lib). Suite : R24-11 lohnsaetze.js:807, R24-04 outboxIdb.js:191, R24-07 msgsErneuern.js:21,
puis PR-ma-l-05, P100-08, V-25, F22b, revue en profondeur.
