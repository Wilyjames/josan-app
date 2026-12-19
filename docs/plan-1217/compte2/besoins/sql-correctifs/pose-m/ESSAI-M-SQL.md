# ESSAI-M-SQL — la partie SQL de la série du compte 2 pour la pose m, d'un bloc (C2, lot I83, 19.12.2026)

Écrit par la fenêtre C2-ESSAI-M-SQL, pour la COORDINATION 2. Même méthode que `pose-l/ESSAI-L-COMPLET.md`
(branche `reprise/c2-f44-variante-l-1219` @cb26896356).

- Base : **`cff1236f3d`**, tête de `reprise/pose-1218-m` au moment de l'essai. C'est 271ee913e1 (la base de la partie JS,
  `reprise/c2-patchs-en-chaine-m-1219` @22a3ee766f) plus le bloquant A01 et deux corrections de banc. **Aucun fichier SQL
  n'a bougé** entre les deux (`git diff --stat 271ee913e1 cff1236f3d` : 4 fichiers JS / bancs).
- La partie JS (séries A, B, C, E, F) n'est **pas refaite** ici : voir `docs/plan-1217/compte2/audit/PATCHS-EN-CHAINE-M.md`.
- Tout est fait dans un arbre **jetable**. Rien n'est appliqué ailleurs que sur PGlite : ni prod ni staging, aucune clé
  `read_from` lue ni écrite en dehors des mondes de banc.

