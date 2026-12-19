# ESSAI-L-COMPLET — toute la série du compte 2 pour la pose l, d'un bloc sur la prod exacte (C2, lot I71, 19.12.2026)

Écrit par la fenêtre C2-F44-VARIANTE-L, pour la COORDINATION 2.
- Base : **`f2434b4a77`**, la prod exacte (`pose-1217-l` 975579de5c + le hotfix iOS).
- Ordre : celui de `docs/plan-1217/compte2/INDEX-BESOINS-C1.md` §1 (branche `reprise/c2-index-besoins-1219` @1b9f8572e2), avec 07l inséré après 05l, comme le demande la COORDINATION 2.
- Tout est fait dans un arbre de travail **jetable**. Rien n'est appliqué ailleurs que sur PGlite : ni prod ni staging, aucune clé `read_from` lue ni écrite en dehors des mondes de banc.

**Verdict : la série passe d'un bloc, sans conflit et sans variante.**
- Les 9 patchs s'appliquent.
- La chaîne des migrations est réversible à l'octet.
- `audit.mjs` est propre.
- 100 bancs sur 112 sont verts. Les 12 rouges sont **préexistants en prod nue** (voir §4) et ne viennent pas de la série.
- Le build factice ne contient aucun hôte réel.

## 1. Ordre et application

| # | Patch | Source (branche @ tête) | Empreinte sha256 (12) | Application sur l'arbre d'essai |
|---|---|---|---|---|
| 1 | `sql-correctifs/pose-l/04l-F39-B1-ueberwachung-puls-sur-pose-l.patch` | c2-patchs-sql-1219 @9e19230f4c | c956a217f882 | `git am` OK |
| 2 | `sql-correctifs/pose-l/05l-F39-B2-marken-serverzeit-sur-pose-l.patch` | idem | 1abc70c23d5d | `git am` OK |
| 3 | `sql-correctifs/pose-l/07l-F44-ereignis-frist-vorwaerts-sur-pose-l.patch` | c2-f44-variante-l-1219 @490aa7dac8 | ab04dba3bff3 | `git am` OK |
| 4 | `js-correctifs/01-F39-B3-betrag-text.patch` | c2-patchs-js-1219 @9822f93cfb | 816b1d20a5da | `git am` OK |
| 5 | `langue-patches/01-v2-lage-modell-zitat.patch` | c2-langue-patches-1219 @d032535807 | 86d5a13234e2 | `git apply` OK (diff simple, commité un à un) |
| 6 | `langue-patches/02-v2-ausfuehren-schnittstelle.patch` | idem | 125ec1deaa09 | `git apply` OK |
| 7 | `langue-patches/03-v2-tore-geste.patch` | idem | 017443ba6058 | `git apply` OK |
| 8 | `langue-patches/04-app-std-zitat.patch` (App.jsx) | idem | 73a227c7330d | `git apply` OK |
| 9 | `langue-patches/05-banc-rueckbau-app-sprache.patch` | idem | 136490a9608c | `git apply` OK |

Bilan :
- **0 conflit.** Tête de l'arbre d'essai : `4be991774b` (jetable, non poussée). Diff combiné : 19 fichiers, +529 / −22.
- **Aucun fichier de paie** dans le diff (`lohn*`, `woche.js`, `AbwesenheitenView.jsx`, `vertretungQuelle.js`, `lohnPruefung.js`, `docs/schalter/lohn-*`).
- Les seuls fichiers communs à deux patchs sont les listes `vertretung-pglite` (04l, 05l, 07l) et `g6-inverse-gardes` (04l, 07l). Elles s'enchaînent sans reprise, chaque patch ajoutant ses lignes après celles du précédent.

## 2. Migrations : chaîne PGlite aller → inverse → aller

Banc jetable `bancs/essai-l-chaine-pglite.test.js.txt`, joué dans l'arbre d'essai sur le monde complet (`_welt.js`) :
- État relevé :
  - toutes les fonctions de `public` (`pg_get_functiondef` + `proacl`) : 2979 ;
  - tous les déclencheurs non internes de `public` (`pg_get_triggerdef`) : 761.
- **E1** (série posée) → inverses **506206 → 506204 → 506203** → **E0** → allers **506203 → 506204 → 506206** → **E1'**.
- Résultats :

| Contrôle | UTC | Europe/Berlin |
|---|---|---|
| E0 = la prod nue (même relevé, fait sur `f2434b4a77` nu), à l'octet | ok | ok |
| E1 ≠ prod sur **exactement 3 corps** : `zwilling_ueberwachung_stand()`, `v2_signal_marken_vorwaerts()`, `zwilling_ereignis_melden(text,text,text,text,date)`. Droits et déclencheurs inchangés. | ok | ok |
| E1' = E1 à l'octet | ok | ok |

**Piège.** `audit_g6_funktionen_aus_spur(boolean, timestamptz, timestamptz)` (déjà en prod) a une valeur par défaut `timestamptz`, que
`pg_get_functiondef` rend dans le fuseau de la session.
- Il faut comparer un relevé UTC à un relevé UTC, et un relevé Berlin à un relevé Berlin.
- Un relevé de prod fait en Berlin, comparé à E0 en UTC, donnait 1 écart, sur cette fonction seulement. Ce faux rouge a été vu, puis corrigé par la comparaison fuseau par fuseau.

