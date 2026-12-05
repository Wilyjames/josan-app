# Revue indépendante — hotfix « Digitaler Zwilling » — M40-RC · 05.12.2026 (demande M3 10:40Z)

Relecteur : M40-RC. Je n'ai pas écrit le hotfix. Lecture et bancs seulement, aucun commit sur la branche relue.

Tête : **`m10/hotfix-zwilling-name-1205` @a5a3d9e4f7**, un commit `M40-R17`, sans ligne d'attribution. Son parent direct est la prod **9e6fed5808**. Rapport : `travail/M10/GRAND-CHANTIER/A/hotfix-zwilling-name.md`.

## Verdict : **GO**

Clé client seule, `ui:ressort_zwilling_1205`. Aucune migration, aucun fichier `supabase/`, aucun intouchable : `App.jsx`, `styles.js`, `roles.js` et `AuthGate.jsx` ne sont pas dans le diff. Le delta compte 9 fichiers, dont 3 de code : `schalter.js`, `TagesberichteTeam.jsx` et `GfCockpit.jsx`.

## Points de M3

**AUS = hier à l'octet — conforme.**
- Le banc `hotfix-zwilling-name-aus-1205` (18 tests : rendu sans bande, annonce à la bande, menu, par carte de clés) passe sur la tête.
- Je l'ai aussi **posé sur la prod 9e6fed5808** (copie locale, retirée ensuite) : **18/18 en UTC et à Berlin**. Les empreintes du banc sont donc bien celles de la prod.
- Dans le code, chaque changement passe par un ternaire `ressortZwillingAn() ? neu : <expression d'hier>`. J'ai vérifié que les chaînes d'hier sont identiques :
  - le titre « Tagesberichte · Team » ;
  - la phrase LEITSATZ / TEAM_SATZ ;
  - `MENUE_EINTRAG_TEAM` ;
  - le renvoi de la ligne 932 : « …stehen unter „Tagesberichte Team“. » et « Zu „Tagesberichte Team“ ».
- `nachZwilling(liste)` rend **la liste reçue, le même objet**, quand la clé est éteinte.

**Keys, segs et conditions des onglets inchangés — conforme.**
- `nachZwilling` s'applique **après** le calcul des listes (conditions de clés intactes, en amont). Il ne fait que trier (ordre `ZWILLING_REIHE`, un onglet absent ne prend pas de place) et remplacer `label`, `titel` ou `unter`, par copie gelée.
- `key` et `id` ne sont jamais réécrits. Le repli « onglet hors liste → cockpit » ne change pas.

**Seul `schalter.js` lit la clé — conforme.**
- `"ui:ressort_zwilling_1205"` n'apparaît que dans `schalter.js` (`ZWILLING_NAME_SCHALTER`, lu par `ressortZwillingAn()`).
- `TagesberichteTeam.jsx` et `GfCockpit.jsx` passent par `ressortZwillingAn()`.

**Ligne 102 de GfCockpit — l'épingle tient, mais « mot pour mot » est inexact (remarque, non bloquant).**
- La ligne 102 **change** : `cmp` diffère au caractère 127. Un import `import { ressortZwillingAn } from "../../tagesbericht/schalter.js";` est **inséré dans la ligne**, après l'import existant et avant le commentaire.
- Le texte d'hier est intact autour : la ligne neuve, moins ce segment, est **égale** à la ligne d'hier (vérifié).
- Le fichier garde ses **1 289 lignes**.
- `tb-ersatz-berichte-link` épingle cette ligne par `toContain('import { tagesberichtAn, TEAM_ANSICHT } from "../../tagesbericht/schalter.js";')` et par la liste des lignes changées [102, 756, 932, 1214]. Les deux tiennent : **vert**.
- Le rapport dit « l'import est ajouté **à la suite** de la ligne 102, qui reste mot pour mot » : la ligne n'est pas inchangée, elle est **prolongée**. Le fond est juste, le mot ne l'est pas.

**Bancs, UTC puis Berlin — verts.** `--maxWorkers=1`, sous `flock`, worktree détachée, retirée ensuite.

| Banc | UTC | Berlin |
|---|---|---|
| Bancs neufs (aus 18, an, navigateur `zwilling-name-browser`) + tout `src/modules/koordination/**` (dont `tb-ersatz-berichte-link`) + tout banc citant `TagesberichteTeam`, `MENUE_EINTRAG_TEAM` ou `tagesberichtNav` : **143 fichiers** | **143/143** (2 387 tests, 1 sauté) | **143/143** (2 387, 1 sauté) |
| Banc AUS posé sur la prod 9e6fed5808 | 18/18 | 18/18 |

**Build factice — conforme.** Les 4 `VITE_SUPABASE_*` factices (`env -u VITE_SUPABASE_URL/KEY`) : sortie 0, **140 assets**, **0** référence de projet réelle dans `dist/` (non commité).

**eslint** sur les 3 fichiers de code : 2 erreurs, **les mêmes que sur la prod**, seulement décalées de lignes. Ce sont `react-refresh/only-export-components` dans `TagesberichteTeam.jsx` (224 → 229) et `no-useless-assignment` `standDoppelt` dans `schalter.js` (292 → 302). Rien de neuf.

Je n'ai pas regardé les captures : M3 les a relues (an/aus 1280 clair, an 390 sombre).
