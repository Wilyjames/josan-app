# I173 · C2-AUDIT-PARCOURS-PAIE — aucun banc c2 ne lit la paie

Compte 2, 19.12.2026. Tête auditée : `origin/reprise/pose-1218-n-essai` @ `f6a860c6f8`. Branche : `reprise/c2-seul-audit-parcours-paie-1219`.
Aucun fichier de paie n'a été ouvert : chaque tentative a été arrêtée AVANT la lecture par le surveillant.

## Méthode

1. **Inventaire.** `git log --author=COMPTE2 --name-only` → 926 fichiers ; 317 bancs et scripts présents ; 184 qui lisent ;
   **97 qui parcourent** (readdir, ls-files/ls-tree, git grep, glob). Aucun nom de paie n'a été ouvert (filtre `PAIE_NAME || /(^|\/)lohn/i` sur la liste).
2. **Lecture statique.** Chaque parcours : quelle lecture suit, quel filtre, appliqué AVANT ou après, `/i` ou non, liste complète ou non.
3. **Balayage dynamique.** Les 81 bancs vitest de la liste (+ zeit, neuberechnen), chacun seul, `--maxWorkers=1`, sous un surveillant d'audit
   (`spion-audit.mjs`, scratchpad, non commité) bâti sur `paie-garde.mjs` de `origin/reprise/c-paie-scripts-1219` :
   - lecture DIRECTE d'un chemin de paie (pile contenant le banc) → **lève avant lecture**, nom noté ;
   - lecture transitive par l'app (import) → tolérée (voie a, C1 08:00Z), comptée ;
   - processus fils : `gardeKind` de paie-garde, plus **tout `git grep` / `grep` / `rg` lancé par le banc sans exclusion de paie `icase` → lève avant lancement**.
   - Contre-épreuves (banc jetable, supprimé) : lecture de `/nonexistent/LohnFaktisch.js` → `PaieGelesen` ; `git grep -- src` nu → `PaieGelesen` ; avec `:(exclude,icase…)` → passe.
