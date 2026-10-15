# CE QU'UNE FENÊTRE DE LOT DOIT AVOIR POUR TRAVAILLER

Une page, mesurée, pas supposée. Lot ENV, LAUF 4. Dernière mesure :
15.10.2026, sur `origin/v2-socle` = `c925412a2` (train 81), depuis un
CLONE FRAIS (pas la session qui l'écrit — pour que la mesure vaille pour
TOI, pas seulement pour elle). Revérifié depuis le train 78 (`352cd8aa4`) :
les chiffres bougent avec la charge machine, pas avec le code — même
ordre de grandeur, même verdict.

---

## 1. CE QUE LE HOOK FAIT, ET DANS QUEL ORDRE

`.claude/hooks/session-start.sh`, à chaque démarrage (et reprise) de
session cloud (`CLAUDE_CODE_REMOTE=true` seulement — rien sur le poste de
Wilfrid) :
1. Pose `TZ=Europe/Berlin` et `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`.
2. Si `node_modules/.package-lock.json` existe et `node_modules/vitest`
   aussi et que `package-lock.json` n'est pas plus récent que le verrou :
   **ne réinstalle rien**. Sinon : `npm ci --no-audit --no-fund`.
3. Construit `dist/` si `dist/index.html` est absent (`npm run build
   --silent`). **Sur les DEUX sorties de l'étape 2.**

Ce que le hook NE FAIT PAS : il ne revérifie rien après coup. Il tourne à
l'ouverture de la fenêtre, jamais après un `git checkout`/`merge`/`pull`
que TOI tu joues en cours de session — ce sont tes gestes, pas les siens.

## 2. CE QUI EST DÉJÀ LÀ QUAND TA FENÊTRE S'OUVRE (mesuré, clone frais)

| Élément | État | Mesure |
|---|---|---|
| node | v22.22.0 | `node --version` |
| npm | 10.9.4 | `npm --version` |
| `node_modules/` | installés par le hook | `npm ci` : **12,6 s** à froid |
| `dist/` | **bâti par le hook**, `index.html` présent | voir §3 |
| banc du train (12 fichiers) | tous verts | 116,3 s, exit 0, 144/144 |
| TZ | `Europe/Berlin` | posé par le hook dans `$CLAUDE_ENV_FILE` |

## 3. `dist/` — LE CORRECTIF DU 14/15.10, MESURÉ DANS UN CLONE FRAIS

Trois scénarios rejoués à la commande (`bash .claude/hooks/session-start.sh`,
chronométré) :

