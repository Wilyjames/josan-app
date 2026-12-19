# Scripts et bancs sans paie — garde de paie (C, 19.12.2026)

Ordres COORD : 06:52Z (aucun outil ne lit la paie), 07:06Z (relevé SANS paie, (a)), 07:14Z (migrations de paie), 07:16Z (81 migrations
au nom contenant `lohn`), 07:27Z (magie d'exclusion, NODE_OPTIONS), 07:38Z (paie CACHÉE aux parcours), 07:40Z (bouchon vite),
08:00Z (règle commune), 08:05Z (mode `laden`).

## 1. Les règles

### 1.1 Ce qui est de la paie (par le NOM, jamais par le contenu)

- **Code de paie** — `PAIE_REGEL` (`scripts/paie-garde.mjs`, insensible à la casse) : `lohn*`, `lohnsaetze*`, `src/lib/lohn*`,
  `src/modules/lohn/**`, `AbwesenheitenView.jsx`, `woche.js`, `vertretungQuelle.js`, `lohnPruefung.js`, `maLohnSicht.js`
  (`docs/schalter/lohn-*` compris).
- **Migration de paie** — `MIGRATION_PAIE` : un fichier de `supabase/migrations/` ou de `supabase/rollback/` dont le nom CONTIENT
  `lohn` (79 migrations + 2 inverses aujourd'hui).

### 1.2 Migrations de paie (décisions 07:14Z et 07:16Z)

1. **Interdit** : les afficher ou les lire depuis une fenêtre (cat, grep avec sortie, `git show`, diff affiché, extrait dans un
   journal ou un rapport).
2. **Autorisé**, à condition qu'aucun contenu ne sorte : les traiter mécaniquement (application dans un monde PGlite pour bâtir le
   schéma, chaîne inverse de `migrations-pose-n/audit.mjs --rejouer`, sommes de contrôle). Seul `anwendenOhneLesen`
   (`scripts/paie-garde.mjs`) peut aller chercher leur texte, et il l'envoie au moteur sans le garder.
3. **Bancs PGlite** : appliquer une migration de paie pour bâtir le schéma n'est pas la lire. Trois conditions :
   - aucun banc ne lit, n'affiche ni n'affirme le TEXTE d'une migration de paie ;
   - aucun banc ne fait de SELECT sur des données de paie pour les afficher ;
   - aucune sortie ni aucun journal de banc ne contient de SQL de paie.

### 1.3 Règle commune 08:00Z

Il est interdit d'ouvrir, de lire, d'afficher ou d'asserter un fichier de paie, et de lancer directement un module de paie pour
voir ce qu'il produit. Il est toléré que la paie s'exécute en passant quand un banc ou un script charge l'app (backendFlag,
supabase, build, boot-bank) : c'est le mode `laden` du surveillant.

## 2. Les gardes

