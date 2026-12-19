# V6-QUALIFIER — qualifier V6-3 (dans l'app construite) et préparer V6-1 (lot interne I88, compte 2, 19.12.2026)

Suite de `RELECTURE-VAGUE6.md`, sur la même branche `reprise/c2-relecture-vague6-1219`.

## (1) V6-3 `init_storage is not a function` — verdict : **le BANC est cassé, pas l'APP**

Tête testée : pose n `origin/reprise/pose-1218-n-essai` @ **c66236039a**. Elle contient n° 77 (0bc4298ac0) et n° 47 (`merge-base --is-ancestor`).

Méthode (celle d'ESSAI-N-PLUS pour `init_logic`) :
1. Build factice dans un worktree jetable : `npx vite build`, toutes les `VITE_SUPABASE_*` à `https://faux.supabase.co` / `faux`.
   Résultat : **144 morceaux JS, 0 hôte réel** (`grep` sur dist : seul `faux.supabase.co`).
2. Le dossier `dist` est servi par un petit serveur local. Chromium l'ouvre sous le nom **`staging.josan.test`**
   (`--host-resolver-rules`), avec les requêtes Supabase coupées. Titre affiché : « [TEST] JOSAN Cockpit — Einsatzplanung ».
3. Démarrage : **0 pageerror** (attente « load » + 4 s).
4. `import()` de **chaque** morceau de `dist/assets` (143, sans le worker pdf), dont `tagesbericht-*.js` qui porte
   `EntscheidungAnlegen` : **0 erreur d'import, 0 pageerror**.

Pourquoi le banc rougit : `entscheidung-anlegen-a2-chromium.test.js` emballe sa scène avec `buendeln`
(`src/__tests__/mod-gemeinsam-1111/_chromium.js:54-58`), en un seul `iife` **sans découpage en morceaux** (`codeSplitting: false`).
Les `import()` dynamiques y sont inlinés derrière des enveloppes `init_*`. Un cycle d'import, apparu avec ce que la pose n a ajouté
depuis 50213c418f, y casse l'ordre d'initialisation (`init_storage`). L'app, construite avec le découpage, n'a pas ce défaut.
C'est la même famille que `init_logic$17` (ESSAI-N-PLUS ⑪ n° 13/14).

Le banc reste rouge sur c66236039a (2/2). **Propriétaire : compte 1 (banc de n° 77).** Rien à changer dans l'app.
À faire par le compte 1 : la scène de ce banc importe le module directement et non par le paquet iife, ou bien `buendeln`
reçoit un découpage en morceaux. Sinon, marquer ce banc « scène » comme ESSAI-N-PLUS l'a fait.