## 3. Outil du compte 1 : `scripts/migrations-pose-n/audit.mjs`

- Lu à `reprise/dossier-migrations-pose-n-1218` @**6c9373a01f**. Copié non suivi dans l'arbre d'essai, **non fusionné**. La branche a avancé depuis (26de9dcd10, un commit de docs).
- Les rapports complets sont dans `bancs/audit-*.md` :

| Appel | Code | Nouvelles migrations (hors registre de prod, dernière 20261218160000) | Défauts | Rejeu PGlite (inverse de chaque migration dans une transaction annulée) |
|---|---|---|---|---|
| `--base f2434b4a77 --rejouer` (l'appel du brief : la prod nue) | 0 | 6 (170000 → 531000, déjà en prod mais absentes du registre) | 0 | 1606 migrations jouées, propre |
| `--base f2434b4a77 --mit 4be991774b --rejouer` | 1 | 9 (+ 506203, 506204, 506206) | 5, **tous** « à unir à la fusion » : les lignes `NACH` et `SANS_AUCH` sont dans la série, pas encore à la base. C'est attendu, et ce n'est pas un défaut de propriétaire. | 1609 migrations jouées, propre |
| `--base 4be991774b --rejouer` (l'arbre tel qu'il sera après la pose) | **0** | 9 | **0** | 1609 migrations jouées, propre |

Point « à trancher » (indice, pas un défaut) : l'outil remarque que `20261218470000_abwesenheit_fremd_maid` (déjà en prod) redéfinit
`app_state_ma_eintrag_eigen` sans être dans `SANS_AUCH`. Le banc `g6-inverse-gardes` tranche, et il est **vert** (10/10).

## 4. Bancs

Chaque fichier est lancé seul : `npx vitest run <fichier> --maxWorkers=1`, une fois en `TZ=UTC`, une fois en `TZ=Europe/Berlin`. Le verdict est lu au code de sortie.
Résultat : **56 fichiers × 2 = 112 exécutions : 100 vertes, 12 rouges** (6 fichiers × 2 fuseaux, tous préexistants).

| Patch | Bancs (tests, identiques en UTC et en Berlin) |
|---|---|
| 04l | `f39-b1-ueberwachung-pglite` 3/3 · `ueberwachung-r8-pglite` 7/7 · `ueberwachung-r8-ansicht` 7/7 · `ueberwachung-r8-chromium` 7/7 |
| 05l | `f39-b2-marken-pglite` 3/3 · `signal-marken-1218-pglite` 5/5 · `signal-zustaende-1218` 15/15 |
| 07l | `f44-ereignis-frist-pglite` 5/5 · **`zwei-tabs-c2-server-1219-pglite`** (rejoué en l, `bancs/zwei-tabs-c2-server-1219-pglite-sur-pose-l.test.js.txt`) : 3 verts, dont les 2 « BESOIN » passés en `it`, plus 1 « constat » attendu en échec · `n3-q2-1213/7-ereignis-start-pglite` 16/16 · `7-ereignis-start-file` 12/12 · `material-objekt-1213-pglite` 7/7 · `material-objekt-730700-pglite` 6/6 |
| listes communes aux SQL | `vertretung-pglite` 24/24 · `g6-inverse-gardes-1204-pglite` 10/10 · `wache1-jede-tabelle-sagt-ihre-klasse` 9/9 · `w4/migrationen-versionen-eindeutig` 1/1 |
| js-01 | **`geld-sicht-relecture`** (copie `js-correctifs/bancs/…txt` → `src/__tests__/c2-relecture-pose-l/`, version `it`) : 6/6 · `geld-sicht-1218` 4/4 · `sicht-1218` 17/17 · `sicht-ohne-lookbehind-1218` 2/2 · `design.klassen-existieren` 7/7 |
| lg-01 | `lage-voll-1218` 17/17 · `lage-voll-1218-chromium` 8/8 · `libellen-1218` 16/16 |
| lg-02 | `v2/ausfuehrung/ausfuehren` 9/9 · `autopilot-ressourcen-1214-ausfuehren` 4/4 · `lib/vernetzung/ausfuehrer-v5` 11/11 |
| lg-03 | `tore` 15/15 · `tore-ln-vernetzung-1218` 5/5 · `zulaessigkeit` 18/18 · `zulaessigkeit-ln-vernetzung-1218` 7/7 |
| lg-04 (App.jsx) | `regelung-rendu-browser` 22/22 · `plan-fusion-kasten-felder` 5/5 · `hf-texte-1214/hf-texte` 30/30 · `garde-epingles` 11/11 · `lauf4/gardien-textes-figes-pglite` 6/6 · `mobil-b/paie-octets` 11/11 · `faute-t27-1` 3/3 · `dark-inline-styles` 5/5 · `k-audit-fix-schalter` 15/15 · `aud-appjsx-queue` 13/13 · `flex-zeilen.sweep` 14/14 |
| lg-05 | **rouge préexistant** sur un seul test par fichier : `einsatz-ruhig-1215` 8/9 · `gewohnheit-ruhig-1215` 9/10 · `chiffres-einsatz-1215` 19/20 · `hotfix-wochenplan-1215` 14/15 · `uhrzeit-lesen-1215` 12/13 · `lager-zuordnen-1215` 25/26 (voir plus bas) |
| demandés en plus | `v2/keine-paie` 194/194 · hf-ios : `garde-statique` 3/3, `regex-ohne-lookbehind` 16/16, `zahl-h-ohne-lookbehind` 4/4, `kompat-polyfills` 9/9, `foto-canvas` 4/4, `zahl-komma-material` 4/4 |

`grep -E 'failed|skipped|:: *$'` sur les 112 sorties : seulement les 12 sorties des six fichiers -1215 ci-dessous.

**Les 12 rouges (lg-05), préexistants en prod nue. Ce n'est pas un défaut de la série.**
- Dans chacun des six fichiers, un seul test tombe : la garde « fichiers épinglés / lignes complétées » (⑤).
- Le fichier en cause est toujours **`src/styles.js`** (`expected '2\t2\tsrc/styles.js' to be ''`, ou bien « nombre de lignes de la base »).
- Ces six fichiers comparent le dépôt à leur commit de base du 15.12. Or `src/styles.js` a été changé après, dans la prod : `4d335bf1ec`, « raccord klassen : .ma-name-feld… ».
- **Contre-épreuve** : les six fichiers, lancés sur `f2434b4a77` **nu**, échouent sur le même test, pour la même raison.
- Aucun patch de la série ne touche `src/styles.js`.
- La partie App.jsx de ces gardes, celle que lg-05 sert à défaire (les 10 lignes de langue), passe : aucune assertion en échec ne nomme `src/legacy/App.jsx`. Le mot n'apparaît que dans le titre du test d'`uhrzeit-lesen`, et toutes les assertions nomment `src/styles.js`.
- Le LISEZ-MOI des patchs de langue les donnait verts sur la **pose m**. Leur base y est sans doute différente : la prod l a ce rouge sans patch.
- **BESOIN COMPTE 1** : ajouter `src/styles.js` (4d335bf1ec) aux fichiers déjà touchés de ces six gardes de la pose l, ou les classer. C'est hors du périmètre du compte 2 : ces bancs appartiennent à leurs lots de 12.15.

Bancs de langue cités par `LANGUE-PATCHES.md` mais **absents de la pose l** (ils n'existent qu'en pose m) :
- `lage-kopf-details-1218` ;
- `bedingungen-libell-1218` ;
- `quellen-montage-1218-chromium` ;
- `hf-ios/lookbehind-gleich-1218` ;
- `schutz-16-5-1218`.

Ils ne sont pas joués ici, faute de fichier.

## 5. Build factice

Arbre d'essai complet (9 patchs). Les six variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, `VITE_SUPABASE_URL_PRODUKTION`,
`VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_STAGING` et `VITE_SUPABASE_KEY_STAGING` sont à `https://faux.supabase.co` / `faux`.

- `npx vite build` : **code 0**, **142 assets** (≤ 400).
- Hôtes `*.supabase.co` dans `dist/` : `faux.supabase.co` (2), plus `bank.supabase.co` (1), un littéral de la garde `keinRueckfallAufProduktion` de `src/supabase.js`, qui n'est pas un hôte du projet.
- **0 hôte réel** : comparé aux valeurs du conteneur, sans les afficher.
- La langue est bien dans le bundle : « Schnittstelle des » se trouve dans `geteilt-*.js` ; l'ancien « Keine Tür des Moduls » n'y est plus.

## 6. Conflits et variantes

- **Aucun conflit, aucune variante nécessaire.** La seule variante de la série, 07l, avait déjà été faite (lot I62).
- Ordre de pose recommandé, inchangé : 04l → 05l → 07l (sur **décision du compte 1** : changement sans clé, voir `07l-DECISION-COMPTE-1.md`) → js-01 → lg-01 → lg-02 → lg-03 → lg-04 + lg-05 (ensemble).
- 07l peut être retiré de la série sans rien changer aux autres patchs.
  - Ses lignes de liste viennent **après** celles de 04l et 05l, et aucun autre patch n'en dépend.
  - Sans 07l, `7-ereignis-start-pglite` ⑥ reste le rouge préexistant de la prod (voir `07l-DECISION-COMPTE-1.md`).

## Règles tenues

- PGlite seulement : jamais la prod ni le staging. Aucune clé `read_from` touchée hors des mondes de banc.
- Paie : aucun fichier ouvert, lu ni modifié. Le banc `mobil-b/paie-octets`, qui vérifie que la paie est intacte, a été lancé, mais aucun fichier de paie n'a été lu.
- Aucune porte de droits redéfinie : la chaîne prouve des droits identiques à l'octet.
- Git : fichiers nommés un à un. Ni `add -A`, ni stash, ni `--no-verify`, ni force-push, ni PR. Commit `COMPTE2 <compte2@bus>`.
