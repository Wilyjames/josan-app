# PATCHS-EN-CHAINE-M — tous les patchs du compte 2 qui visent la pose m, ENSEMBLE et dans l'ordre (I60, 19.12.2026)

Fenêtre C2-PATCHS-EN-CHAINE-M (COORDINATION 2). Branche `reprise/c2-patchs-en-chaine-m-1219`, partie de
`reprise/pose-1218-m` @ **271ee913e1**. Elle ne contient que des documents : aucun fichier de code n'y est modifié.
Aucun fichier de paie n'a été ouvert. Les épinglés ne sont touchés que dans l'arbre d'essai, par le patch de langue 04
(comme le prévoit son LISEZ-MOI) : App.jsx a toujours 22520 lignes.

La chaîne a d'abord été posée sur e1543740a3. La pose a ensuite avancé à 271ee913e1 (fusions C vt2609 oracle, MZ ios-pdf et
QUELLEN compat-ios). Aucun fichier touché par nos patchs n'a bougé, et la chaîne complète a été **reposée et rejouée** sur
271ee913e1.

## Résultat en une ligne

Les 6 séries s'appliquent ensemble sur m. Il reste **trois conflits**, réglés chacun par une variante ou un complément
prouvé, livré ici :
1. **D01 ↔ garde `v2/dossier/reinheit`** : le banc de parité de D01 importe `v2/dossier` depuis `src/__tests__/`.
2. **F04 ↔ trois gardes V2 « App.jsx = base à l'octet »** (ecrans-echt-1218, terrain-1218, warum-1218) : F05 ne couvre
   que six autres bancs.
3. **E ↔ base m, et E ↔ F01** :
   - E vise c2-integration ;
   - sur m, ses empreintes d'égalité valent autre chose ;
   - F01 change le texte de la Lage, donc E se pose **après** F01.

## Tableau, patch par patch

« strict » = `git am` (ou `git apply`) sans repli 3-way, sur la chaîne qui précède.

| Série | Patch | Résultat sur m | Avec quel patch | Note |
|---|---|---|---|---|
| A | pose-m-bloquant/01-stil-aria-disabled | s'applique (strict) | — | **obligatoire** : warum-dossier-aus-1218 4/4 |
| A | 02-gefahr | s'applique (strict) | — | |
| A | 03-gen-lookbehind | s'applique (strict) | — | |
| A | 04-garde-json | s'applique (strict) | après A03 | |
| B | pose-n/01-r2-lagekopf-nachweise-nenner | s'applique (strict, `git apply` : diff brut) | — | |
| B | pose-n/02-r3-tranche-telefon | s'applique (strict, `git apply`) | — | |
| B | pose-n/03, 04 | **sans objet sur m** | — | 03 : `zweiter.js` n'existe pas dans m (LISEZ-MOI pose-n). 04 : banc de recette n. |
| C | js-correctifs/01 → 08 (03, pas 03b) | s'appliquent tous (strict) | C05 après A02 (InnenAnsicht.jsx) : sans conflit | 03b : sans objet (planspiel3-f43 absente de m) |
| D | fusion `reprise/dossier-540300-1218` (db527c919e) | **absente de m** : à fusionner AVANT D | — | exigée par D02/D03 (LISEZ-MOI SQL §1) |
| D | sql-correctifs/01-F40-S1 | s'applique (strict), mais **conflit** | garde `v2/dossier/__tests__/reinheit.test.js` (déjà sur m) | → **variante `besoins/sql-correctifs-m/01m-…`** |
| D | 02 → 05 | s'appliquent (strict), aussi après 01m | — | NACH et SANS_AUCH : **n'ont pas bougé sur m** (vertretung-pglite et g6-inverse-gardes verts) |
| D | 06, 07 | **sans objet sur m** | — | visent la pose n |
| E | paie-jsx/1-lage-port | **ne s'applique pas** | base m (vise c2-integration) | `montages-c2-1219.test.jsx` absent de m ; contexte de V2LageKopf.jsx:13 différent. → **variante `besoins/paie-jsx-m/1-lage-port-sur-m.patch`**, à poser APRÈS F01 |
| F | langue-patches/01, 02, 03 | s'appliquent (strict, `git apply`) | F01 ↔ E (texte de la Lage) | |
| F | 04 + 05 | s'appliquent ensemble (strict) | **conflit** : ecrans-echt-1218, terrain-1218, warum-1218 | → **complément `langue-patches-m/06-…`** |

## Les trois corrections livrées

### 1. `besoins/sql-correctifs-m/01m-F40-S1-dossier-grund-sur-m.patch` (remplace D01 sur m)
- La garde de m `v2/dossier/__tests__/reinheit.test.js` exige qu'« aucun fichier hors de la V2 n'importe v2/dossier ».
  - Le banc de parité SQL ↔ JS de D01 (`src/__tests__/c2-patchs-sql/f40-s1-dossier-grund-pglite.test.js`) importe
    `modules/v2/dossier/speicher.js`.
  - reinheit est 10/10 avant D01, et a 1 rouge après (prouvé sur les deux commits).
