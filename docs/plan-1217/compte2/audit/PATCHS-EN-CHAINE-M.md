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

RÉSULTATS_ICI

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