| Scénario | Durée (train 78) | Durée (train 81) | Ce qui se passe |
|---|---|---|---|
| A — fenêtre vraiment neuve (rien d'installé, `dist/` absent) | 23,53 s | **17,38 s** | `npm ci` + `npm run build` |
| B — dépendances déjà prêtes, `dist/` absent | 4,89 s | **3,78 s** | seulement `npm run build` |
| C — dépendances déjà prêtes, `dist/` déjà présent | 0,004 s | **0,003 s** | un seul test de fichier, rien de plus |

(Les deux premières colonnes bougent avec la charge de la machine au
moment de la mesure, pas avec le code — revérifié sur deux trains, même
ordre de grandeur, jamais « trois minutes ».)

Les 3 essais de `src/__tests__/v10.oeil-sol-propre-port-libre.test.js`
sont VERTS après le scénario A, sans rien écarter à la main — vérifié dans
le même clone, dans la foulée.

**Le surcoût n'est PAS de l'ordre des minutes** : au pire 4,9 s, une seule
fois par fenêtre (ou une seule fois par reprise si la session redémarre).

**CE QUI MORD ENCORE, mesuré et reproduit** : le test du hook est une
PRÉSENCE (`[ -f dist/index.html ]`), jamais une FRAÎCHEUR. Reproduit : un
`dist/` bâti, puis une source modifiée APRÈS coup (le cas d'un lot qui
avance dans `src/` en cours de session) — le hook, rejoué, dit toujours
« dépendances déjà prêtes » et NE RECONSTRUIT RIEN ; `dist/` reste
l'ancien build, silencieusement. Le hook ne fait tourner qu'une fois par
démarrage/reprise, jamais après tes propres `git checkout`/`merge` — donc
si ta fenêtre avance son code sans redémarrer, `dist/` ne te suit pas tout
seul. **Ce que ça change pour toi, concrètement : si ton lot lit `dist/`
(les essais de l'Œil, `scripts/v10/lauf4/harmonie/`), lance `npm run
build` toi-même après tes changements de `src/` — ne compte pas sur le
hook pour le revoir.**

Un test de fraîcheur juste, mesuré, pour qui pose le correctif (pas moi,
`.claude/` n'est pas mon fichier — remonté à la coordinatrice) :
- ❌ `find src -type f -newer dist/index.html` : **faux positifs** mesurés
  — `git checkout` touche les dates de TOUS les fichiers restaurés même
  sans changement de contenu (reproduit : même hash de contenu, date
  pourtant plus récente que `dist/`). Déclenche une reconstruction après
  le premier geste de CHAQUE lot (`git checkout -B l4c-xxx
  origin/v2-socle`), ce qui n'est pas faux (reconstruire ne casse rien)
  mais n'est pas non plus ce qu'on veut mesurer.
- ✅ `git rev-parse HEAD:src` : **mesuré 3 ms**, et surtout mesuré STABLE
  à travers un `git checkout` qui ne change pas le contenu (même hash
  avant/après). Écrire ce hash dans `dist/.build-tree` à la construction,
  le comparer à la prochaine ouverture : rebâtir seulement si le hash a
  changé. Limite connue et acceptée : ne voit pas un `src/` modifié sans
  commit (comme le test de présence actuel ne le voyait pas non plus —
  aucune régression, un vrai progrès).

## 4. LES VARIABLES DE STAGING

**Jamais de valeur ici, seulement présence/absence et le chemin d'arrivée.**
Mesuré dans cette fenêtre (ENV, ouverte aujourd'hui) :
```
printenv | grep -oE "^[A-Z_]*STAGING[A-Z_]*" | sort -u
→ VITE_SUPABASE_KEY_STAGING
→ VITE_SUPABASE_URL_STAGING
```
`VITE_SUPABASE_KEY_STAGING` : **PRÉSENTE**.

**Le chemin d'arrivée, documenté par l'outil d'environnement lui-même (pas
une supposition) : une variable d'environnement posée dans les réglages du
conteneur n'atteint QUE les sessions créées APRÈS qu'elle y a été ajoutée.
Une fenêtre déjà ouverte au moment où la variable est posée ne la verra
JAMAIS, même après — il n'y a pas de rafraîchissement à chaud ; il faut une
fenêtre neuve.** C'est très exactement le symptôme que K9 décrit (sa
fenêtre, ouverte à 21h50, ne voit pas ce qui a été posé après) : ce n'est
pas un défaut de l'app ni du dépôt, c'est le mécanisme normal de
propagation des variables d'environnement cloud. **Le remède n'est pas un
correctif de code : c'est fermer la fenêtre bloquée et en rouvrir une
neuve sur le même socle.**

Staging seulement, toujours : aucune variable `_PROD`/production n'est à
lire ni à nommer ici, et ce lot ne le fait pas.

## 5. LES FAUX ROUGES CONNUS DE L'ÉTABLI (pas de l'app)

| Rouge | Cause | Statut |
|---|---|---|
| 3× `OEIL: dist/ absent` (`v10.oeil-sol-propre-port-libre.test.js`) | `dist/` gitignoré, hook ne le bâtissait pas | **corrigé** (train 78, §3) |
| 6× chemins Windows (`:\src\…`, coupes sur `/` après `join()`) | banc du train sous Windows, lots sous Linux | **corrigé** (nuit du 14.10) |
| `leser-anker.mjs:102`, `resolve("/"+…)` natif | casse `aufl()` sous Windows, même famille | **corrigé** (K7, train 78/81 — `posix.resolve` + `basename`, diff posé exactement comme proposé) |
| essai de `gate-sweep.test.js` relisant 2,2 Go de fichiers | lecture répétée sans cache | **corrigé** par K12 (`register-spalten.mjs`/`beweisZeilen`, 11 s → 350 ms) |
| 3 fichiers de banc les plus lents (`gate-sweep.test.js`, `leser-anker-uebertragen.test.js`, `ecran-befehle.test.js`) | même famille, lecture répétée sans cache (fichiers, arbre `src/`, Drehbuch) | **mesuré, causes tracées, diffs rendus à K12/K7/coordinatrice** — détail : `RAPPORTS/ENV.md` |
| `dist/` présent mais PÉRIMÉ (une source change après le build du hook, en cours de session) | le hook ne teste qu'une présence, jamais une fraîcheur, et ne tourne qu'au démarrage | **mord, reproduit, remède proposé** (`git rev-parse HEAD:src` plutôt que `find -newer`, voir `RAPPORTS/ENV-REPONSE-COORD-TRAIN-78.md` §1) — pas posé, `.claude/` n'est pas mon fichier |
| `banc-spielen.test.js:2204` eslint `no-control-regex` | témoin DÉLIBÉRÉ du bug \x08/\b que K2 vient de corriger — pas une faute | **mesuré, remède = un commentaire + `eslint-disable-next-line`, pas un changement de motif** — rendu à K2/coordinatrice |
| `banc-spielen.test.js:2232-2233` eslint `no-undef`/directive inutile | `require("node:fs")` au lieu d'importer `readdirSync` en tête, et le disable vise la mauvaise règle | **mesuré, remède = importer `readdirSync`, supprimer le contournement** — rendu à K2/coordinatrice |
| `porte6-maigrir.test.js:260` eslint `no-undef` sur `process` | `process` utilisé sans import, alors que le fichier voisin (même nuit) l'importe déjà (`import process from "node:process"`) | **mesuré, remède = la même ligne d'import** — rendu à Wilfrid/coordinatrice ; **pas** un réglage `eslint.config.js` (casserait la convention « toujours importer », vérifiée tenir sur 152 autres usages) |
| `woche3.test.js:87` eslint `no-unused-vars` sur `SIGNIERT` | calcul mort, jamais relu dans le fichier | **mesuré, remède = retirer les 5 lignes** — rendu à K7/coordinatrice |

---

Détail, commandes et diffs complets : `RAPPORTS/ENV.md`. Journal
horodaté du lot : `TABLEAU/ENV.md`.
