# PATCHS EN CHAÎNE sur la pose n (C2-PATCHS-EN-CHAINE-N, lot I48, COORDINATION 2), 19.12.2026

Base : `reprise/pose-1218-n-essai` @ **d740a110be**. La tête 2dabda9b7e n'ajoute qu'un document.
But : prouver que les patchs du compte 2, prouvés un par un, tiennent **ensemble et dans l'ordre** sur la pose n.
Méthode : des arbres jetables (worktrees détachés). Chaque banc est lancé seul (`npx vitest run <fichier> --maxWorkers=1`), en
`TZ=UTC` puis en `TZ=Europe/Berlin`, avec `C2_ROUGE=1`. Une passe complète a été faite sur chaque état de la chaîne, et la
dernière sur l'arbre final.
La paie n'a jamais été ouverte. Aucun fichier épinglé n'est touché. Cette branche ne contient que des documents et des patchs, aucun fichier de `src`.

## 1. Patch × état (sur d740a110be, dans l'ordre)

| # | Patch (branche @ tête lue) | État sur la chaîne | Note |
|---|---|---|---|
| A01 | `pose-m-bloquant/01-stil-aria-disabled` (c2-patch-bloquant-m @ 4932e2de99) | **s'applique** (`git am`) | |
| A02 | `pose-m-bloquant/02-gefahr` | **s'applique** | livré pendant le lot ; ajouté après le `git fetch` |
| A03 | `pose-m-bloquant/03-gen-lookbehind` | **s'applique** | `fiche-auszug.cjs --nur-verboten` → « inchangé », sha256 `1e784413c00504b0` |
| A04 | `pose-m-bloquant/04-garde-json` | **s'applique** | 0 lookbehind dans dist |
| B01 | `pose-n/01-r2-lagekopf-nachweise-nenner` (c2-patchs-pose-n @ e038b136e6) | **s'applique** (`git apply`) | |
| B02 | `pose-n/02-r3-tranche-telefon` | **s'applique** | |
| B03 | `pose-n/03-f50-dossier-buero-garde` | **s'applique** | |
| B04 | `pose-n/04-recette…bekannt-r2-r3` | non posé (facultatif, pour le compte 2) | avec B01 et B02, les constats R2 et R3 de la recette passent au rouge, comme prévu ; B04 les retire |
| C01 | `js-correctifs/01-F39-B3-betrag-text` (c2-patchs-js @ 9822f93cfb) | **s'applique** (`git am`) | |
| C02 | `js-correctifs/02-F40-B1B2B4-isotag-berlin` | **s'applique** | |
| C03 | `js-correctifs/03-F40-B3-compteurs-ma` | **conflit avec d740** (`mitarbeiter.js:173`) | normal : n contient déjà PLANSPIEL-3 F43, c'est 03b qui convient |
| C03b | `js-correctifs/03b-…-sur-planspiel3` | **s'applique** | |
| C04–C07 | `js-correctifs/04` à `07` (ZUGANG) | **s'appliquent** | 07 : `app-bauen.mjs` redonne `planspiel.gen.js` à l'octet sur l'arbre final |
| C08 | `js-correctifs/08-ZWEITABS-dossier-r6-ordre-orphelin` | s'applique, mais **sans objet : déjà fait par DOSSIER** | `reprise/dossier-r6-zwei-tabs-1218` @ 50213c418f (migration 590000, clé `fix:v2_dossier_zwei_tabs_1218`), où le banc ① du compte 2 est passé en `it` : **6/6** joué ici. Ne pas poser les deux (même `entscheiden` de `speicher.js`). **Retiré de la chaîne.** |
| D01–D05 | `sql-correctifs/01` à `05` (c2-patchs-sql @ 9e19230f4c) | **ne s'appliquent pas** (listes SANS_AUCH / NACH bougées) → **régénérés** | `besoins/sql-correctifs-n/` : migrations et inverses identiques à l'octet (hash des blobs) ; seules les lignes de liste changent |
| D06 | `sql-correctifs/06-F49-BK1` | **sans objet : déjà dans n** (570000, compte 1, 212ce1471f) | posé par-dessus, il fait tomber `g6-inverse-gardes` ② : 506205 reprend le corps de 550000, pas celui de 570000. **Retiré.** |
| D07 | `sql-correctifs/07-F44` | **régénéré sur 05, sans 06**, plus **un commentaire reformulé** | ligne 4 de l'en-tête : plus de texte `concept:v2_…` (`r33-recette` ② / ④, voir §3) |
| E | `paie-jsx/1-lage-port` (c2-paie-jsx @ 69fdb2e0c1) | **conflit avec d740** (contexte de `montages-c2-1219.test.jsx:110`, version 7c62bc90a8 dans n et 8cb343238d dans l'intégration) → **régénéré** | `besoins/paie-jsx-n/` ; les empreintes du banc d'égalité sont relevées de nouveau (§3) |
| R | DOSSIER `reprise/dossier-rouges-n-1218` @ c4631e4c39 (rouges ⑥ et ①) | **conflit avec D07** (`NACH_661000`, `toHaveLength`) → résolu, voir §4 | le patch concept-reste du compte 2 est **retiré, doublon** |
| F55 | `besoins/f55-signale/01-f55-signale-503600` (ce lot) | **s'applique** (sur d740 seul comme sur la chaîne) | `signale.test.js` rouge à cause de 503600 |
| — | `reinheit.test.js` : exclusion des bancs `/__tests__/` (compte 1, da0351a8bd = 0dc3d9d8fe) | **à prendre avec D01** | le banc `f40-s1-dossier-grund-pglite` de D01 appelle `speicher.js` depuis `src/__tests__` |

## 2. Ordre final recommandé (sur d740a110be)

1. **A** 01 → 02 → 03 → 04 (`git am`).
2. **B** 01 → 02 → 03 (`git apply`). B04 est réservé au compte 2.
3. **C** 01 → 02 → 03b → 04 → 05 → 06 → 07 (`git am`). **Ni 03, ni 08.**
4. **D** (`besoins/sql-correctifs-n/`) 01 → 02 → 03 → 04 → 05 → 07 (`git am`). **Pas de 06.** Avec D01, prendre aussi la ligne
   `reinheit.test.js` du compte 1 (da0351a8bd).
5. **E** (`besoins/paie-jsx-n/1-lage-port-sur-n.patch`, `git am`).
6. **DOSSIER** c4631e4c39, avec la résolution du §4.
7. **F55** (`besoins/f55-signale/01-f55-signale-503600.patch`, `git am`).

## 3. Ce que la chaîne a révélé (chaque point est prouvé : rouge, puis correctif, puis vert)

- **D06 sans objet**, voir le tableau. `g6-inverse-gardes` ② a été vu rouge avec D06, et la fonction en cause, isolée par une sonde, est
  `zwilling_entscheidung_zweiter_setzen`. Le banc F49 joué sur d740 nu, sans 506205 : les 2 tests de comportement sont verts.
- **`r33-recette-pglite` ② / ④ rouges à cause de D07.**
  - Cause : la ligne 4 de l'en-tête de 506206 citait `concept:v2_…` en **commentaire**, et ② lit tout le texte des migrations.
  - Effet : 506206 comptait comme un « lecteur V2 » hors liste, et ④ tombait en cascade.
  - Le banc est vert sur d740 nu, rouge sur la chaîne (UTC et Berlin), puis vert après la reformulation
    `(Web Locks, sous sa propre clé V2)`. Le corps de la fonction et l'inverse sont inchangés.
  - **Même défaut chez le compte 1** : `20261218595600_zwilling_ereignis_frist_vorwaerts.sql:4` (dossier-c2-patchs-n @ 00702d4079).
- **E : banc d'égalité `lage-rechnen-gleich-1219`.** Ses empreintes avaient été relevées sur l'intégration (3fe2e0148c), et il est rouge
  sur n même avec E seul. Une sonde rend les 3 HTML avant et après E :
  - sur d740 seul : 0ff3863ddea2a940 / 3c2795e65b850f26 / 0ff3863ddea2a940, identiques avant et après ;
  - sur la chaîne A à D : 30968cc5ed0ed4c6 / bdc9f933ca7e7eef / 30968cc5ed0ed4c6, identiques avant et après.
  E ne change donc pas le rendu. Le patch régénéré porte les empreintes de la chaîne, et le banc passe à 5/5 en UTC et en Berlin.
- **`reinheit`** : voir la dernière ligne du tableau. Le compte 1 a déjà fait le correctif.
- **Build factice** : il faut poser les **six** `VITE_SUPABASE_*` (URL et KEY, plus `_PRODUKTION` et `_STAGING`) à `faux`. Avec seulement
  `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`, comme le dit la consigne, les hôtes réels de prod et de staging viennent de
  l'environnement du conteneur et entrent dans le bundle. Ce n'est pas un effet des patchs : le crochet de session pose bien les six.

## 4. Rouges préexistants de n et résolution `NACH_661000`

Voir `besoins/rouges-pose-n/LISEZ-MOI.md`. Résumé :
- **concept-reste-1213 ①** : la cause est 503600 (compte 2). Corrigé par DOSSIER c4631e4c39, et notre patch, équivalent, est retiré.
- **7-ereignis-start ⑥** : la cause est 20261218200000_v2_ueberwachung (compte 1, 43b0533382), qui redéfinit `zwilling_fakten_melden`
  posée par 730000. Ce n'est pas 503600. Corrigé par DOSSIER c4631e4c39.
- **Conflit DOSSIER ⑥ × F44** : les deux ajoutent un 3e élément à `NACH_661000`. Le compte 1 a ce conflit entre ses branches
  dossier-rouges-n et dossier-c2-patchs-n. **Résolution validée par la COORDINATION 2, prouvée sur la chaîne (vert en UTC et en Berlin)** :
  ```js
  const NACH_661000 = ["20261213730000_n4_zwilling_objekt_material", "20261213730700_n4_zwilling_ereignis_n3_material",
    "20261218200000_v2_ueberwachung",                     // DOSSIER
    "20261219506206_zwilling_ereignis_frist_vorwaerts"]   // 20261218595600_… chez le compte 1
  // …
  expect(NACH_661000).toHaveLength(4);   // [1] reste 730700 ; défait à rebours : F44, 200000, 730700, 730000
  ```
- **signale.test.js (F55)** : la cause est 503600 (compte 2). Rouge sur d740 nu ; patch prouvé dans `besoins/f55-signale/`.
- **ETAT-CIBLE `zwilling:chat_ereignis_1219`** (relevé par l'audit DOSSIER sur d740) : **déjà livré** par ROUGES-POSE-N
  (c2-rouges-pose-n @ 1e0ce3c49a, compris dans 85864e4dd9), selon la COORDINATION 2. Pas refait ni vérifié ici.

## 5. Audit des migrations du compte 1

Le script a été pris par `git show 6c9373a01f:scripts/migrations-pose-n/audit.mjs`, avec la même `scripts/lib/migrations-bootstrap.mjs`
à l'octet. Il a été lancé hors de la branche, avec `--rejouer` (PGlite).

| Base | Défauts | Nouvelles migrations du compte 2 |
|---|---|---|
| d740a110be | 1 : 503600 sans ETAT-CIBLE (livré ailleurs, voir §4) | — |
| chaîne A–E (sans DOSSIER ni F55, mêmes migrations) | **le même seul défaut ; la chaîne n'en ajoute aucun** | 506200, 506201, 506202, 506203, 506204, 506206 : ordre, inverse, NACH, SANS_AUCH, ETAT, KLASSE et R33 sans défaut ; au rejeu, chaque inverse rend exactement l'état d'avant |

« À trancher », inchangé entre les deux bases : `zwilling_chat_ereignis_an()` est laissée par l'inverse de 503600, et 470000 hors SANS_AUCH
(tranché par g6, voir la branche dossier-migrations-pose-n, 26de9dcd10).
L'audit ne voit pas le défaut r33 de 506206 : il retire les commentaires, alors que le banc r33 les lit.

## 6. Comparaison avec ce que le compte 1 a déjà repris

| Patch | Compte 1 | Écart |
|---|---|---|
| D01–D05 | DOSSIER da0351a8bd (pose m), renumérotés 20261218595000–595400 | **aucun** : migrations et inverses identiques à l'octet, au numéro près ; `speicher.js` identique, au numéro près dans le commentaire |
| D06 | non repris | aucun (sans objet) |
| D07 | DOSSIER 00702d4079 (pose n), 20261218595600 | **voulu** : clause posée sous la clé `fix:ereignis_frist_vorwaerts_1219`, AUS = clause de 730700. **Défaut** : commentaire r33, ligne 4 (§3) |
| C01, C02, C04–C07 | RACCORD 7cfe26673e, a47b028686, e9f1364222, dc0770de58, c9334e8903, 753ac4a57d (+ bancs 91c7ea6d83) | aucun, lignes identiques |
| C03b | RACCORD 0559ea0944 (+ banc e3cd0ff9a9) | aucun |
| C08 | DOSSIER F48 (3), dossier-r6-zwei-tabs-1218 @ 50213c418f | autre correctif (serveur), qui couvre le même banc |
| B01, B02 | dans da0351a8bd | aucun |
| B03 | dans 00702d4079 | aucun |

## 7. Bancs sur l'arbre final

L'arbre final est d740 + toute la chaîne du §2, plus les fichiers de banc cités par les LISEZ-MOI qui ne sont pas dans n :
- les copies `js-correctifs/bancs` (geld-sicht, relecture-pose-m, zugang-c1 ×2) ;
- la recette `c2-recette-pose-n-1219` et `_c2-recette-an-namen.js`.

Liste jouée (160 fichiers) :
- tous les bancs cités par les LISEZ-MOI de A, B, C, D et E ;
- `v2/dossier/__tests__` (dossier entier), `ausfuehrung/__tests__`, `lesen/innen/__tests__` et `c2-patchs-sql/*` ;
- keine-paie, `hf-ios/garde-statique`, `hf-ios/compat-ios-build-1218`, `registre-recette-1218`, `c2-recette-pose-n-1219` (`C2_ROUGE=1`) ;
- `planspiel-1215-sicherheit` ;
- `signale`.

`keine-paie-jsx-1219` n'est pas dans n, on ne peut donc pas le jouer.

**Résultat : 160 fichiers en UTC et 160 en Berlin. Les rouges sont LES MÊMES, au test près, en UTC et en
Berlin. Il y en a 17 avant `reinheit`, et 16 une fois `reinheit` (compte 1, da0351a8bd) posé : 10/10 en UTC et en Berlin. Aucun n'est
créé par la chaîne.**

Verts (UTC = Berlin), parmi d'autres :
- gardes : keine-paie 329/329 · hf-ios/garde-statique 4/4 · compat-ios-build-1218 5/5 · g6-inverse-gardes 10/10 · vertretung-pglite 24/24 ;
- chaîne et bancs des patchs : 7-ereignis-start 16/16 · concept-reste 7/7 · signale 27/27 · r33-recette 5/5 · f44 4/4 · f40-s1 4/4 ·
  c2-f50 7/7 · c2-r2 4/4 · c2-r3 3/3 · lage-rechnen-gleich 5/5 · stil-ohne-schluessel 5/5 · gefahr-gleich-angeklebt 2/2 ·
  gen-ohne-lookbehind 5/5 · geld-sicht-relecture 6/6 ;
- planspiel-1215-sicherheit (Chromium) : 9/9 en UTC et en Berlin.

Le seul `skipped` est app-pruefung-1215 (1, `it.skip` du fichier, déjà sur la pose nue).

Les 16 rouges restants, tous connus :

| Banc | Sur d740 nu | Sur la chaîne | Classe |
|---|---|---|---|
| relecture-pose-m (copie js-correctifs) | B1–B4 rouges | B6 « constat » et B6 « attendu » | **voulu** : D01 corrige B6. Le constat passe au rouge et l'`it.fails` attendu est vert : passer l'attendu en `it` et retirer le constat |
| c2-recette-pose-n-1219 (`C2_ROUGE=1`) | Lage, Wochenplan, Vergleich ×3 profils | Wochenplan ×3, constats R2/R3 | Lage et Vergleich : **rouge → vert** (B01, B02). Constats R2/R3 : **voulu** (B04). Wochenplan = R1, corrigé sur c2-recette-an 8d813bc928, hors chaîne |
| zugang-c1-1219-chromium (copie) | 3 rouges | 1 (« clé AUS · Lage voll 390 ») | C04 corrige 2 tests. Le 3e est déjà rouge sur nu (empreinte de la branche ZUGANG) |
| zeit | 1 | 1, le même | hôtes `useC2Quellen` non déclarés : corrigé sur c2-recette-an, hors chaîne |
| sicht-1218 ④ | même | même | `zwilling/echt.js` et `vergleich/echt.js` hors LAUF_LESER : préexistant |
| ecrans-echt-1218, ecrans-172-1217, warum-1218 | « App.jsx modifié » | même | base de comparaison dépassée par la pose : préexistant |
| montages-c2-1219, tafel-1219, terrain-1218, warum-fahrten-1218 | lignes d'hôte dépassées | même ; montages 6 > 4 → 7 > 5 avec E | préexistant (E ajoute 1 ligne et 1 de tolérance) |
| liste-karte-1219 | 1 | 1, le même | préexistant |
| warum-dossier-aus-1218 | 3 | 3, les mêmes | préexistant sur n : les empreintes datent de d6d256a42d. A01 le rend vert sur la pose m, pas sur n |
| ereignisse-r10-pglite (c) | 1 | 1, le même | md5 de profile/titel = 170000 : 503600 les redéfinit. Même cause que concept-reste et signale (compte 2), **non corrigé ici** |
| registre-recette-1218 | 2 | 2, les mêmes | préexistant |

Build factice de l'arbre final (les six `VITE_SUPABASE_*` à `https://faux.supabase.co` / `faux`) : 160 assets (191 fichiers),
0 hôte réel (seulement `faux.supabase.co`, plus le factice `bank.supabase.co` de la liste de blocage), 0 lookbehind dans dist.

Référence « nu » : les mêmes fichiers rejoués sur d740a110be, avec les seuls fichiers de banc ajoutés, en UTC.

## 8. BESOIN COMPTE 1

1. Appliquer la chaîne du §2. Les patchs SQL et JS sont déjà repris (§6) ; il manque seulement **E-sur-n** et **F55**.
2. `20261218595600_zwilling_ereignis_frist_vorwaerts.sql:4` : retirer `concept:v2_zwei_tabs_c2_1219` du commentaire, par exemple
   `(Web Locks, sous sa propre clé V2)`. Sinon `r33-recette-pglite` ② / ④ restent rouges.
3. Fusionner dossier-rouges-n-1218 avec dossier-c2-patchs-n-1218 : `NACH_661000` à 4 entrées, `toHaveLength(4)` (§4).
4. Ne poser ni C08 ni D06 (déjà faits par DOSSIER).
5. `signale.test.js` : patch F55 (zone planspiel1215, compte 1).
