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

## (2) V6-1 — les 6 lecteurs manquants de n° 47 : patch `besoins/vague6/03-sechs-leser-ohne-ablauf.patch`

Fait sans zone interdite : il ne touche ni la paie, ni un fichier épinglé, ni une migration. Il **s'applique sur la pose n c66236039a**
(qui contient n° 47). **Il remplace 02** (le banc `it.fails` n'a plus lieu d'être une fois les lecteurs posés : ne pas appliquer 02 avec 03).

Constat préalable : les 5 lecteurs de n° 47 ne sont **branchés nulle part**. Aucune entrée `sig.<typ>` n'existe dans
`zuordnung.gen.json`, et la scène ne les dessine pas. Leur fiche le dit : « Montage (PLANSPIEL) : la scène dessine `sig.<typ>`,
la table reçoit `sig.<typ>` → `leser: LESER_JE_TYP[typ]` ». Le patch suit le même modèle : lecteurs prêts, montage au lot PLANSPIEL.

| fichier (pose n) | changement |
|---|---|
| `src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js` | `schalterAus(typ, karte)` : un type porté par SA clé (`schalter`) n'existe pas tant que cette clé ET `concept:signale_v2_1216` ne sont pas « an » (`signalAktiv`, `signaleV2An` de signalPlan, « an » strict). Dans ce cas : la définition seule, « Dieses Signal ist aus: keine Meldungen. », aucune Glocke, aucun lien vers une personne. `v2_pilot_anhalten` rejoint `NUR_EMPFAENGER` : Glocken pour la GF seulement (« Nur die Geschäftsführung sieht diese Meldungen. »). 6 lecteurs (`lesenInnen…`, alias `signalInnen…`) et `LESER_JE_TYP` à 11 entrées. Les 5 types sans clé : sortie inchangée. |
| `src/modules/planspiel1215/lesen/innen/signale.js` | la ligne de re-export existante complétée (6 noms de plus) |
| `src/modules/planspiel1215/lesen/innen/__tests__/signal-ohne-ablauf.test.js` | « exactement les 5 » devient « exactement les types ohneAblauf du catalogue, chacun avec son lecteur » (la 2ᵉ assertion, `OHNE_ABLAUF` = catalogue, reste) |
| `src/modules/planspiel1215/lesen/innen/__tests__/vague6-ohne-ablauf-6-1219.test.js` (nouveau) | 14 tests : 11 types = 11 lecteurs ; les 6 portent une clé, les 5 non ; pour chacun des 6, clé AUS sous 5 formes (absente, « aus », « AN », signale_v2 seule, clé seule) → définition seule ; clé AN → sa Glocke, sans titel/text/details/montant ; pilote → GF seule |
| `docs/schalter/planspiel-innen-signale-ohne-ablauf-1218.md` | paragraphe « Les 6 types de la pose n » (fiche du compte 1 : aucune « Empfehlung » ajoutée), avec la mention Lohn/Projekte |

Preuves, sur la pose n c66236039a :
- Banc nouveau : **rouge sans le code (14/14 en échec)**, vert avec (14/14).
- Chacun seul, en UTC et en Europe/Berlin, tous verts, grep `failed|skipped` vide :
  - signal-ohne-ablauf 13/13 ;
  - vorrat 77/77, app2-signale-montage 20/20, m9-signale-zeile 6/6, m9-stamm-echt 3/3 ;
  - signale 17/17, wochen-vorrat 25/25.
- `zwilling-fichen-index.mjs --check` et `messung-schalter-manifest.mjs --check` à jour.
- Build factice avec le patch : 161 fichiers d'assets, 0 hôte réel.

**BESOIN COMPTE 1** :
1. Appliquer 01 et 03 avec n° 47 (pas 02).
2. Le montage des 11 `sig.<typ>` dans la scène et la table reste au lot PLANSPIEL, comme pour les 5. Pour les 6 types à clé,
   ne dessiner l'élément que si `signalAktiv` est vrai, pour que clé AUS = la ville d'hier.
