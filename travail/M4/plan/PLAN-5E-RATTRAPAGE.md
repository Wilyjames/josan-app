# PLAN 5E — RATTRAPAGE (liste reste106-01, 35 branches)

Références : PROD = origin/coord/train-ecrans-5 ; train 39 = origin/a/train39b-1113.
Méthode : `git cherry` contre le 39 (et contre la prod quand utile), puis contrôle du contenu par `git grep` / `git diff` dans la prod et le 39. Lecture seule.
« cherry P : n − » = n commits de la branche ont le même patch dans la prod.

## Tableau

| # | branche | verdict | preuve courte |
|---|---|---|---|
| 1 | coord/hotfix-plansenden-copie-r2 @7d75bc8018 | DÉJÀ EN PROD (version plus récente) | migration 20261107138000 identique en prod ; prod `src/lib/planKopie.js` porte en plus `inhaltStabil` (F-PLAN-09, 11.11) ; `planSenden.js:211` statusAusTor, `:230` zelleBestaetigbar ; cherry 39 : lint/banc « − » |
| 2 | coord/l4-k4-t24 @0251357341 | SANS CODE D'APP | 1 commit : scripts/v10/lauf4/kontrollen.mjs + drehbuch json |
| 3 | coord/l4-m4-tri-pose-t24 @71638044e1 | SANS CODE D'APP | outils M4 (docs/AUTOPILOT/.../outils/M4/*.mjs), rapports, 3 bancs src/__tests__/lauf4 |
| 4 | coord/ln-l123 @2de44f5526 | DÉJÀ EN PROD | cherry 39 : 4 « − » ; cherry P : 0 « + » ; migrations 20261107192500 / 192600 présentes en prod |
| 5 | coord/ln-ml1 @ae0b02b8f9 | DÉJÀ AU 39 (= PLAN-3 P03, « ln-ml1 option (i) ») | 39 `src/modules/ln/logic.js:178` « m-L1, OPTION (i) — DEUX LISTES » + banc ml1-zwei-listen ; commentaire seul, aucun comportement |
| 6 | coord/ma-chat-termin @9b436c0c21 | DÉJÀ EN PROD | cherry 39 : 3 « − » ; cherry P : 1 « + » = manifest-abweichungen.json seul ; migrations 20261108220300, 220400, 250300 présentes en prod |
| 7 | coord/mae-posenote @b125795571 | ANCIENNE VERSION de PLAN-3 P18 (D5 ma-erreichbarkeit) | PLAN-3 l.43 : P18 (m1/ba-22-d5-39-1113 + m1/ba-18-d5-mig-39-1113) « remplace … coord/mae-pose* » ; migrations 120600 et 150200 déjà en prod ; 150500 → reprise par P18 en 432940 |
| 8 | coord/notation-brett-t23 @bbe563c72a | DÉJÀ EN PROD | cherry P : seul « + » = ligne d'état TABLEAU ; migrations 20261107132500 / 132600 en prod |
| 9 | coord/notif-a3-t23 @f89b5fd0a9 | DÉJÀ EN PROD | cherry 39 : 2 « − » ; cherry P : 0 « + » |
| 10 | coord/notif-a3-t24 @71318503cd | DÉJÀ EN PROD | les 2 commits A3 sont « − » (39 et prod) ; les 7 « + » = kit de pose droits-fuites et artefacts (src/diagnose/gate-sweep.json) |
| 11 | coord/paie-reelle @473e11bdc6 | DÉJÀ EN PROD | prod `src/legacy/App.jsx:16526` `datevGrundlageCsv(einheit.res,sd,{vermerk:vm})` (L-B3) ; `lohnMonatQuelle.js:175` useLohnZaehlt (L-M7) ; cherry 39 : 15 « − » |
| 12 | coord/preuves-paie-reelle-a @e8230dbc22 | DÉJÀ EN PROD | = n°11 + 2 commits de preuve (docs) |
| 13 | coord/preuves-ps03-a @b82308d01a | DÉJÀ EN PROD | cherry P : 2 « + » = preuves seules ; migrations 20261107180000 / 180100 en prod |
| 14 | coord/preuves-unterkunft-f2-a @c299bd1fad | DÉJÀ EN PROD | cherry P : 2 « + » = preuves seules ; K14, K17, F2-3, fiche FAKTEN = « − » (voir n°19) |
| 15 | coord/ps01-conf2-t23 @df9d19278f | DÉJÀ EN PROD | cherry 39 : 10 « − » ; cherry P : 0 « + » |
| 16 | coord/refonte-fix-c @f7ef06f3f4 | DÉJÀ EN PROD | prod `src/styles/refonte/qm.js:49-50` `--rf-qm-feld:color-mix(...)` identique ; `material.js` porte `--rfm-feld` (3 fois) ; les 2 autres commits = chaîne LAUF 4 |
| 17 | coord/rouges-t4 @5d47ccc226 | SANS CODE D'APP | 1 banc (ma-chat-termin-ui.test.jsx) + docs LAUF-4 |
| 18 | coord/train-notfall @dbba9b0055 | DÉJÀ EN PROD | cherry P : 13 « − » ; le « + » = artefacts docs + gate-sweep.json |
| 19 | coord/unterkunft-f2-fiche @bbd9e5697a | DÉJÀ EN PROD | cherry P : 8 « − » sur 8 |
| 20 | coord/zf01 @a53fed10e2 | DÉJÀ EN PROD | cherry P : 3 « − » sur 3 |
| 21 | coord/zf01-suite @de80c9e587 | DÉJÀ EN PROD | cherry P : 8 « − » sur 8 |
| 22 | fix/abwesenheit-wirkung @58030daed5 | DÉPASSÉE | prod `src/modules/abwesenheit/wirkung.js:1-21` (R3.2 « une absence, une suite, quelle que soit la porte ») et `:231` abwesenheitUebergang : même but, plus complet (rend aussi les jours à la reprise) ; App.jsx l'appelle (8 renvois) |
| 23 | fix/cockpit-k10-korrektur-grund-lnf @69895d6570 | DÉJÀ EN PROD (autre forme) | prod `src/modules/ln/korrekturGrund.js:11` korrekturGrundText ; `LnPruefDialog.jsx:18,73` KorrekturGrundFeld (liste des motifs) |
| 24 | fix/d15-testkonten-bezug-null @07c3c9c2ff | **À AJOUTER → E1** | prod et 39 `src/lib/d1Bereinigung.js:243` gardent `kontoBezug = new Set()` ; fusion propre sur le 39 (merge-tree sans conflit) |
| 25 | fix/k4-alt-s03 @96b3e2be73 | SANS CODE D'APP | ajoute une ligne de COMMENTAIRE (rollback) dans une migration déjà posée (20261030400100) |
| 26 | fix/koll-rest @ccf32e92bd | DÉPASSÉE | TOUT-NON-FAIT l.2625 : 20261031099650 « DÉJÀ (remplacées), les poser écraserait des corps plus récents » ; conf2/ln/unterkunft* passent en lignes par l'Umzug (prod `src/lib/umzug/d6Ziele.js:18`, `d7Zeilen.js:28`, `u8Domaenen.js:68-86`) ; fuelreq gardé par la version (`storage.js:425` VERSIONS_GEPRUEFT). Doute faible : material/fuelreq n'ont pas d'écriture « par entrée » en prod |
| 27 | fix/r31-kosten-inventar-backticks @6b0a972978 | DÉJÀ EN PROD | prod `src/styles.js:3086` (.ki-kopf) : commentaire sans backtick |
| 28 | fix/r32-basis-gruen @aa3e7651e6 | DÉJÀ EN PROD (autre migration) | prod `20261028020700_r32_feldprojektion_eigen.sql:222` : `app_state_feld_oeffnet(p_key)` dans app_state_eigen_schreiben ; gardé par la dernière définition 20261029180600 |
| 29 | fix/r32-rls-felder @bdfd1ef556 | DÉJÀ EN PROD (version plus récente) | cherry 39 : 7 « − » ; prod `20261028020000_r32_feldprojektion_qualis.sql` plus riche (nicht_leer/nur_leer, richtung auf) ; le dernier « + » = registre LAUF-4 (docs) |
| 30 | fix/r355-k3-ext32 @003ee6bb48 | DÉJÀ AU 39 | 3 commits de fusion seulement ; `git cherry` vide (tous les commits simples ont leur patch au 39) |
| 31 | fix/r355-k3-s03 @9f1ec3470c | DÉPASSÉE | prod `20261030400100_ext33_s03_schreib_quittung.sql:123-124` classe déjà schreib_quittungen (« system ») ; migration posée : on ne la repose pas |
| 32 | fix/r3636-g @f1ee7827b6 | DÉJÀ EN PROD | prod `src/lib/storage.js:2843` zeilenTuerFuer = ligne du correctif r363.6 (zeileEigen après la porte ouverte) |
| 33 | fix/r3636-lohnkosten @77bbe3f0c2 | DÉJÀ EN PROD | même commit que n°32 (storage.js:2843) |
| 34 | fix/rouges-base-fb11ad9 @aba4af3260 | DÉJÀ EN PROD | cherry P : 3 « − » sur 3 |
| 35 | fix/stundenkonto-vertrag @c44003a2de | DÉJÀ EN PROD | migration identique en prod sous 20261028040000_stundenkonto_vertragsstunden_recht.sql (diff vide) ; `vertragsWochen.js` plus récent en prod (Z5 du 11.11) ; App.jsx:14099 « Vertragliche Wochenstunden » |