**Verdict : la partie SQL passe d'un bloc sur la pose m, sans conflit.**
- La fusion de 540300 et les 5 patchs s'appliquent.
- La chaîne des 6 migrations est réversible à l'octet, en UTC et à Berlin.
- `audit.mjs` est propre (0 défaut sur la tête d'essai).
- Bancs : un seul rouge, `7-ereignis-start-pglite` ⑥, **préexistant sur m nue**. Il est levé par le complément de banc
  **08m** (livré ici, liste seulement).
- Le build factice ne contient aucun hôte réel.

## 1. Ordre et application (ordre de PATCHS-EN-CHAINE-M, étapes 4 et 5)

| # | Étape | Source (branche @ tête) | Empreinte sha256 (12) | Sur l'arbre d'essai |
|---|---|---|---|---|
| 1 | `git merge db527c919e` (`reprise/dossier-540300-1218`, F45, `20261218540300_v2_ticks_datum_sicher`) | dossier-540300-1218 @db527c919e | — | merge OK, sans conflit |
| 2 | `sql-correctifs-m/01m-F40-S1-dossier-grund-sur-m.patch` (**01m, pas 01**) | c2-patchs-en-chaine-m-1219 @22a3ee766f | 2af6651f7d9e | `git am` OK |
| 3 | `sql-correctifs/02-F40-S2-r10-schicht-offen.patch` | c2-patchs-sql-1219 @9e19230f4c (identique sur c2-f44-variante-l-1219) | c1d9ac8a0bba | `git am` OK |
| 4 | `sql-correctifs/03-F40-S3-l2-konflikt.patch` | idem | 5fb95c10d81a | `git am` OK |
| 5 | `sql-correctifs/04-F39-B1-ueberwachung-puls.patch` | idem | f0cbb3a9c61e | `git am` OK |
| 6 | `sql-correctifs/05-F39-B2-marken-serverzeit.patch` | idem | 08d6f209a029 | `git am` OK |
| 7 | **08m** `pose-m/08m-banc-7-ereignis-nach-661000-sur-pose-m.patch` (complément de banc, ce lot) | reprise/c2-essai-m-sql-1219 | 18d53efe39f3 | `git am` OK |

- 540300 était **absent** de m (`git merge-base --is-ancestor db527c919e` : non). Il faut le fusionner avant 02 et 03
  (LISEZ-MOI SQL §1 : sinon F45 est effacé).
- 06 et 07 visent la pose n : sans objet sur m.
- Têtes jetables (non poussées) : série seule `36716d0ee0` ; série + 08m `6782d64fda`. Diff combiné de la série :
  22 fichiers, +1689 / −5.
- **Aucun fichier de paie** dans le diff. `speicher.js` touché par 01m est `src/modules/v2/dossier/speicher.js`.

## 2. Migrations : chaîne PGlite aller → inverse → aller

Banc jetable `bancs/essai-m-chaine-pglite.test.js.txt`, sur le monde complet (`_welt.js`), repris du banc de la pose l avec
`MIG` = 540300, 506200, 506201, 506202, 506203, 506204.
- Mode **prod** sur m nue `cff1236f3d` : relevé des fonctions de `public` (`pg_get_functiondef` + `proacl`) et des
  déclencheurs non internes, **un relevé par fuseau**.
- Mode **série** sur l'arbre d'essai : E1 (série posée) → les 6 inverses (506204 → … → 540300) → E0 → les 6 allers → E1'.
  Le banc vérifie aussi que le relevé de m nue a été fait dans le même fuseau que la série.

| Contrôle | UTC | Europe/Berlin |
|---|---|---|
| E0 = m nue à l'octet (3761 entrées : fonctions + ACL, déclencheurs) | ok | ok |
| E1 ≠ m nue sur **7 fonctions**, 0 déclencheur : 5 corps changés (`v2_befund_l2_ticken`, `v2_ereignisse_r10_ticken`, `v2_dossier_verbotene_schluessel`, `zwilling_ueberwachung_stand`, `v2_signal_marken_vorwaerts`) + 2 fonctions nées en 540300 (`v2_datum_oder_null(text)`, `v2_ts_oder_null(text)`), que l'inverse retire | ok | ok |
| E1' = E1 à l'octet | ok | ok |
| Code de sortie | 0 | 0 |

Série : 3001 fonctions, 762 déclencheurs.

**Piège du fuseau, revu.** Les deux relevés de m nue (UTC, Berlin) diffèrent sur exactement une entrée,
`audit_g6_funktionen_aus_spur(boolean, timestamptz, timestamptz)` : son défaut `timestamptz` est rendu dans le fuseau de la
session. La comparaison se fait donc fuseau par fuseau.

## 3. Outil du compte 1 : `scripts/migrations-pose-n/audit.mjs`

- Lu à **6c9373a01f**, copié non suivi dans l'arbre d'essai, non fusionné. Rapports complets : `bancs/audit-*.md`.

| Appel | Code | Nouvelles (hors registre de prod) | Défauts | Rejeu PGlite |
|---|---|---|---|---|
| `--base cff1236f3d --rejouer` (m nue) | **0** | 14 | 0 | 1614 migrations jouées, propre |
| `--base cff1236f3d --mit 36716d0ee0 --rejouer` | 1 | 20 | 11, **tous** « à unir à la fusion (COORD) » | 1620 jouées, propre |
| `--base 36716d0ee0 --rejouer` (l'arbre après la pose) | **0** | 20 | 0 | 1620 jouées, propre |

Les 11 « à unir à la fusion » : les lignes sont dans les patchs de la série, pas encore à la base. Elles sont attendues.

| Fichier (liste) | Entrées à unir, dans cet ordre | Place |
|---|---|---|
| `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` l.202 (`NACH`) — 6 défauts | `"20261218540300_v2_ticks_datum_sicher.sql"`, `"20261219506200_v2_dossier_grund.sql"`, `"20261219506201_v2_r10_schicht_offen_schliessen.sql"`, `"20261219506202_v2_l2_konflikt_gedeckt.sql"`, `"20261219506203_v2_ueberwachung_puls_gruppen.sql"`, `"20261219506204_v2_signal_marken_serverzeit.sql"` | juste après `"20261218540100_v2_dossier_messung.sql"` |
| `src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` l.73 (`SANS_AUCH`) — 5 défauts | `"20261218540300_v2_ticks_datum_sicher.sql"`, `"20261219506200_v2_dossier_grund.sql"`, `"20261219506201_v2_r10_schicht_offen_schliessen.sql"`, `"20261219506202_v2_l2_konflikt_gedeckt.sql"`, `"20261219506203_v2_ueberwachung_puls_gruppen.sql"` | juste après `"20261218540000_v2_dossier_wohnort.sql"` (fin de liste) |

506204 n'a pas de ligne `SANS_AUCH` dans son patch, et l'audit ne la demande pas (seul `NACH` est signalé pour lui).

Point « à trancher » (indice, pas un défaut), déjà vu en l : `20261218470000_abwesenheit_fremd_maid` redéfinit
`app_state_ma_eintrag_eigen` sans être dans `SANS_AUCH`. Le banc `g6-inverse-gardes` tranche, et il est **vert** (10/10).

## 4. Bancs

Chaque fichier est lancé seul : `npx vitest run <fichier> --maxWorkers=1`, en `TZ=UTC` puis `TZ=Europe/Berlin`, en deux
lots par un lanceur `nohup`. Le verdict est lu au code de sortie. Le détail est dans `bancs/resume-bancs.txt`.

**38 fichiers × 2 fuseaux = 76 exécutions : 74 vertes, 2 rouges** (`7-ereignis-start-pglite`, UTC et Berlin, préexistant, voir plus bas). Avec 08m : **76/76**. Aucun `skipped`, aucun fichier absent. Les tests sont identiques en UTC et à Berlin.

Liste : les bancs ajoutés par la série, les bancs qui nomment une fonction ou une migration de la série, tous les bancs de `v2/dossier` et de `v2/propagation`, plus `keine-paie`, `g6-inverse-gardes`, `vertretung-pglite`, `wache1`, `migrationen-versionen-eindeutig` et `7-ereignis-start` (pglite et file).

| Fichier | UTC | Europe/Berlin |
|---|---|---|
| `__tests__/c2-patchs-sql/f39-b1-ueberwachung-pglite.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `__tests__/c2-patchs-sql/f39-b2-marken-pglite.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `__tests__/c2-patchs-sql/f40-s2-r10-pglite.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `__tests__/c2-patchs-sql/f40-s3-l2-pglite.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `__tests__/c2-relecture-m/relecture-migrations-m-pglite.test.js` | code 0, 8 passed (8) | code 0, 8 passed (8) |
| `__tests__/n3-q2-1213/7-ereignis-start-file.test.js` | code 0, 12 passed (12) | code 0, 12 passed (12) |
| `__tests__/n3-q2-1213/7-ereignis-start-pglite.test.js` | code 1, 1 failed | 15 passed (16) | code 1, 1 failed | 15 passed (16) |
| `__tests__/umzug/d9-plan-week-pglite.test.js` | code 0, 14 passed (14) | code 0, 14 passed (14) |
| `__tests__/w4/migrationen-versionen-eindeutig.test.js` | code 0, 1 passed (1) | code 0, 1 passed (1) |
| `lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js` | code 0, 9 passed (9) | code 0, 9 passed (9) |
| `lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` | code 0, 10 passed (10) | code 0, 10 passed (10) |
| `modules/tagesbericht/__tests__/vertretung-pglite.test.js` | code 0, 24 passed (24) | code 0, 24 passed (24) |
| `modules/v2/__tests__/keine-paie.test.js` | code 0, 224 passed (224) | code 0, 224 passed (224) |
| `modules/v2/anschluss/__tests__/signal-marken-1218-pglite.test.js` | code 0, 5 passed (5) | code 0, 5 passed (5) |
| `modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx` | code 0, 15 passed (15) | code 0, 15 passed (15) |
| `modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-ansicht.test.jsx` | code 0, 7 passed (7) | code 0, 7 passed (7) |
| `modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-chromium.test.js` | code 0, 7 passed (7) | code 0, 7 passed (7) |
| `modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-pglite.test.js` | code 0, 7 passed (7) | code 0, 7 passed (7) |
| `modules/v2/dossier/__tests__/audit-g3-messung-pglite.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `modules/v2/dossier/__tests__/audit-g6-wohnort-pglite.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `modules/v2/dossier/__tests__/audit-g6-wohnort.test.js` | code 0, 2 passed (2) | code 0, 2 passed (2) |
| `modules/v2/dossier/__tests__/dossier.test.js` | code 0, 23 passed (23) | code 0, 23 passed (23) |
| `modules/v2/dossier/__tests__/entscheidung.test.js` | code 0, 12 passed (12) | code 0, 12 passed (12) |
| `modules/v2/dossier/__tests__/f40-s1-dossier-grund-pglite.test.js` | code 0, 4 passed (4) | code 0, 4 passed (4) |
| `modules/v2/dossier/__tests__/f40-s1-grund.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `modules/v2/dossier/__tests__/lesen.test.js` | code 0, 8 passed (8) | code 0, 8 passed (8) |
| `modules/v2/dossier/__tests__/reinheit.test.js` | code 0, 10 passed (10) | code 0, 10 passed (10) |
| `modules/v2/dossier/__tests__/segmente.test.js` | code 0, 16 passed (16) | code 0, 16 passed (16) |
| `modules/v2/dossier/__tests__/speicher-r6-pglite.test.js` | code 0, 5 passed (5) | code 0, 5 passed (5) |
| `modules/v2/dossier/__tests__/speicher-r6.test.js` | code 0, 10 passed (10) | code 0, 10 passed (10) |
| `modules/v2/propagation/__tests__/audit-1218.test.js` | code 0, 7 passed (7) | code 0, 7 passed (7) |
| `modules/v2/propagation/__tests__/befund-l2-pglite.test.js` | code 0, 8 passed (8) | code 0, 8 passed (8) |
| `modules/v2/propagation/__tests__/befund-l2.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `modules/v2/propagation/__tests__/ereignisse-r10-pglite.test.js` | code 0, 16 passed (16) | code 0, 16 passed (16) |
| `modules/v2/propagation/__tests__/ereignisse-r10.test.js` | code 0, 3 passed (3) | code 0, 3 passed (3) |
| `modules/v2/propagation/__tests__/erinnerung-sofort-l3-pglite.test.js` | code 0, 9 passed (9) | code 0, 9 passed (9) |
| `modules/v2/propagation/__tests__/propagation.test.js` | code 0, 30 passed (30) | code 0, 30 passed (30) |
| `modules/v2/recette/__tests__/r33-recette-pglite.test.js` | code 0, 5 passed (5) | code 0, 5 passed (5) |

### Le rouge de `7-ereignis-start-pglite` ⑥ : préexistant, levé par 08m
- Sur l'arbre d'essai (série sans 08m) : 15/16, ⑥ « refusé sous la clé AN… » tombe (55000).
- **Contre-épreuve** : le même fichier sur m nue `cff1236f3d` tombe sur le même test (15/16). Ce n'est pas un défaut de la série.
- Cause, la même qu'en l : `20261218200000_v2_ueberwachung` redéfinit `zwilling_fakten_melden` (née en 730000), et
  `NACH_661000` ne le sait pas. 506203 (patch 04) redéfinit `zwilling_ueberwachung_stand` (née en 200000) : il doit être
  défait avant 200000.
- **08m** ajoute `20261218200000_v2_ueberwachung` et `20261219506203_v2_ueberwachung_puls_gruppen` à `NACH_661000`, et la
  longueur attendue passe de 2 à 4 (`[1]` reste 730700). Aucune assertion retirée. Résultat : **16/16 en UTC et à Berlin**.
- 08m se pose **après 04** : sans 04, le filtre `existsSync` retire 506203, et la longueur 4 n'est pas atteinte.
- **Contre-épreuve ajoutée (lot I102)** : avec **200000 seul** dans `NACH_661000` (longueur 3, sans 506203), le banc est aussi
  vert sur l'arbre d'essai (16/16, UTC). Ce qui lève le rouge, c'est donc 200000 seul. 506203 n'est pas exigé par le banc ; 08m le
  garde pour défaire dans l'ordre inverse strict (506203 redéfinit `zwilling_ueberwachung_stand`, née en 200000), comme 07l en l.
  La pose n fait le choix inverse (`NACH_661000` = 730000, 730700, 200000, 595600, sans 595300), et elle est verte aussi.
  Les deux formes sont justes. Si le compte 1 préfère s'aligner sur n, 08m se réduit à 200000 et à une longueur de 3.
- Si 506206 (F44) vient un jour en m, il s'ajoute en fin de liste, comme en 07l, et la longueur passe à 5.

## 5. Build factice

Arbre d'essai (série). Les six `VITE_SUPABASE_{URL,KEY}{,_PRODUKTION,_STAGING}` et `VITE_SUPABASE_ANON_KEY` à
`https://faux.supabase.co` / `faux`, `npx vite build` dans un dossier temporaire.
- **Code 0**, **156 assets** (≤ 400).
- Hôtes `*.supabase.co` dans le bundle : `faux.supabase.co` (2) et `bank.supabase.co` (1, littéral de la garde de
  `src/supabase.js`, pas un hôte réel). **0 hôte réel** : comparé aux valeurs du conteneur, sans les afficher.
- Remarque hors SQL : un lookbehind `(?<!…)` reste dans `geteilt-spaet-*.js`, **dans une chaîne de données**
  (`planspiel1215/lesen/fiche.gen.json`), fichier non touché par la série et présent sur m nue. C'est l'objet du patch JS A03
  (`gen-lookbehind`) de PATCHS-EN-CHAINE-M, qui note 0 lookbehind avec la chaîne JS complète.

## 6. Ordre de pose recommandé pour la partie SQL de m

1. `git merge reprise/dossier-540300-1218` (db527c919e).
2. **01m**, puis 02 → 05 (`git am`).
3. **08m** (`git am`), après 04.

Cet ordre s'insère tel quel à l'étape 5 de PATCHS-EN-CHAINE-M. Les patchs JS (A, B, C, F, E) ne touchent aucun fichier de la
partie SQL.

## Règles tenues

- PGlite seulement : jamais la prod ni le staging, aucune clé `read_from` touchée hors des mondes de banc.
- Paie : aucun fichier ouvert, lu ni modifié. `keine-paie` a été lancé (vert), aucun fichier de paie n'a été lu.
- Aucune garde affaiblie : 08m n'ajoute que deux noms à une liste, et resserre la longueur attendue.
- Git : fichiers nommés un à un. Ni `add -A`, ni stash, ni `--no-verify`, ni force-push, ni PR. Commits `COMPTE2 <compte2@bus>`.
