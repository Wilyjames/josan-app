# A.chef-train.t35 — pré-qualification de wagons (lecture seule)

Base : `origin/a/train34-1112` @ **e11bc08d15** (garde 6dfaaf9adb présente).
Rôle : PRÉ-QUALIFIER uniquement. Aucun push de branche de train, aucune correction de wagon, aucune migration posée, aucun deploy.
Base wc de référence : App.jsx 22520 / styles.js 21440 / roles.js 1901 — conformes sur la base et après chaque fusion locale.
Méthode : worktree détaché jetable, `git merge-tree`, fusion locale `--no-ff` non poussée, bancs du wagon + lecteurs des fichiers touchés sous vitest avec `env -u` des quatre VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN.

## Verdicts

| # | wagon | tête | verdict | conflits | migr. | sig | wc | assets | bancs |
|---|---|---|---|---|---|---|---|---|---|
| 1a | m3/css-divers-2-1111 (W4b) | a7835f1d37 | **PRÊT** | — | — | 0 | ok | 135 | 8/8 (403) |
| 1b | m3/css-cibles-app-1111 (W7) | c7d820061b | **PRÊT** | — | — | 0 | ok | 135 | 44/44 (564) |
| 1c | m3/css-cibles-2-1111 (W5c) | ebd05f20e3 | **PRÊT** | — | — | 0 | ok | 135 | 114/114 (1220) |
| 1d | m3/css-styles-1111 | c9409578b2 | **BLOQUÉ** (levable) | 1 | — | 0 | ok | 135 | 375/376 |
| 1e | m3/css-fuhrpark-kw-1111 (W6) | 1100f249f4 | **PRÊT** | — | — | 0 | ok | 135 | 71/71 (1334) |
| 2 | a/t43-1112 | 098ec3dfe8 | **PRÊT** | — | — | 0 | ok | n/a | 32/32 (218) |
| 3 | m2/t12-1112 | fdb80d19f1 | **PRÊT** | — | — | 0 | ok | n/a | 1/1 (6) |
| 4 | m2/t17-1112 | 0ca01e469e | **PRÊT** | — | — | 0 | ok | n/a | 1/1 (7) |
| 5 | m2/fautes-serveur-1112 | 0438a1bc81 | **PRÊT** | — | — | 0 | ok | n/a | 5/5 (48) |
| 6a | m2/wagon-p050-konto-1111 | c793b72154 | **PRÊT** | — | — | 0 | ok | n/a | 1/1 (4) |
| 6b | m2/fix-p070-02-ort-1111 | 7773e4daf4 | **PRÊT** | — | — | 0 | ok | n/a | 1/1 (5) |
| 7 | m1/ba-02-477-73-1112 | 0519a771b5 | *non traité* | — | — | 0 | — | — | — |
| 8 | m2/zero-aus-02-edge-1111 | 1cc81247b3 | **PRÊT** (réserve) | — | — | 0 | ok | n/a | 104/104 (2062) |
| 9 | m3/has-invalidation-1111 | 7a9f2a8717 | *banc en cours* | — | — | 0 | ok | à venir | suite entière |
| 10 | a/t21-1112 | bb44c47b56 | **PRÊT** | — | 1 | 0 | ok | n/a | 2/2 (8) |

## Écarts de tête vs hash cité
tête du moment retenue pour la qualification.

| branche | hash cité | tête | écart |
|---|---|---|---|
| m3/css-divers-2-1111 | 09576e46d4 | a7835f1d37 | +1 |
| m3/css-cibles-app-1111 | be39682bd9 | c7d820061b | +1 |
| m3/css-cibles-2-1111 | 2027940db2 | ebd05f20e3 | +1 |
| m3/css-styles-1111 | 562023a7cc | c9409578b2 | +1 |
| m3/css-fuhrpark-kw-1111 | 2c883a5e2e | 1100f249f4 | +1 |
| m3/has-invalidation-1111 | 149ff0a1b1 | 7a9f2a8717 | +4 |

Les 9 autres branches sont exactement sur le hash cité.

## Points à traiter au montage

**m3/css-styles-1111 — seul blocage.**
Conflit `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` lignes 5-9, uniquement la ligne d'horodatage
(« Compile le 2026-11-12 08:48. » base vs « 08:27. » wagon). Fichier généré, en-tête
« ne pas editer a la main : ce fichier est un CALCUL ».
Rouge **NEUF** : `src/__tests__/v10.loi.test.js` > « v10 · C1 … ③c le document COMMITTE n'a pas derive de sa source ».
Assertion : *« Le document calcule a DERIVE de sa source (registre, ZUTEILUNG, dossiers, src) »*.
Vert 8/8 sur la base seule, rouge 3/3 après fusion, **identique en `--ours` et en `--theirs`** : le calcul
dépend de `src/styles.js`, `src/styles/maPremium.js` et `src/styles/refonte/kommunikation.js` que le wagon modifie.
Levée vérifiée : `node scripts/v10/loi/wortlaut-abdeckung.mjs` après la fusion → 8/8 vert.
C'est l'étape « artefacts refabriqués par instrument » déjà pratiquée sur la base.

**m2/zero-aus-02-edge-1111 — réserve.** 517 commits de la base lui manquent (7 propres). Fusion propre
et banc vert, mais c'est le wagon le plus exposé à un recouvrement silencieux : à monter tôt.
Les 3 fonctions edge touchées (`admin-accounts`, `backfill`, `notify`) ne sont pas déployées ici — à A seul.

**m3/has-invalidation-1111 — écart de périmètre.** À la tête du moment (7a9f2a8717, +4 commits) le wagon
**modifie déjà** `src/legacy/App.jsx` (1 ligne), alors qu'il était décrit comme n'y touchant pas.
`git apply --check PATCH-App.jsx-has-invalidation.diff` rc=0 → passe ; le reverse échoue (rc=1),
donc le patch reste à poser et ne collide pas avec cette ligne.

**a/t21-1112 — migration.** `supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql`,
conforme au numéro annoncé. Non posée.

**m2/t12-1112.** Livre `docs/schalter/sonde-etat-cible.sql` : sonde, **pas** une migration
(hors `supabase/migrations/`).

## Signatures
`co-authored|claude-session` sur `base..wagon` : **0 pour les 15 branches**. Aucun wagon bloqué de ce fait, rien à réécrire.

## Reste à faire
- Wagon 7 `m1/ba-02-477-73-1112` : non traité (statique seulement — aucun conflit, aucune migration, sig 0 ; touche AssistentFrage.jsx et PlanungsPanel.jsx, donc compte d'assets requis).
- Wagon 9 : fin du banc (suite entière) et compte d'assets.