| Garde | Fichier | Effet |
|---|---|---|
| fs d'un script | `gardeFs(fs)`, `scripts/paie-garde.mjs` | Un listage ne montre aucune entrée de paie, `existsSync` la dit absente, une lecture nommée lève. |
| import d'un script | `importOhnePaie(url)` + `scripts/paie-garde.hooks.mjs` | Un module de paie importé par l'app devient un bouchon (noms déclarés par l'importeur) ; un appel lève « paie non chargée ». |
| surveillant | `node --import ./scripts/paie-garde.wache.mjs <script>` | Toute lecture de paie lève, quel que soit le module. git cat-file/show/grep/diff/log -p/blame et grep/rg visant la paie sont refusés. La sortie d'un grep ou d'un diff qui vient de la paie lève. Les processus fils node héritent du surveillant (NODE_OPTIONS). Toute magie d'exclusion (`:(exclude…)`, `:!`, `:^`) est acceptée. |
| mode `laden` | `PAIE_GARDE_MODUS=laden` | Le CHARGEUR de modules de node (pile `node:internal/modules/esm`, `cjs`) et la transformation de vite/vitest (`node_modules/vite`, `vitest`, `@vitest/*`) peuvent ouvrir la paie ; c'est compté (« N fichier(s) de paie chargé(s) »). Une lecture explicite reste refusée. |
| suite vitest | `src/__tests__/setup-paie-wache.mjs` (setupFiles) | Un parcours (readdir, readdirSync, sortie de git ls-files / ls-tree / grep non ciblé) ne voit pas la paie. `existsSync` dit vrai sur le nom (les gardes d'import voient le fichier). Une lecture nommée lève, et le banc rougit en afterAll même s'il a avalé l'erreur. Un banc qui EST de la paie voit tout. |
| suite vitest, chargement | `scripts/paie-garde.vite.mjs` (plugins, sous VITEST seulement) | **Bouchon opt-in ; par défaut transitif toléré (décision COORD 09:00Z)** : sans `PAIE_BOUCHON`, vite charge la paie en passant, et aucun banc n'en lit, n'en affiche ni n'en asserte le contenu (garde fs ci-dessus). Avec `PAIE_BOUCHON=an` : un module de paie importé hors paie devient un bouchon, jamais lu : `""` pour une feuille de style, sinon une fonction NEUTRE (rend `undefined`). Elle ne lève pas, parce que l'app appelle des setters de paie AU CHARGEMENT (`src/data/backendFlag.js:413`, `lohnEntscheideQuelle(schalterAn)`…) ; `PAIE_BOUCHON=streng` rend la version qui lève. Identifiant stable, donc `vi.mock` reste juste. La paie entre elle reste intacte. Le build n'est pas touché. Avec ce bouchon, vite ne lit jamais la paie pour un banc hors paie, même sous le surveillant hérité (vérifié : `ueberwachung-r8-ansicht` 7/7, défaut comme `laden`, 0 paie lue). |

Sentinelles : `src/__tests__/paie-wache.test.js` (6) et `src/__tests__/paie-wache-laden.test.js` (2).

Autre outil corrigé : `docs/plan-1217/outils/audit-cles.mjs` (I154m de RACCORD, patch appliqué tel quel ; `AUDIT-CLES-C.md` régénéré sous surveillant).

Limites connues :

- le surveillant ne voit pas un fichier lu par un programme autre que git, grep ou rg ;
- un blob donné à `git cat-file --batch` n'est reconnu que si un `ls-tree` du même processus l'a nommé.

## 3. Script par script

### `scripts/v10/lauf4/liens.mjs` (+ `gate-sweep.mjs`, `liens-format.mjs`, `g8-bildschirm-je-tuer.mjs`) — (a), relevé SANS paie

Le relevé est fait sans paie : `gardeFs`, `roles.js` importé sans paie, 0 paie lue sous le surveillant.

- **Portes de paie** : les 43 portes d'écriture du Gate Sweep dont le fichier est de la paie ne sont ni relevées ni comptées comme
  manquantes. Elles sont NOMMÉES dans `quellen.gateSweep.horsReleve.portes`. Le banc `lauf4/liens.test.js` ④ exige que cette liste
  soit exactement l'ensemble des portes de paie.
- **Documents** : une entrée de DATA-LINEAGE, IMPACT-GRAPH ou EVENT-EFFECT qui nomme une porte ou un fichier de paie n'est plus
  « rayée » (la preuve « 0 occurrence dans src/ » était fausse). Elle passe dans `quellen.gateSweep.horsReleve.documents`, comptée
  dans `quellen.documents.horsReleve` (banc ⑥).
- **Table de jeu** (`--plan`) : une porte de paie citée par un geste n'est plus « inconnue » ; elle va dans `quellen.horsReleve.portes`
  de LIENS-PLAN (66 portes ; les « inconnues » reviennent à 54).

Écarts mesurés à 08c8ed7121, entre le registre posé (avec paie) et le relevé sans paie :

| Grandeur | Avec paie | Sans paie |
|---|---|---|
| portes d'écriture | 621 | 578 (43 de paie hors relevé) |
| liens | 7428 | 6865 |
| liens retirés | — | 563, TOUS écrits par une porte de paie ou touchant un fichier de paie |
| liens ajoutés | — | 0 |
| lecteurs | 451 585 | 405 832 |
| sitesNonResolus | 134 | 161 (appels vers la paie, que le relevé ne suit plus) |
| fonctionsSansAmont / SansAval | 299 / 269 | 318 / 302 |
| liensSansEcran | 553 | 498 |

Écarts INDIRECTS sur des liens hors paie, qui gardent leur id (cause : un chemin ou un écran qui passe par la paie) :

| Champ | Écarts |
|---|---|
| `lecteurs` retirés / ajoutés | 4136 / 4633 (même lecteur, profils recalculés sans les écrans de paie) |
| `ecrivain.profile` retirés | 252 (profil « lohn » et ceux que seul un écran de paie donnait) |
| `seitenAbdeckung` retirés / ajoutés / changés | 273 / 46 / 153 |
| `provenance` « code et document » → « code seul » | 79 |
| `documents` | 13 changés, 3 retirés |
| `ecrivain.via` retirés / ajoutés | 4 / 18 (chemin par `verlauf/lohnMaske.js`) |

Bancs : `lauf4/liens.test.js` 11/11 (UTC), `liens-format`, `bilan`, `deckung-plan`, `ancres-imports-je-zeile`, `ext21/liens-rename`,
`qcm-f8`, `seiten-abdeckung`, `qcm-w1k-3` verts.

### `scripts/migrations-pose-n/audit.mjs` — PROPRE

- Les migrations de paie sont écartées par NOM avant tout `cat-file`. Ligne « Hors relevé : 79 migrations de paie et 2 inverses ».
- Statique : rapport identique, à cette ligne près.
- `--rejouer` : elles sont appliquées sans être lues (1639 jouées, 0 défaut). L'échec de l'une d'elles ne rend que son nom.

### `scripts/ablaeufe-1216/code-scannen.mjs`, `scripts/w4/rechte-saat.mjs`, `scripts/demo/namen-ersetzen.mjs` — neutres

Sortie identique à l'octet, 0 paie lue. Preuve : garde complète, comparée aux seuls bouchons.

### `scripts/vernetzung/pont-bauen.mjs` — PROPRE, à jour

Sa propre règle de paie ignorait la casse (`LohnAusgleichHinweis.jsx` était lu). Il prend maintenant `istPaie`. `--check` : « pont : à
jour », 0 paie lue.

### `scripts/netz-kern-generieren.mjs`, `scripts/zwilling/faehigkeiten-liste.mjs` — mode `laden`

Ils exécutent la paie au chargement (signalRegister → lohnEntscheideQuelle) : c'est le cas toléré « en passant » (08:00Z).

- Leur code n'est pas modifié.
- Ils se lancent avec `PAIE_GARDE_MODUS=laden node --import ./scripts/paie-garde.wache.mjs …`.
- netz-kern `--pruefen` rc=0 (34 fichiers chargés par le chargeur, 0 lu) ; faehigkeiten `--check` « aktuell » (3 chargés, 0 lu).

### `scripts/v10/lauf4/kontrollen.mjs` (+ `code-anker.mjs`, `basis-tabelle.mjs`), `scripts/v10/lauf4/leser-anker.mjs` — garde posée, sortie à trancher

`gardeFs` est posé, ainsi que `roles.js` importé sans paie. Ils tournent avec `PAIE_GARDE_MODUS=laden`, 0 paie lue.

- **kontrollen `--pruefen`** : « 8 fichier(s) à régénérer ».
- **leser-anker `--pruefen`** : 23 fautes, dont 14 noms `lohn-*` (ancres des écrans de paie, invisibles) ; les 9 autres
  (`kondition.*`, `vorschuss-summe-abgezogen`, `bk-fehler`) ne sont pas départagés.

Pour séparer la part de paie de la péremption, il faudrait faire tourner ces outils AVEC la paie : c'est interdit. À trancher.

### `scripts/v10/lauf4/app-struktur-4.mjs`, `scripts/echtzeit-karte.mjs` — garde posée, fichiers committés périmés

0 paie lue. `APP-STRUKTUR-LAUF-4.json` date du 12.11. Pour `echtzeitKarte.js` : instantané « 0 paie lue » de RACCORD I154j (patch c),
à reprendre.

## 4. Bancs corrigés (paie écartée par nom AVANT la lecture, aucune ligne ajoutée)

| Banc | Avant | Après |
|---|---|---|
| `src/modules/v2/zeit/__tests__/zeit.test.js` | rouge sous la garde (lisait LohnAusgleichHinweis.jsx) | 33/33 |
| `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js` | rouge sous la garde | 10/10 (tête cccac14518) |
| `src/modules/planspiel1215/__tests__/planspiel-1215-garde/garde-serveur.test.js` | lisait les 79 migrations de paie | 1560/1639 migrations lues, 8/8 |
| `src/__tests__/lauf4/liens.test.js` | — | ④ et ⑦ sans les portes de paie, mais ④ exige qu'elles soient TOUTES nommées hors relevé ; ⑥ compte `horsReleve` ; 11/11 |
| `src/__tests__/eventlog-direkt-garde.test.js` | ses listes nomment 3 sondes au nom de paie (`scripts/v10/schirm/proben/be/lohn-1.mjs`, `lohn-4.mjs`, `lohn-bord-taux-virgule.schirm.mjs`), cachées et donc « en trop » | les sondes de paie sont écartées des contrôles par `istPaie` (ni lues ni comptées) |
| `src/__tests__/perf/ma-weg-direkt.test.js` | la Hülle d'App.jsx suivait les imports jusque dans la paie et la lisait | la Hülle ne suit pas un fichier de paie ; 2/3, le rouge ① est ANTÉRIEUR et sans lien (2 barrels V2 dans la Hülle : `v2/kern/index.js`, `v2/anschluss/juges/index.js`) |
| `src/__tests__/seiten-abdeckung.test.js` | ne se chargeait pas avec un bouchon qui lève (backendFlag) | 39/39 avec le bouchon neutre |

Lacune déclarée de ces corrections : un fichier de paie qui importerait V2 (zeit, lot6), ou une migration de paie qui ajouterait une
fonction du Planspiel (garde-serveur), n'est plus vu.

## 5. Rouges laissés par la garde (non bloquants, décision COORD 09:02Z)

Le bouchon vite NEUTRE reste actif par défaut (la garde n'est pas allégée). Classement à 1219c :

| Cause | Bancs |
|---|---|
| **rouge-garde, cause = bouchon** (du code hors paie consomme au chargement une donnée exportée par la paie) | tutorial-moteur-monde-chapitres, vernetzung/pont, hf17/ln-nur-auf-wunsch, chiffres-einsatz-1215 ; bugs947/l07/L07-FICHES-monat, lauf4/audit-0911-glocke, banc-kraftstoff-erinnern-zweites-onglet, gs0-d1, gs0-d2-les-deux-portes, gs0-d2-une-annotation, lesung-portes, m4-rejeu, rueckweg-im-passage, sim5-unterkunft-el-prime ; lauf4/imports-pass, s2-zeitbefund, kontrollen ⑤ (darfSchreiben → kontoProfile), qcm-b6-drehbuch-vier-augen, t10-gs-rueckweg |
| **rouge-garde, cause = paie cachée** (ce qui ne vit que dans la paie n'est plus vu) | lauf4/woche3 ⑩ (ancres kondition.*, lohn.*, vorschuss-* des écrans de paie) |
| **paie – non exécutable hors propriétaire** (le banc ne prouve rien sans ouvrir la paie ; pas corrigé, COORD 09:16Z (2)) | lauf4/anc-decision-c-ankerquelle-testid (lit LohnabzuegeTab.jsx, BueroKalender.jsx, LohnBereich.jsx) ; lauf4/gs0-d2-l-homme-nomme-en-prose-sous-le-mauvais-champ (banc de paie, liste RECETTE) |
| **rouge ANTÉRIEUR, sans lien** (rouge aussi sur acc4708ade sans garde) | perf/ma-weg-direkt ① (barrels V2 : 5f7329c9d2 signaleTor.js:12, 3e6990b171 maEcht.js:10) ; lauf4/leser-anker-poser ⑬ (artefact périmé : compteurs d'ancres ; non regénéré sous la garde) |

Lectures nommées corrigées (paie écartée avant lecture, comptée hors relevé) : `scripts/v10/lauf4/torort.mjs` (art « paie »),
`lauf4/kontrollen.test.js` ⑦, `lauf4/woche3.test.js` ⑨.

Réglés sans relâcher la garde :
- `scripts/c2-paie/graphe.mjs` : la garde tait les noms de paie dans `git ls-tree` ; l'existence d'un fichier de paie dans la base se lit
  par son NOM (`git rev-parse -q --verify ref:chemin`), le contenu n'est jamais lu → paie-garde-graphe-1219 9/9 (27 faux « import nouveau » disparus).
- `v2/pilot/pilot-1218` (COORD 09:16Z (b)) : la présence de paie sous src/ se prouve par `existsSync` sur des noms connus (woche.js,
  src/modules/lohn) ; la contre-épreuve PAIE_AUSSCHLUSS est gardée → 17/17.
- `lauf4/leser-anker`, `-tragen`, `-uebertragen` (COORD 09:16Z (3)) : l'ancre lohn-abzuege-vorschuss (lue « vorschuss-summe-abgezogen »)
  est exclue PAR SON NOM, commentaire « preuve dans la paie, non vérifiable – décision COORD 09:16Z » ; rien n'est figé dans un instantané.

## 6. Audit des bancs (en cours)

Sous la garde qui LÈVE, à a2b2f83018 : 2477 bancs candidats, triés statiquement (ils parcourent des dossiers, lancent git ou grep,
lisent un nom de paie, ou importent `scripts/`).

- Premier paquet : 30 bancs sur 150 lisaient la paie, presque tous par leur propre parcours de `src/`.
- Avec la garde qui CACHE (07:38Z), ces parcours sautent la paie.
- Restent à lister : les bancs qui NOMMENT un fichier de paie, et ceux dont le résultat dépend de la paie. La liste complète
  suivra en 2e PRÊT.
