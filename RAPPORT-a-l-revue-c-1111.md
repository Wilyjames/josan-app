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

## Lot 2 (fautes routées) — 11.11 après-midi
5. **R24-11** lohnsaetze.js:807 (garde de droit, pas un calcul de paie) : corrigé (a6be16e3f), banc
   `r24-11-lohnsaetze-nur-leser-normform.test.js` (+ témoin : un taux vraiment changé reste refusé) rouge→vert.
   **Au merge du train 31** : conflit — le train porte P079-02 (eac53f235) qui corrige la même faute ; sa version est
   gardée (mon banc est vert avec elle). Rien de moi ne reste dans lohnsaetze.js.
6. **R24-04** outboxIdb.js:191 (hors ligne) : la clé localStorage réécrite pendant l'attente de ② part en SAUVEGARDE
   (jamais d'effacement, F2) si la base porte toutes ses entrées ; sinon elle reste. Banc `r24-04-…` rouge→vert ;
   16 lecteurs « outbox » → 0.
7. **R24-07** msgsErneuern.js:21 : comparaison au dernier ENVOI dispo de l'homme (Mitteilungen de même ts dont les
   textes sont ceux du lot). Banc `r24-07-…` rouge→vert ; banc existant h-msgs-erinnerung-erneuern (7 cas, dont ④)
   inchangé et vert — la proposition d'origine cassait ④ (même ts dans le banc), d'où la condition « textes du lot ».
8. **PR-ma-l-05** rechte.js:60 : interrupteur **`rechte_ma_eigene`** (VITE_RECHTE_MA_EIGENE=an, AUS), fiche
   docs/schalter/rechte-ma-eigene.md. AN : la session « Mitarbeiter » lit `role_permissions` filtré sur son rôle, une
   requête. Aucun droit retiré ; derrière AUS parce que l'écran sait moins des AUTRES rôles (limites dans la fiche :
   droits hors catalogue, kvGanzLesbar d'un compte à plusieurs rôles). Écrans du MA relus : aucun n'appelle
   rollenMitRecht/rechteVorschau. Banc `pr-ma-l-05-…` (4 cas) rouge→vert ; 90 lecteurs de rechte → 0.
9. **P100-08** profil-laden.js:143 : `abmeldungAnzeige({…, anderswoGewollt})` + `abmeldungAnderswoGewollt(wert)` (pure).
   Part AuthGate.jsx (poser/lire l'horodatage) → FAUTE à A.chef-lib (bus …-r2pc).
10. **V-25** demo/palette.demodata.js:40 : client « Auftraggeber A » + fiche de démo (même gabarit LN). Banc `v25-…`
    rouge→vert ; 163 lecteurs « palette » → 0. Seed ma-design → M1.c-ma2 (pas à moi).
11. **F22b** : ohneSitzungWache.js:40 `globalThis.Buffer` ; w3-fichen-lesen-nur-mit-recht.test.js:66-67 déclarations
    mortes remplacées par un commentaire (aucune ligne ne bouge). Banc ESLint `f22b-eslint-teil-c.test.js` rouge→vert.

Bancs lot 2 (avant train 31) : 767 fichiers, 9002 tests, **0** ; build **0** ; eslint fichiers touchés **0**.

## Lot 3 (revue en profondeur : bancs rouges de M1.r24 tombant dans la part C, non routés — annoncé au chef, bus …-irf3)
Rejeu des 26 bancs de origin/m1/r24-1111 sur ma tête : 4 rouges dans ma part, pris ici ; les autres sont hors part.
12. **planStand.js:48** : une ligne de personnel vide (« + Person ») ne date plus les sept Schichten. Banc `r24-planstand-…` rouge→vert ; 24 lecteurs → 0.
13. **planMerge.js:414** : `perDay` fusionné par POSITION (comme `days`), plus par contenu. Banc `r24-planmerge-…` (2) rouge→vert ; 20 lecteurs → 0.
14. **lohn.js:441 vmaRegelAm** (PAIE) : ① une version « Satz ab Datum » ne fait plus tomber le régime sur « hinweis » ;
    ② un Modus daté plus tard ne gouverne qu'à partir de sa date. Derrière **`lohn_revue_lib`** (même interrupteur que G1/G5/G6 ;
    fiche complétée). Attente des bancs de M1 : ils jugent la position AN (beforeAll `lohnRevueLibSetzen(true)`) — c'est la
    seule adaptation, la position AUS est gardée par `r24-vma-aus.test.js` (comportement d'aujourd'hui) ; preuve d'empreinte AUS verte.
    306 lecteurs de lohn/VMA → 3 rouges, tous `audit-schirm-rendu.test.js` (de base, voir ci-dessous).

## Rouges de base (pas de ma part)
`src/__tests__/audit-schirm-rendu.test.js` : 3 rouges (mock @tanstack/react-query sans `keepPreviousData` — papierkorb,
verwaltung) — **identiques sur la tête nue du train 31** (worktree : 3 failed / 308).

## HOTFIX-FLOTTE (branche à part a/hotfix-flotte-rechte-1111 @ca89046c48 — FIGÉE, candidat M2.express-flotte)
plan_mit_auto pour les rôles du plan ; migration 20261111400500 ; preuve PGlite. Détail : RENDU bus …-by8m.

## Lot 4 (revue en profondeur, suite) — après train 31d (merge eadf26b39)
15. **lnwMaterial.js:708 `mengeUnterschreitung`** : l'écart « fehlt » s'arrondissait au centième alors que les quantités
    sont au millième (5,625 − 5,5 → 0,13). Corrigé au millième. Banc `rv-lnwmaterial-fehlt-tausendstel.test.js` rouge→vert ;
    17 lecteurs → 0.
- Relu sans faute trouvée : arrondis et dates de nachweis.js, lnw.js, lnwStand.js, lnwVordruck.js, lnOptimierung.js
  (jours fériés en UTC, `tagePlus` correct en Europe/Berlin, `nachweis.js:942` en UTC) ; recht-gedaechtnis.js (mémoire
  liée au compte). `audit-schirm-rendu` : vert depuis le train 31d.

## Lot 5 (revue : ma*, menue, planungs*, planNachricht) — après train 31f (merge 427f3b44b)
- Relu : maStartPlan.js (adresse de départ, fokusKarte, Wache), maStartLesung.js (lesefehler ≠ keine_akte), maKennungen.js
  (exports), menue.js (exports, Zähler), planNachricht.js (planEmpfaenger, planNachrichtenAlle, tagDatum),
  planungsVorschlaege.js (ablehnung*, vorschlagUebernommen : pur, trace au clic). **Aucune faute trouvée.**
- Non relus ligne à ligne (lecture par exports et points d'écriture seulement) : planungsAssistent.js (743 l.),
  planungsErklaerung.js, planungsstil.js, menue.js au-delà des exports.
- Bancs : l-revue-c-1111 (17 fichiers, 63 tests) → 0 après 31f.

## POINT D'ARRÊT
**FINI** — poste clos par A.chef-lib (11.11 ~14:16Z) : lots 1–5 rendus et relayés ; hotfix flotte livré (branche figée).
Pas de passage ligne à ligne sur l'assistant de planification (décision du chef). Interrupteurs livrés AUS :
lohn_revue_lib, rechte_ma_eigene (fiches dans docs/schalter/). Migration : 20261111400500 (sur a/hotfix-flotte-rechte-1111).