- 01m est le même patch. Le banc de parité est seulement déplacé sous `src/modules/v2/dossier/__tests__/`, et ses deux
  imports sont ajustés.
- Le reste est identique à l'octet : sha256 identiques pour la migration `20261219506200`, son inverse et `speicher.js`.
  Aucune garde n'est relâchée.
- Ensuite 02 → 05 s'appliquent tels quels.

### 2. `langue-patches-m/06-banc-gardes-v2-app-sprache.patch` (à poser avec 04 + 05)
- `rueckbau.js` reçoit `ohneSprache1219`, qui ne retire que les dix lignes de langue de 04, chacune présente une fois.
- Les trois gardes V2 comparent App.jsx à travers cette aide. Le reste d'App.jsx reste comparé à l'octet.
- Aucune assertion n'est retirée. Avant F04 les trois sont vertes ; après F04 sans 06 elles sont rouges ; avec 06 elles sont vertes.
- Pourquoi pas `ohneWochenplan1215` : la base de ces bancs porte déjà les compléments de 1215, qu'elle retirerait à tort.

### 3. `besoins/paie-jsx-m/1-lage-port-sur-m.patch` (remplace E sur m, APRÈS F01)
- Même port, et la même ligne d'import dans V2LageKopf.jsx:12 et V2LageVoll.jsx:12.
- Le hunk de `montages-c2-1219.test.jsx` est absent : ce banc n'existe pas dans m.
- Le banc d'égalité `lage-rechnen-gleich-1219` garde ses 5 tests, avec les empreintes de m.
  - Elles sont relevées sur m + A–D + F01 **sans** le port, puis retrouvées à l'identique **avec** le port, en UTC et à Berlin.
  - Sur c2-integration elles valaient 0f1f64a5… / bdc9f933… ; sur m sans F01, 91024759… ; sur m avec F01, 4edcf6a8… / f455ad24….
- E posé AVANT F01 ferait tomber 2 tests sur 5 : F01 change « « bereit » » en « „bereit“ » dans le HTML de la Lage.
  Ce n'est pas un défaut du port ; il suffit de respecter l'ordre.

## Ordre final recommandé (prouvé sur 271ee913e1)

1. A01 → A04 (`git am`). **A01 est obligatoire avant la prod.**
2. B01, B02 (`git apply`).
3. C01 → C08 (`git am`), avec 03 et non 03b.
4. `git merge reprise/dossier-540300-1218` (db527c919e).
5. D : **01m** (pas 01), puis 02 → 05 (`git am`).
6. F01, F02, F03 (`git apply`).
7. F04 + F05 + **F06** (`git apply`, ensemble).
8. E : **1-lage-port-sur-m** (`git am`), après F01.

Chaque étape : `git -c user.name=… am` ou `git apply --index` puis commit. 26 étapes, toutes OK, journal dans l'arbre d'essai.

## Bancs sur l'arbre final (271ee913e1 + les 26 étapes)

Conditions : chaque fichier lancé seul, `--maxWorkers=1`, en `TZ=UTC` puis `TZ=Europe/Berlin` ; on relève le code de
sortie nu et `grep -cE 'failed|skipped|:: *$'`.

**137 fichiers × 2 fuseaux = 274 exécutions : 137/137 fichiers au code 0 dans les deux fuseaux.** Le `grep` est vide partout, sauf `app-pruefung-1215` (1 `skipped`, `it.skip` du fichier, préexistant).

Absents de m, donc non joués : les bancs de relecture (`it.fails` des branches de relecture), `montages-c2-1219` (c2), `planspiel-1215-sicherheit` (Chromium, ~18 min par fuseau ; non rejoué ici, aucun fichier planspiel nouveau par rapport aux preuves de A).