4. **Preuve des bancs touchés :** chacun seul, sous `paie-garde.wache.mjs` (commande du lot), UTC puis Europe/Berlin. Si wache ne peut pas
   charger le banc (l'app importe la paie : `styles/refonte/lohn.js`, `lib/lohnKontoProfile.js`…), le banc est rejoué sous le surveillant d'audit
   (voie a) et marqué **« wache : NON PROUVÉ (transitif) »**.

## Ce que le balayage a trouvé sur la tête (tentatives arrêtées, rien lu)

- **34 bancs** ouvraient eux-mêmes un fichier de paie, presque tous `src/components/LohnAusgleichHinweis.jsx` (le « L » majuscule) ;
  les autres `src/__tests__/audit-ba17-1112/lohn-01-…rouge.test.js`, `src/__tests__/lohnkosten-ohnegeste-netzfehler.test.js`,
  et, dans `c2-garde-hotes`, les morceaux de dist `assets/LohnBereich-<hash>.js`.
- **2 bancs** lançaient un `git grep -- src` sans exclusion (post-pose, pilot-1218 : exclusions sans `icase`).
- **Scripts** (statique) : `c2-registre` faisait `git grep -- src` nu ; `c2-besoins` faisait `git cat-file` sur les fichiers visés par un patch,
  sans filtre ; `paie-bancs-scan` ne filtrait que `/lohn/i` (woche.js, AbwesenheitenView.jsx, vertretungQuelle.js lus) ; `c2-403/scan`,
  `c2-sicht-ma/pruefen`, `c2-mutation/muter` sans `/i` ou sans maLohnSicht.js. `signale-1218/sichtbarkeit.mjs` (REPRISE) ouvre
  `maLohnSicht.js` (pris par wache).

## Règle appliquée (jamais plus faible)

- **Parcours fs :** chaque `readdirSync(...)` est suivi de `.filter((x) => !PAIE_N(x))` — `PAIE_N = /lohn|(^|[/\\])(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js)$/i` —
  testé sur le NOM à chaque niveau, donc avant `statSync` et avant `readFileSync` ; couvre lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**,
  maLohnSicht.js, lohnPruefung.js, styles/refonte/lohn.js, docs/schalter/lohn-*.
- **git grep :** `OHNE_PAIE` = `:(exclude,icase,glob)**/lohn*`, `**/lohn*/**`, `:(exclude,icase)*lohn*`, et les 5 noms en `icase`. Vérifié sur les NOMS :
  `git ls-files --cached --others -- src scripts docs <OHNE_PAIE>` → 35 669 noms, **0 de paie** (`istPaie` de `scripts/lib/paie-pfad.mjs`).
  Passé en **tableau à `execFileSync`** (le surveillant ne lit pas une chaîne shell entre guillemets : `execSync("git grep … '…'")` était refusé).
- **Scripts :** `istPaie` de `scripts/lib/paie-pfad.mjs` (déjà sur la tête, `/i`, liste complète) ajouté à la règle existante, + `/(^|\/)lohn/i`.
- Diff à trois points contre la tête : 9 lignes de garde retirées, **toutes remplacées par une version plus stricte** (condition d'origine conservée, cas ajoutés). 0 garde perdue.

## Tableau · les 97 fichiers c2 à parcours (+ 5 non c2 signalés)

« balayage tête » = surveillant d'audit sur la tête AVANT correction : lectures de paie directes (arrêtées) / transitives (app). « — » = script non lancé (statique).

| fichier | lecture | filtre de paie (avant) | verdict | balayage tête : direct / transitif |
|---|---|---|---|---|
| `scripts/c2-403/scan.mjs` | readdirSync + readFileSync ; git ls-tree | istLohnPfad : maLohnSicht.js absent, src/modules/lohn sensible à la casse | CORRIGÉ I173 (+ istPaie de scripts/lib/paie-pfad.mjs, /lohn/i) | — / — |
| `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` | git grep -- src | git grep SANS exclusion (pris par le surveillant) | CORRIGÉ I173 (OHNE_PAIE icase) | 0 / 1 |
| `scripts/c2-besoins/index.mjs` | git show / cat-file (fichiers visés par un patch) | PAIE sans /i sur 4 noms, sans maLohnSicht ; cat-file SANS filtre | CORRIGÉ I173 (filtre avant cat-file, liste /i complète) | — / — |
| `scripts/c2-fichen/pruefen.mjs` | readdirSync docs/schalter + readFileSync | aucun filtre lohn-* (latent : aucune fiche lohn-*-121x aujourd'hui) | CORRIGÉ I173 (/^lohn/i + istPaie avant lecture) | — / — |
| `scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs` | readdirSync + readFileSync (moteur enveloppé) | istPaie (paie-pfad.mjs, /i, liste complète) avant readdir | OK | — / — |
| `scripts/c2-gate-sweep/inventar-outils.mjs` | readFileSync d'une liste d'outils | istPaie avant lecture | OK | — / — |
| `scripts/c2-gate-sweep/lauf4-paie-gesperrt.mjs` | readdirSync drehbuch (*.kontrolle.json) + JSON | fichiers JSON hors paie ; istPaie sur les chemins cités | OK | — / — |
| `scripts/c2-maxalter/maxalter.mjs` | readFileSync d'une liste fixe (BELEGE) | liste fixe sans paie, aucun filtre | CORRIGÉ I173 (garde istPaie + /lohn/i avant lecture) | — / — |
| `scripts/c2-mutation/muter.mjs` | readFileSync des fichiers mutés | PAIE sans /i, sans maLohnSicht | CORRIGÉ I173 (+ istPaie + /lohn/i) | — / — |
| `scripts/c2-mutation/paie-bancs-scan.mjs` | readdirSync + BFS d'imports + readFileSync | /lohn/i seul : woche.js, AbwesenheitenView, vertretungQuelle, maLohnSicht… LUS | CORRIGÉ I173 (aligné sur I154j-a + istPaie) | — / — |
| `scripts/c2-paie/graphe.mjs` | git ls-tree + git show | /i manquant sur la tête | DÉJÀ CORRIGÉ 32300e1ecc (non touché) | — / — |
| `scripts/c2-registre/__tests__/c2registre.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `scripts/c2-registre/c2registre.mjs` | git show / cat-file ; git grep -- src | PAIE_RE sans /i ni maLohnSicht ; git grep SANS exclusion | CORRIGÉ I173 (PAIE_RE /i complet + OHNE_PAIE icase) | — / — |
| `scripts/c2-sicht-ma/pruefen.mjs` | git ls-tree + git show | PAIE_BANC/PAIE_PROMPT sans /i, sans maLohnSicht | CORRIGÉ I173 (même règle que graphe 32300e1ecc) | — / — |
| `scripts/recette-c2-zwei-tabs-1219/zwei-tabs-c2.mjs` | aucune lecture (mkdir seul) | — | OK | — / — |
| `scripts/referenzen-20/referenzen.mjs` | readFileSync via referenzen20.js | LOHN_RE /i complet avant lecture | OK | — / — |
| `src/__tests__/c2-audit-cles-paie-1219.test.js` | lance l'outil C1 audit-cles.mjs sur des fichiers FACTICES (tmp) | banc de contre-épreuve du patch I154m ; aucune vraie paie | OK (patch C1 I154m en attente) | 0 / 3 |
| `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | readdirSync + readFileSync (src) | LOHN sans /i : LohnAusgleichHinweis.jsx OUVERT (pris) | CORRIGÉ I173 (/i + nom avant lecture) | 1 / 1 |
| `src/__tests__/c2-echt-r-serie-1219/echt-r25-rechnungen-1219.test.jsx` | git grep + BFS | — | DÉJÀ CORRIGÉ (non touché) | 0 / 3 |
| `src/__tests__/c2-garde-hotes-1219.test.js` | readdirSync + readFileSync | aucun filtre : LohnAusgleichHinweis.jsx et dist/assets/LohnBereich-*.js OUVERTS (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché ; aussi 1e9880854d (9/9) | 4 / 0 |
| `src/__tests__/c2-langsam-1219/_langsam.js` | aucune lecture (rmSync seul) | — | OK | — / — |
| `src/__tests__/c2-lauf4-paie-gesperrt-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/__tests__/c2-migrations-aller-retour-1219/c2-migrations-aller-retour-1219-pglite.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/__tests__/c2-pilot-kopie-wort-1219/pilot-kopie-wort-1219.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 3 |
| `src/__tests__/c2-prevision-glossaire-1219/prognose-echt-1219.test.jsx` | git grep + BFS | OHNE_PAIE : 5 noms sans icase | CORRIGÉ I173 (tout icase + *lohn*) | 0 / 3 |
| `src/__tests__/c2-regles-ecran-app-1219/regles-ecran-app-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/__tests__/c2-sans-kopie-1219/schluessel.js` | readdirSync + readFileSync | LOHN sans /i sur la tête | DÉJÀ CORRIGÉ -a (non touché) | — / — |
| `src/__tests__/c2-seul-allumage-21-1219/allumage-21.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 3 |
| `src/__tests__/c2-seul-moteurs-1216-prod-1219/moteurs-1216-prod.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 3 |
| `src/__tests__/c2-seul-moteurs-1216-tete-1219/moteurs-1216-tete.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 3 |
| `src/__tests__/design.klassen-existieren.test.js` | readdirSync + readFileSync (src, .jsx) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (pris) | NON c2 (créé par Wilfrid) → PATCH besoins/I173/design-klassen | 1 / 37 |
| `src/__tests__/hf-ios/garde-statique.test.js` | readdirSync + readFileSync (src) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (pris) | NON c2 (créé par M3) → PATCH besoins/I173/hf-ios-garde-statique | 1 / 0 |
| `src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/planspiel1215/lesen/__tests__/signale.test.js` | readdirSync supabase/migrations + lecture | migrations, hors liste de paie ; zone interdite | OK (lecture seule) | 0 / 35 |
| `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/__tests__/einstellen-b-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : lohn-01-…rouge.test.js OUVERT (pris) | CORRIGÉ I173 (nom /i avant stat) | 1 / 0 |
| `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/__tests__/modes-10-3-1219.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/__tests__/paie-garde-graphe-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/__tests__/rechte-c2-ecrans-1219.test.jsx` | lecture de fichiers v2 | — | DÉJÀ CORRIGÉ -b (non touché) | 0 / 1 |
| `src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 1 |
| `src/modules/v2/ansicht/fristen/__tests__/fristen-echt-1219.test.jsx` | readdirSync fristen + BFS | LOHN avant lecture | DÉJÀ CORRIGÉ (non touché) | 0 / 3 |
| `src/modules/v2/ansicht/haus/__tests__/ziel-haus-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 35 |
| `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 1 |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 1 |
| `src/modules/v2/arbeit/__tests__/schalter-reinheit.test.js` | git grep | OHNE_PAIE : 5 noms sans icase, pas de *lohn* | CORRIGÉ I173 (tout icase + *lohn*) | 0 / 0 |
| `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` | readdirSync + readFileSync (src) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (pris) | NON c2 (créé par REPRISE) → PATCH besoins/I173/audit-10-4 | 1 / 35 |
| `src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 48 |
| `src/modules/v2/audit1820/__tests__/audit-18-20.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/auditreste/__tests__/audit-revue-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/ausfuehrung/__tests__/nachweis-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/autonomie/__tests__/niveau4-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/gedaechtnis/__tests__/voreinstellung-1219.test.js` | git grep -- src | git grep SANS exclusion | CORRIGÉ I173 (OHNE_PAIE icase) | 0 / 0 |
| `src/modules/v2/kanal/__tests__/chat-ereignis-503600-pglite.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/kanal/__tests__/relecture-sql-c2-1219-pglite.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/kern/__tests__/kern.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/kern/__tests__/reinheit-paie-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/messen/__tests__/nutzen-18-6.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/modell/__tests__/audit06-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/modell/__tests__/audit54.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/modell/__tests__/chiffres-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/modell/__tests__/parcours-concept-4-1-4-2.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/modell/__tests__/schalter-ebenen-1219.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/modell/__tests__/verstehen-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : lohn-01-…rouge.test.js OUVERT (pris) | PATCH I160i/verstehen en attente (s'applique) — non touché | 1 / 0 |
| `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (pris) | PATCH I160i/antwort-wirkung en attente (s'applique) — non touché | 1 / 0 |
| `src/modules/v2/personal/__tests__/voreinstellung-1219.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/pilot/__tests__/pilot-1218.test.js` | git grep -- src | exclusions SANS icase (LohnAusgleichHinweis.jsx parcouru) | NON c2 → PATCH I160j/01 VÉRIFIÉ (s'applique, 17/17) | 0 / 0 |
| `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/pilot/__tests__/population-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/propagation/__tests__/audit12-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/propagation/__tests__/events-factures-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/propagation/__tests__/zyklus-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/referenzen/__tests__/referenzen20.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/szenario/__tests__/arbeit11.test.js` | readdirSync + readFileSync | aucun filtre sur la tête (pris) | DÉJÀ CORRIGÉ -b (vérifié : 10/10, 0 paie) | 1 / 1 |
| `src/modules/v2/szenario/__tests__/echt-r33-i160d-1219.test.js` | readdirSync migrations + lecture | — | DÉJÀ CORRIGÉ -b (non touché) | 0 / 1 |
| `src/modules/v2/szenario/__tests__/faisable-1219.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js` | readdirSync + readFileSync | aucun filtre sur la tête : fichier de paie OUVERT (pris) | DÉJÀ CORRIGÉ -c 6f82efcdf1 (vérifié : 0 paie, UTC = Berlin) — non touché | 1 / 0 |
| `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 36 |
| `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/zeit/__tests__/maxalter-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (pris) | PATCH besoins/I173/neuberechnen-1219 (demande COORD) | 1 / 0 |
| `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/zeit/__tests__/zeit.test.js` | readdirSync + readFileSync (src) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (pris) | NON c2 → PATCH I160i/zeit VÉRIFIÉ (s'applique, 33/33 sans paie) | 1 / 0 |
| `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` | git grep --untracked -- src | git grep SANS exclusion | CORRIGÉ I173 (OHNE_PAIE icase) | 0 / 0 |
| `src/modules/v2/ziel/__tests__/kreuz-8-1-1219.test.js` | git grep -- src | git grep SANS exclusion | CORRIGÉ I173 (OHNE_PAIE icase) | 0 / 0 |
| `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `src/modules/v2/ziel/__tests__/reinheit.test.js` | readdirSync + readFileSync ou lecture ciblée | filtre de paie /i avant lecture, ou racine sans paie (src/modules/v2, docs, migrations), ou noms seuls | OK | 0 / 0 |
| `src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js` | readdirSync + readFileSync (src) | aucun filtre : fichier de paie OUVERT (pris par le surveillant) | CORRIGÉ I173 (PAIE_N /i sur chaque readdirSync) | 1 / 0 |
| `scripts/signale-1218/sichtbarkeit.mjs` | readdirSync + readFileSync (src) | PAIE_NOM sans maLohnSicht.js : maLohnSicht.js OUVERT (pris par wache) | NON c2 (REPRISE) → PATCH besoins/I173/sichtbarkeit (remplace I154j-a) | — / — |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | readdirSync + readFileSync (empreinte de src) ; serveur du dist (createReadStream) | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (relevé par I162b) | NON c2 → PATCH besoins/I173/tl-antraege-schirm | — / — |
| `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` | readdirSync + readFileSync (src) + suivi des imports | aucun filtre : LohnAusgleichHinweis.jsx OUVERT (I162b) ; le suivi d'imports lisait aussi styles/refonte/lohn.js | NON c2 → PATCH besoins/I173/perf-0511-projektion-lecteurs | — / — |
| `src/__tests__/n2-ecrans-1213/buehne.mjs` | serveur du dist (createReadStream) | sert le morceau LohnkostenAblage-<hash>.js au navigateur (I162b) ; profil lohn ouvert | NON c2 (Z1) → PATCH besoins/I173/n2-ecrans-buehne (404 sur un morceau de paie + profil lohn écarté) | — / — |
| `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` | import() direct de src/lib/woche.js | LANCE la paie directement (pas une lecture fs) | NON c2 (REPRISE) → À DÉCIDER C1 (aucun patch : il faudrait lire woche.js pour le remplacer) | — / — |

## Preuve · les 36 bancs touchés (fichiers modifiés + bancs qui importent un script modifié), après correction

Chaque banc seul, `--maxWorkers=1`. `grep 'failed|skipped'` vide pour chaque ✔. **Comptes UTC = Berlin pour les 36.** Lecture directe de paie : **0 partout**.

| banc | wache UTC | wache Berlin | surveillant d'audit UTC / Berlin (si wache échoue) | lecture directe de paie |
|---|---|---|---|---|
| `scripts/c2-403/__tests__/c2-403-c2.test.mjs` · 7 passed ✔ · 7 passed ✔ |  | 0 |
| `scripts/c2-403/__tests__/c2-403-scan.test.mjs` · 11 passed ✔ · 11 passed ✔ |  | 0 |
| `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` | no tests ✘ | no tests ✘ | 1 failed · 10 passed ✘ / 1 failed · 10 passed ✘ | 0 |
| `scripts/c2-fichen/__tests__/pruefen.test.js` · 8 passed ✔ · 8 passed ✔ |  | 0 |
| `scripts/c2-registre/__tests__/c2registre.test.js` · 13 passed ✔ · 13 passed ✔ |  | 0 |
| `scripts/c2-sicht-ma-hors-v2/inventar.test.mjs` · 3 passed ✔ · 3 passed ✔ |  | 0 |
| `scripts/c2-sicht-ma-tete/inventar.test.mjs` · 4 passed ✔ · 4 passed ✔ |  | 0 |
| `scripts/c2-sicht-ma/__tests__/pruefen.test.js` · 5 passed ✔ · 5 passed ✔ |  | 0 |
| `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | no tests ✘ | no tests ✘ | 6 failed · 5 passed ✘ / 6 failed · 5 passed ✘ | 0 |
| `src/__tests__/c2-prevision-glossaire-1219/prognose-echt-1219.test.jsx` | no tests ✘ | no tests ✘ · 12 passed ✔ / 12 passed ✔ | 0 |
| `src/__tests__/c2-sicht-ma/sicht-ma-c2.test.jsx` · 4 passed ✔ · 4 passed ✔ |  | 0 |
| `src/__tests__/c2-sicht-ma/sicht-ma-terrain.test.js` · 3 passed ✔ · 3 passed ✔ |  | 0 |
| `src/__tests__/rouges-403-1218/fix-403-client.test.js` | no tests ✘ | no tests ✘ · 9 passed ✔ / 9 passed ✔ | 0 |
| `src/__tests__/rouges-403-1218/fix-403-rest-pglite.test.js` · 8 passed ✔ · 8 passed ✔ |  | 0 |
| `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` · 160 passed ✔ · 160 passed ✔ |  | 0 |
| `src/modules/v2/__tests__/einstellen-b-1219.test.js` · 20 passed ✔ · 20 passed ✔ |  | 0 |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx` · 8 passed ✔ · 8 passed ✔ |  | 0 |
| `src/modules/v2/arbeit/__tests__/schalter-reinheit.test.js` · 8 passed ✔ · 8 passed ✔ |  | 0 |
| `src/modules/v2/audit1820/__tests__/audit-18-20.test.js` · 7 passed ✔ · 7 passed ✔ |  | 0 |
| `src/modules/v2/ausfuehrung/__tests__/nachweis-1219.test.js` · 14 passed ✔ · 14 passed ✔ |  | 0 |
| `src/modules/v2/autonomie/__tests__/niveau4-1219.test.js` · 10 passed ✔ · 10 passed ✔ |  | 0 |
| `src/modules/v2/gedaechtnis/__tests__/voreinstellung-1219.test.js` · 12 passed ✔ · 12 passed ✔ |  | 0 |
| `src/modules/v2/modell/__tests__/audit06-1219.test.js` · 17 passed ✔ · 17 passed ✔ |  | 0 |
| `src/modules/v2/modell/__tests__/chiffres-1219.test.js` · 24 passed ✔ · 24 passed ✔ |  | 0 |
| `src/modules/v2/propagation/__tests__/audit12-1219.test.js` · 16 passed ✔ · 16 passed ✔ |  | 0 |
| `src/modules/v2/propagation/__tests__/events-factures-1219.test.js` · 11 passed ✔ · 11 passed ✔ |  | 0 |
| `src/modules/v2/propagation/__tests__/zyklus-1219.test.js` · 10 passed ✔ · 10 passed ✔ |  | 0 |
| `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | no tests ✘ | no tests ✘ · 10 passed ✔ / 10 passed ✔ | 0 |
| `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js` · 9 passed ✔ · 9 passed ✔ |  | 0 |
| `src/modules/v2/zeit/__tests__/maxalter-1219.test.js` · 9 passed ✔ · 9 passed ✔ |  | 0 |
| `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` · 10 passed ✔ · 10 passed ✔ |  | 0 |
| `src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js` · 12 passed ✔ · 12 passed ✔ |  | 0 |
| `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` · 15 passed · 4 expected fail ✔ · 15 passed · 4 expected fail ✔ |  | 0 |
| `src/modules/v2/ziel/__tests__/kreuz-8-1-1219.test.js` · 7 passed ✔ · 7 passed ✔ |  | 0 |
| `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js` · 10 passed ✔ · 10 passed ✔ |  | 0 |
| `src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js` · 9 passed ✔ · 9 passed ✔ |  | 0 |

### Déjà corrigés par `reprise/c2-seul-bancs-sans-paie-1219-c` (6f82efcdf1) et `reprise/c2-seul-garde-hotes-1219` (1e9880854d) : vérifiés, non touchés

Ma première livraison (b78db49308) corrigeait aussi ces 9 bancs : 7 conflits avec `-c`. Je les ai **rendus à la tête** dans cette branche
(`-c` les porte). Leurs versions `-c` (et `1e9880854d` pour garde-hotes), posées une à une sous le surveillant d'audit :

| version vérifiée | banc | UTC | Berlin | lecture directe |
|---|---|---|---|---|
| `c2-seul-bancs-sans-paie-1219-c` | `src/__tests__/c2-garde-hotes-1219.test.js` | 6 passed ✔ | 6 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx` | 10 passed ✔ | 10 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js` | 12 passed ✔ | 12 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/messen/__tests__/nutzen-18-6.test.js` | 15 passed ✔ | 15 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/modell/__tests__/schalter-ebenen-1219.test.js` | 3 passed ✔ | 3 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` | 20 passed ✔ | 20 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/personal/__tests__/voreinstellung-1219.test.js` | 8 passed ✔ | 8 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` | 14 passed ✔ | 14 passed ✔ | 0 |
| `c2-seul-bancs-sans-paie-1219-c` | `src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js` | 6 passed ✔ | 6 passed ✔ | 0 |
| `1e9880854d` | `src/__tests__/c2-garde-hotes-1219.test.js` | 9 passed ✔ | 9 passed ✔ | 0 |

Rouges restants, **aucun lié à la paie** :
- `post-pose.chromium` : 1 rouge (empreinte « Disposition et GF … à l'octet », 103ed8… ≠ 8edad2…). Il était déjà là sur la tête (balayage avant
  correction : 3 rouges, dont celui-ci). Les 2 autres passent maintenant, parce que son `git grep` tourne enfin au lieu d'être refusé.
- `aus-octet-global` : 6 rouges (empreintes Chromium ≠ référence, 72 écarts ; contre-épreuve prod 3da90656fb). Sur la tête, le banc ne
  démarrait pas sous le surveillant (lecture directe de LohnAusgleichHinweis.jsx) : **avant/après NON COMPARABLE, vert NON PROUVÉ.**
- « wache : no tests » = wache refuse le chargement TRANSITIF de la paie par l'app (`styles/refonte/lohn.js`, `lib/lohnKontoProfile.js`…),
  avant le premier test. Voie a (C1 08:00Z) : toléré ; preuve donnée sous le surveillant d'audit. **Sous wache seul : NON PROUVÉ** pour
  post-pose, aus-octet-global, prognose-echt, fix-403-client, vergleich-r11.

## Fusion

`git merge-tree --write-tree` de la branche contre : la tête `f6a860c6f8`, `reprise/c2-seul-bancs-sans-paie-1219-a`, `-b`, `32300e1ecc`,
`reprise/c2-besoins-i160j-1219`, `reprise/c2-seul-bancs-sans-paie-1219-c`, `reprise/c2-seul-garde-hotes-1219` → **0 conflit** chacun. Les fichiers déjà corrigés par ces branches n'ont pas été touchés.

**À savoir pour la pose :** `src/modules/v2/__tests__/paie-garde-graphe-1219.test.js` (c2, non touché) attend encore l'ANCIENNE source de
`PAIE_BANC` (sans `/i`). Une fois `32300e1ecc` fusionné (graphe.mjs avec `/i` + maLohnSicht), cette ligne 43 devient rouge : il faut la recaler
sur la nouvelle source (une ligne). Je ne l'ai pas fait ici : sur la tête seule, ce serait rouge.

## Bancs NON c2 qui lisent la paie (patchs sous `docs/plan-1217/compte2/besoins/I173/`, voir son LISEZ-MOI)

| banc | créateur | ce qu'il lit | patch |
|---|---|---|---|
| `src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js` | COMPTE2 (traité en patch à la demande de la COORDINATION) | `LohnAusgleichHinweis.jsx` | **I173/neuberechnen-1219** · wache 13/13 UTC = Berlin |
| `src/modules/v2/zeit/__tests__/zeit.test.js` | Claude / REPRISE | `LohnAusgleichHinweis.jsx` | **I160i/zeit VÉRIFIÉ** · 33/33 UTC = Berlin, 0 paie |
| `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` | REPRISE | `LohnAusgleichHinweis.jsx` | **I173/audit-10-4** · 21/21 (surveillant d'audit) |
| `src/__tests__/design.klassen-existieren.test.js` | Wilfrid | `LohnAusgleichHinweis.jsx` | **I173/design-klassen** · 9/9 (surveillant d'audit) |
| `src/__tests__/hf-ios/garde-statique.test.js` | M3 | `LohnAusgleichHinweis.jsx` | **I173/hf-ios-garde-statique** · wache 4/4 UTC = Berlin |
| `scripts/signale-1218/sichtbarkeit.mjs` | REPRISE | `maLohnSicht.js` | **I173/sichtbarkeit** (remplace la partie sichtbarkeit d'I154j-a) |
| `src/modules/v2/pilot/__tests__/pilot-1218.test.js` | REPRISE | `git grep` sans `icase` | **I160j/01 VÉRIFIÉ** · 17/17 UTC = Berlin |
| `src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js`, `…/modell/__tests__/verstehen-1219.test.js` | rangés C1 par I160i | `LohnAusgleichHinweis.jsx`, `lohn-01-…rouge.test.js` | **I160i** en attente, s'applique sur la tête |
| `scripts/vernetzung/pont-bauen.mjs` | zone interdite | (statique) `/lohn/` sans `/i`, sans maLohnSicht | **I154j-a** en attente, s'applique |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | Claude (relevé par I162b) | `LohnAusgleichHinweis.jsx` (empreinte de src/) ; sert le dist | **I173/tl-antraege-schirm** · 0 lecture directe ; banc sauté hors lanceur-sur.sh : serveur NON PROUVÉ |
| `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` | ASM-41-42 (I162b) | `LohnAusgleichHinweis.jsx` ; suivi d'imports → `styles/refonte/lohn.js` | **I173/perf-0511-projektion-lecteurs** · 14/14 UTC = Berlin |
| `src/__tests__/n2-ecrans-1213/buehne.mjs` (+ `schirme-browser.test.js`) | Z1 (I162b) | sert `assets/LohnkostenAblage-<hash>.js` au navigateur | **I173/n2-ecrans-buehne** · 404 sur la paie, profil et vues de paie écartés ; master 1/1 UTC = Berlin, 0 morceau servi |
| `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` | REPRISE | `await import("../../lib/woche.js")` : LANCE la paie | **aucun patch : à décider par C1** (le remplacer demanderait de lire woche.js) |

### Candidats NON c2 à vérifier (statique seulement, NON PROUVÉ)

Hors du périmètre COMPTE2, 213 bancs parcourent des fichiers sans nommer la paie ; parmi eux, ces 54 parcourent `src/` (ou `git grep -- src`).
Ils n'ont pas été lancés ici. À balayer avec le surveillant d'audit avant de les déclarer sains :

- `src/__tests__/abmelden-nur-dieses-geraet.test.js`
- `src/__tests__/agenten-datumfeld.test.jsx`
- `src/__tests__/anrufen/anrufen-glocke-teilen-garde.test.js`
- `src/__tests__/audit-knopf-ohne-grund.test.js`
- `src/__tests__/design.kontrast-kopfzeile.test.js`
- `src/__tests__/design.sektionen-koerper.test.js`
- `src/__tests__/ext28/standard-aus-355.test.js`
- `src/__tests__/interaktion.backup-portee.test.js`
- `src/__tests__/interaktion.repository-surface.test.js`
- `src/__tests__/komm-zeitfeld.test.jsx`
- `src/__tests__/lauf4/heritage.test.js`
- `src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js`
- `src/__tests__/m8-demo-akte-semis-1122/hors-demo-inchange-1122.test.js`
- `src/__tests__/mobil-a/replis-statique.test.js`
- `src/__tests__/n145-eine-zusage-nennt-ihre-tat.test.js`
- `src/__tests__/n340-zwei-fragen-eine-nummer.test.js`
- `src/__tests__/parcours-040-1111/p040-02-chemins-client.test.js`
- `src/__tests__/perf-0311/diagnose-register.test.js`
- `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx`
- `src/__tests__/q10-sombre-a11y-1213.test.js`
- `src/__tests__/r34-lese-aufrufe-pglite.test.js`
- `src/__tests__/r355-css-kommentare-build.test.js`
- `src/__tests__/rappels-push/push-einladung-team-m1.test.js`
- `src/__tests__/t44/zq02-ln-postfach-tafel-lecteur.test.js`
- `src/__tests__/team-dispo-server-k7/dispo-info-status-garde-pglite.test.js`
- `src/__tests__/umzug-d5/d5-schreibstellen.test.js`
- `src/__tests__/umzug-u3/kaskade-journal-schreib-zeile-pglite.test.js`
- `src/__tests__/umzug-u3/notifv2-schreib-zeile-pglite.test.js`
- `src/__tests__/umzug-u3/praesenz-schreib-zeile-pglite.test.js`
- `src/__tests__/umzug-u6/d6-schreibstellen.test.js`
- `src/__tests__/umzug/u1-eventlog-schreib-zeile-pglite.test.js`
- `src/__tests__/v10.ladewache-echter-geste.test.js`
- `src/__tests__/v5f/v5f-client.test.js`
- `src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-senden.test.js`
- `src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js`
- `src/__tests__/w4/r35-feld-waechter.test.js`
- `src/components/__tests__/m9-zahlfeld-vorher-exakt.test.jsx`
- `src/data/__tests__/r35-direkte-lesungen-gebuendelt.test.js`
- `src/lib/__tests__/a2-droits-03/verdienst-eigen-leer.test.js`
- `src/lib/__tests__/r35-archiv-nur-auf-abruf.test.js`
- `src/lib/__tests__/stammdaten.test.js`
- `src/lib/__tests__/wortlaut-374-der-tag-ohne-uhrzeit.test.js`
- `src/lib/lv/__tests__/ln-abruf-vorschlag-1204.test.js`
- `src/modules/dispoteam/__tests__/audit2-f2-kein-nacktes-lazy.test.jsx`
- `src/modules/dispoteam/__tests__/komm-rubriken.test.js`
- `src/modules/material/__tests__/le-motif-dune-entorse-au-plan-ne-sinvente-pas.test.js`
- `src/modules/material/__tests__/n147-storno-ruft-die-echte-aktion.test.js`
- `src/modules/material/__tests__/n148-ein-fehlschlag-laesst-sich-melden.test.js`
- `src/modules/notifications/__tests__/r34-glocken-ohne-geste-inventar.test.js`
- `src/modules/projekte/__tests__/b3-cache-projekte-zwei-formen-1204.test.jsx`
- `src/modules/tagesbericht/__tests__/m9-stamm-echt.test.js`
- `src/modules/tutorial/__tests__/t33-ein-kapitel-je-domaene.test.js`
- `src/modules/v2/dossier/__tests__/k1-zweiter.test.js`
- `src/modules/zwillingRegler/__tests__/zwilling-keine-zyklen-1213.test.js`

Note de mesure : la version de la TÊTE de `buehne.mjs`, lancée pour la mesure « avant », a servi une fois `LohnkostenAblage-<hash>.js` au navigateur
(lecture dans le rappel du serveur, hors pile du banc : le surveillant d'audit la classe « transitive » et la laisse passer). Contenu jamais affiché.
C'est le défaut relevé par I162b ; le patch le supprime (0 dans la mesure « après »).

## Outils (scratchpad, non commités)

`paie-garde.mjs` et `paie-garde.wache.mjs` de `origin/reprise/c-paie-scripts-1219` ; `spion-audit.mjs` (ci-dessus) ; lanceur :
`JOURNAL=<f> JOURNAL_BANC=<nom> TZ=<UTC|Europe/Berlin> node --import $SCRATCH/wache/<surveillant>.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1`.
Aucun banc n'a été lancé sans surveillant.