## À AJOUTER (détail)

| n° | ce que ça fait | source | train | conflit | taille | migration |
|---|---|---|---|---|---|---|
| E1 | Outil de nettoyage D1/D15 : un compte dont on n'a pas vérifié l'usage n'est plus proposé comme « compte de test à supprimer » (par défaut `kontoBezug = null` = non vérifié, on garde tout ; Auflage R8) | fix/d15-testkonten-bezug-null @07c3c9c2ff | 39 (src/lib seul, pas de jeton, pas de migration, fusion propre sur le 39) | aucun | P | non |

Note E1 : `bezifferteListe` n'est appelée que par l'outil `scripts/v10/daten/d1-bereinigung.mjs` (pas par un écran). Le correctif protège le geste C4 de PLAN-2 (archivage des comptes de test) : à poser AVANT ce geste. Doute : c'est un outil, pas une fonction visible ; classé À AJOUTER parce que le code est dans src/lib et absent partout.

## Signalements pour les autres plans

- PLAN-4 UK-12 (K17 Storniert, F2-3, K14, train 41) : ces commits sont DÉJÀ EN PROD (cherry P de coord/unterkunft-f2-fiche : 8 « − » sur 8). UK-12 peut passer en « DÉJÀ » après un contrôle visuel.

## Compte par verdict

- DÉJÀ EN PROD : 24 (n° 1, 4, 6, 8–16, 18–21, 23, 27–29, 32–35)
- DÉJÀ AU 39 : 2 (n° 5 — aussi PLAN-3 P03 —, n° 30)
- ANCIENNE VERSION d'un item planifié : 1 (n° 7 → PLAN-3 P18)
- SANS CODE D'APP : 4 (n° 2, 3, 17, 25)
- DÉPASSÉE : 3 (n° 22, 26, 31)
- À AJOUTER : 1 (n° 24 → E1)

Total : 35 branches.