| Banc | Tests | UTC | Berlin |
|---|---|---|---|
| **Bancs demandés et gardes en conflit** | | | |
| `src/__tests__/hf-ios/garde-statique.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/hf-ios/regex-ohne-lookbehind.test.js` | 16 passed | 0 (grep 0) | 0 (grep 0) |
| `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` | 24 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/__tests__/keine-paie.test.js` | 225 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx` | 21 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/lage/__tests__/lage-rechnen-gleich-1219.test.jsx` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/terrain/__tests__/terrain-1218.test.jsx` | 24 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx` | 14 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ausfuehrung/__tests__/reinheit.test.js` | 8 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/reinheit.test.js` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/gedaechtnis/__tests__/reinheit.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/personal/__tests__/reinheit.test.js` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/resilienz/__tests__/reinheit.test.js` | 15 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/szenario/__tests__/reinheit.test.js` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ziel/__tests__/reinheit.test.js` | 17 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/zz-i60-chaine/chaine-aller-inverse-aller-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/hf-ios/compat-ios-build-1218.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| **Bancs des LISEZ-MOI et voisins** | | | |
| `src/__tests__/audit-gesten-und-gardes.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-patchs-sql/f39-b1-ueberwachung-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-patchs-sql/f39-b2-marken-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-patchs-sql/f40-s2-r10-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-patchs-sql/f40-s3-l2-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-relecture-m/relecture-migrations-m-pglite.test.js` | 8 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-relecture-pose-m-final-1219/gefahr-gleich-angeklebt.test.js` | 2 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-relecture-pose-m-final-1219/gen-ohne-lookbehind.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/c2-relecture-pose-m-final-1219/stil-ohne-schluessel.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` | 20 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/design.klassen-existieren.test.js` | 8 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/einsatz-ruhig-1215/einsatz-ruhig-1215.test.jsx` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/gewohnheit-ruhig-1215/gewohnheit-ruhig-1215.test.jsx` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/hf-ios/lookbehind-gleich-1218.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/hf-texte-1214/hf-texte.test.js` | 30 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/hotfix-arbzg-regelung-1113/regelung-rendu-browser.test.js` | 22 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/hotfix-wochenplan-1215/hotfix-wochenplan-1215.test.jsx` | 15 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/lager-zuordnen-1215/lager-zuordnen-1215.test.jsx` | 26 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/mobil-b/paie-octets.test.js` | 11 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/parcours-031-1111/plan-fusion-kasten-felder.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/uhrzeit-lesen-1215/uhrzeit-lesen-1215.test.jsx` | 13 passed | 0 (grep 0) | 0 (grep 0) |
| `src/__tests__/w4/migrationen-versionen-eindeutig.test.js` | 1 passed | 0 (grep 0) | 0 (grep 0) |
| `src/lib/vernetzung/__tests__/ausfuehrer-v5.test.jsx` | 11 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/autopilotRessourcen/__tests__/autopilot-ressourcen-1214-ausfuehren.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/__tests__/planspiel-1215-garde/garde-epingles.test.js` | 11 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/__tests__/pruefung/app-pruefung-1215.test.js` | 9 passed | 1 skipped | 0 (grep 1) | 0 (grep 1) |
| `src/modules/planspiel1215/host/__tests__/design-1218.test.js` | 13 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/host/__tests__/innen-1218.test.js` | 13 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/host/__tests__/innen-motor-1218.test.jsx` | 21 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-1215.test.jsx` | 25 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-autopilot-netz-a3-1217.test.jsx` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/host/einstellen/__tests__/einstellen-soll-a2-1217.test.jsx` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-1217.test.jsx` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/__tests__/audit-rechte-1218.test.js` | 7 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/__tests__/fiche-ohne-maquette.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/__tests__/fiche.test.js` | 25 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/__tests__/quartiere.test.js` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/__tests__/zentrale.test.js` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/antraege.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/baustelle-innen.test.js` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/berichte.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/fahrgemeinschaft.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/finanzen.test.js` | 7 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/fuhrpark.test.js` | 11 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/katalog1217-innen.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/kommunikation.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/kraftstoff.test.js` | 20 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/material.test.js` | 13 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/mitarbeiter-innen.test.js` | 12 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/paie-ohne-innen.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/profil-innen.test.js` | 13 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/projekte.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/qm.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/schichten-aus-weeks.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/signale-innen.test.js` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/unterkunft.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/verwaltung.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/wochenplan.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/zuordnung.test.js` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/__tests__/zwilling-innen.test.js` | 8 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/ansicht-spezial.test.jsx` | 12 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/innen-ansicht.test.jsx` | 37 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/quartiere-ansicht.test.jsx` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/zentrale-ansicht.test.jsx` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/projektierung/__tests__/dossier.test.js` | 39 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/anschluss/__tests__/geld-sicht-1218.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/anschluss/__tests__/sicht-1218.test.js` | 17 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/anschluss/__tests__/sicht-ohne-lookbehind-1218.test.js` | 2 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/anschluss/__tests__/signal-marken-1218-pglite.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` | 15 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-19.test.jsx` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-g3-messung.test.jsx` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218.test.jsx` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/lage/__tests__/lage-voll-1218.test.jsx` | 17 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/lagekopf/__tests__/c2-r2-nachweise-nenner-1219.test.jsx` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/lagekopf/__tests__/lage-kopf-details-1218.test.jsx` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx` | 16 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/stadt/__tests__/stadt-1217.test.jsx` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/tranchevgl/__tests__/c2-r3-tranche-telefon-1219-chromium.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218-chromium.test.js` | 2 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218.test.jsx` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-ansicht.test.jsx` | 7 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-pglite.test.js` | 7 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/warum/__tests__/warum-c2-1218.test.jsx` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/warum/__tests__/warum-dossier-1218.test.jsx` | 24 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/warum/__tests__/warum-fahrten-1218.test.jsx` | 23 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` | 16 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218.test.jsx` | 14 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218.test.jsx` | 21 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218.test.jsx` | 14 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ausfuehrung/__tests__/ausfuehren.test.js` | 9 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ausfuehrung/__tests__/tore-ln-vernetzung-1218.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/ausfuehrung/__tests__/tore.test.js` | 15 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/autonomie/__tests__/zulaessigkeit-ln-vernetzung-1218.test.js` | 7 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js` | 18 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/audit-g3-messung-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/audit-g6-wohnort-pglite.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/audit-g6-wohnort.test.js` | 2 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/dossier.test.js` | 23 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/entscheidung.test.js` | 12 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/f40-s1-grund.test.js` | 3 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/lesen.test.js` | 8 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/segmente.test.js` | 16 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/speicher-r6-pglite.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/speicher-r6.test.js` | 10 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/personal/__tests__/lesen.test.js` | 13 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/propagation/__tests__/befund-l2-pglite.test.js` | 8 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/propagation/__tests__/ereignisse-r10-pglite.test.js` | 16 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/quellen/__tests__/quellen-montage-1218-chromium.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/recette/__tests__/r33-recette-pglite.test.js` | 5 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/resilienz/__tests__/lesen.test.js` | 2 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/schutz/__tests__/schutz-16-5-1218.test.jsx` | 6 passed | 0 (grep 0) | 0 (grep 0) |
| `src/modules/v2/dossier/__tests__/f40-s1-dossier-grund-pglite.test.js` | 4 passed | 0 (grep 0) | 0 (grep 0) |

## Build factice

- Toutes les variables `VITE_SUPABASE_*` à `https://faux.supabase.co` : les six de l'environnement, plus `VITE_SUPABASE_URL`
  et `VITE_SUPABASE_ANON_KEY`. Commande : `npx vite build` dans un dossier temporaire.
- Résultat sur 271ee913e1 + chaîne :
  - code 0, **156 assets** (≤ 400) ;
  - hôtes trouvés : seulement `faux.supabase.co` et `bank.supabase.co` (nom factice de la liste de blocage), **0 hôte réel** ;
  - **0 lookbehind** dans `dist/assets/*.js`.

## Chaîne pglite aller → inverse → aller

- Le dépôt n'a pas de banc dédié. Banc jetable, copie jointe :
  `audit/PATCHS-EN-CHAINE-M-chaine-pglite.test.js.txt`.
- Principe, sur un monde construit jusqu'à la migration précédente :
  - on pose 540300 puis 506200 → 506204 (aller) ;
  - on rejoue les six inverses dans l'ordre inverse (`supabase/rollback/*_inverse.sql`) ;
  - on repose les six (aller).
- Comparaison : empreinte md5 de chaque `pg_get_functiondef` (public) et de chaque `pg_get_triggerdef`.
- Résultat :
  - inverse → schéma **identique** à celui d'avant ;
  - re-aller → **identique** au premier aller ;
  - 3/3 en UTC et à Berlin.

## Risques pour la prod de la pose m

1. **540300 n'est pas dans m.** D02 et D03 en reprennent le corps. Sans la fusion, ils effaceraient le correctif F45.
   Ne pas poser D sans 540300 (LISEZ-MOI SQL §1).
2. **D01 tel quel rend rouge la garde reinheit de m.** Poser 01m. Les migrations sont identiques à l'octet, donc aucun
   effet sur la base.
3. **F04 (App.jsx, épinglé) sans F06 rend rouges trois gardes V2.** Si le compte 1 préfère ne pas toucher App.jsx avant
   la prod : laisser F04 + F05 + F06 hors de m. F01–F03 sont indépendants.
4. **E dépend de l'ordre** : il faut le poser après F01. Il ne change aucun rendu (égalité prouvée sur m). Sans F01, la
   même variante échoue sur ses empreintes : le banc tient, et le dit.
5. **Patchs SQL = migrations de prod** (506200 → 506204) : les inverses sont prouvés. D04 et D05 (F39) visent aussi la
   prod l ; sur m, ils passent dans la chaîne.
6. **Les bancs de relecture** (`it.fails` des branches de relecture) ne sont pas dans m. Les copies `bancs/*.txt` de
   js-correctifs visent des dossiers absents de m. Leur passage en `it` reste à faire par leurs fenêtres (LISEZ-MOI JS).
7. **Rouge ou skipped préexistant** : app-pruefung-1215 a 1 `skipped` (`it.skip` du fichier, déjà présent sur la pose nue,
   noté par le LISEZ-MOI JS). Aucun autre.
