# LOT ENV — L'ÉTABLI DU LAUF 4

Branche : `l4c-env` (depuis `origin/v2-socle`). Modèle exécutant : Sonnet 5
(bascule confirmée après le premier geste). Chaque chiffre ci-dessous porte
la commande qui l'a produit ; rien n'est déduit.

---

## TÂCHE 1 — LA FICHE DE L'ÉTABLI

Poste : conteneur cloud Linux (session l4c-env), mesuré le 14.10.2026 vers 23h08 CEST.

| Mesure | Valeur | Commande |
|---|---|---|
| node | `v22.22.0` | `node --version` |
| npm | `10.9.4` | `npm --version` |
| système | `Linux vm 6.18.44-fc-v114 #1 SMP PREEMPT_DYNAMIC x86_64` | `uname -a` |
| cœurs | `4` | `nproc` |
| RAM totale | `15 Gi` (607 Mi utilisés, 12 Gi libres au repos) | `free -h` |
| `npm ci` | **12,569 s** réel (exit 0) | `time (npm ci)` |
| `npm run build` | **5,371 s** réel (4,72 s rapportées par vite ; exit 0) | `time (npm run build)` |
| `dist/` avant build | **absent** (`ls: cannot access 'dist'`) | `ls -la dist` après `npm ci` seul, avant tout build |
| `dist/` après build | **présent** (assets, _headers, favicon, download…) | `ls -la dist` |
| banc du train, 12 fichiers | **116,31 s** mesurées (real 1m57,432s) — **exit 0** — 12 fichiers passés (12), 144 tests passés (144) | `npx vitest run src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser}.test.js src/__tests__/gate-sweep.test.js > log 2>&1; echo $?` |

Note : le banc ci-dessus a été joué avec `dist/` déjà bâti (sinon les 3 faux
rouges du TÂCHE 2 seraient venus s'y ajouter — reproduits et mesurés
séparément ci-dessous).

---

## TÂCHE 2 — LE REMÈDE DU BUILD

**Reproduction mesurée du défaut** (dist/ déplacé de côté, banc rejoué) :

```
mv dist /tmp/x && npx vitest run src/__tests__/v10.oeil-sol-propre-port-libre.test.js
→ Test Files  1 failed (1)
     Tests  3 failed (3)
```
Les 3 échecs portent tous le message `OEIL: dist/ absent. Lancer d'abord: npm run build`.

**Les deux formes mesurées :**

| Forme | Coût payé | Quand |
|---|---|---|
| ① ligne dans le hook de démarrage | 4,4 s **à chaque démarrage de session**, que la session lance vitest 0, 1 ou 100 fois | systématique, inconditionnel |
| ② `globalSetup` vitest (build si `dist/` manque) | 4,4 s **une seule fois par session**, à la première course qui en a besoin ; `existsSync` seul (µs) sur toutes les courses suivantes et sur toute session qui ne lance jamais vitest | conditionnel, amorti |

Mesure directe de ②, dist/ déplacé puis vitest relancé deux fois de suite :

```
1ère course (dist/ absent) : [globalSetup] dist/ absent, bâti en 6125 ms
   → Test Files 1 passed (1) ; Tests 3 passed (3) ; Duration 15,17 s
2e course (dist/ déjà bâti, AUCUN rebuild) :
   → Test Files 1 passed (1) ; Tests 3 passed (3) ; Duration 9,34 s
```
La différence (≈ 5,8 s) est exactement le coût du build, payé une fois — pas
deux. ② gagne sur toute session qui relance le banc plus d'une fois (le cas
courant d'une fenêtre qui itère), et ne perd jamais face à ①.

**POSÉ** (ne touche que la configuration du banc, jamais `.claude/`) :
- `src/__tests__/global-setup-dist.mjs` (nouveau fichier) — build conditionnel.
- `vite.config.js` — `test.globalSetup: ["./src/__tests__/global-setup-dist.mjs"]`.

Vérifié : le banc complet des 12 fichiers + `gate-sweep.test.js` +
`v10.oeil-sol-propre-port-libre.test.js` passe toujours après la pose
(147/148 ; le seul rouge restant est le nouveau test de la TÂCHE 3,
intentionnel, voir plus bas).

Rien ici ne touche `.claude/` : si la coordinatrice préfère malgré tout la
forme ① pour une autre raison (ex. un lot qui a besoin de `dist/` avant même
d'invoquer vitest, via un script `node` direct), la ligne à coller dans le
hook est :
```
npm run build || true
```
(placée après le `npm ci`, avec garde `test -d dist || npm run build` si on
veut n'en payer le coût qu'une fois par conteneur froid).

---

## TÂCHE 3 — LA CHASSE AUX CHEMINS NON PORTABLES

Balayage complet de `scripts/v10/` et `src/__tests__/` sur le motif : un
chemin bâti avec `join()`/`resolve()` puis coupé ou comparé avec `"/"` en
dur, ou un `resolve()` natif appelé sur un chemin de type POSIX.

**UN ROUGE CONFIRMÉ ET MESURÉ** (reproduit avec `path.win32`, sans machine
Windows) :

- **`scripts/v10/lauf4/leser-anker.mjs:102`**
  ```js
  const base = resolve("/" + dateien.get(von).dir, spec).slice(1);
  ```
  `dir` vient de `leseBaum()` (l.77 : toujours POSIX, normalisé au `/`
  exprès). Mesuré :
  ```
  path.posix.resolve('/'+dir, spec).slice(1) → "src/modules/antraege/index.js"
  path.win32.resolve('/'+dir, spec).slice(1) → "src\modules\antraege\index.js"
  ```
  La carte `dateien` (utilisée juste après dans `aufl()`) reste indexée en
  POSIX : sous un banc Windows, `aufl()` ne retrouve plus **aucun** import
  relatif. Même famille que les 6 faux rouges déjà corrigés cette nuit.

  **Propriétaire : K7.** Diff exact (je ne commite pas ce fichier) :
  ```diff
  --- a/scripts/v10/lauf4/leser-anker.mjs
  +++ b/scripts/v10/lauf4/leser-anker.mjs
  @@ -39 +39 @@
  -import { join, dirname, resolve } from "node:path";
  +import { join, dirname, resolve, posix } from "node:path";
  @@ -102 +102 @@
  -    const base = resolve("/" + dateien.get(von).dir, spec).slice(1);
  +    const base = posix.resolve("/" + dateien.get(von).dir, spec).slice(1);
  ```
  Un essai-garde refuse désormais ce motif pour l'avenir (voir plus bas) :
  il est **rouge tant que ce diff n'est pas posé** — c'est voulu, c'est un
  rouge nommé avec son propriétaire, pas un plafond qu'on relève.

**DEUX LIGNES NOMMÉES PAR LA COORDINATRICE, MESURÉES ET TROUVÉES SAINES
AUJOURD'HUI** (correction d'une hypothèse, pas une affirmation à l'aveugle) :

- `scripts/v10/lauf4/leser-anker.mjs:272` et `:284` —
  `e.id.split("/").pop()`. Mesuré : les 277 entrées `art === "komponente"`
  de `APP-STRUKTUR-LAUF-4.json` (la source de `e.id`) ne portent **aucun**
  `\` (`node -e` sur le JSON committé, 0/277). Cause : `app-struktur-4.mjs`
  fabrique ces `id` par concaténation littérale `d + "/" + f`, jamais par
  `join()` — déjà portable par construction. **Pas un rouge aujourd'hui**,
  mais fragile (dépend que `app-struktur-4.mjs` continue ainsi). Remède
  défensif bon marché, à la discrétion de K7 :
  ```diff
  -import { join, dirname, resolve, posix } from "node:path";
  +import { join, dirname, resolve, posix, basename } from "node:path";
  ...
  -    { const b = e.id.split("/").pop().replace(/\.jsx?$/, ""); ... }
  +    { const b = basename(e.id).replace(/\.jsx?$/, ""); ... }
  ```
  (aux deux lignes, 272 et 284).

**AUTRES OCCURRENCES BALAYÉES, MESURÉES SAINES** (pour mémoire, afin que
personne ne les rebalaie) : `harmonie/paquet-servi.mjs` (les chemins coupés
y sont des URLs servies par Vite, toujours `/` par nature — pas des chemins
disque) ; `scripts/v10/lauf4/app-struktur-4.mjs:225-226` et toutes les
occurrences de `liens.mjs` (1425, 4416, 4599, 6055, 6556) — tous bâtissent
leurs chemins relatifs par concaténation littérale `rel + "/" + e.name`,
jamais par `join()`, donc déjà portables ; `src/__tests__/` (n301,
schirme-nach-abbildung, wortlaut-250-5, n175) utilisent soit le motif
portable `join(RACINE, ...x.split("/"))`, soit des chemins littéraux en
dur dans le code source. Zéro `resolve("/"+…)` natif ailleurs que la ligne
102 (`grep` exhaustif sur `scripts/v10/**/*.mjs` et `src/__tests__/**/*.js`).

**L'ESSAI-GARDE** (posé, commité sur `l4c-env`) :
`src/__tests__/v10.chemins-portables.test.js` — lit le texte source de
`scripts/v10/` et `src/`, refuse le motif `resolve("/" + …)` n'importe où
il reparaît (mord sur le geste, pas sur un nom de fichier).

**MISE À JOUR (train 78, `352cd8aa4`, fusionné sur `l4c-env`) : K7 a posé
le correctif, exactement sous la forme proposée** — `posix.resolve("/" +
…)` à la place de `resolve()` natif (`leser-anker.mjs:120` après le
train), et `basename(e.id)` à la place de `e.id.split("/").pop()` aux deux
occurrences (`schirmKontext()` et `dossier()`), avec un commentaire qui
nomme exactement le même bug que celui mesuré ici. Le test-garde avait un
faux positif sur `posix.resolve(` (qui contient la sous-chaîne
`resolve("/" + `) — corrigé (`(?<!posix\.)resolve\(…`). Rejoué sur l'état
fusionné : **vert**. Le banc complet des 12 fichiers + les deux gardes
(`v10.chemins-portables`, `v10.oeil-sol-propre-port-libre`) : 14 fichiers,
164/164, exit 0.

---

## TÂCHE 4 — CE QUI REND LE BANC LENT

Banc complet rejoué avec `--reporter=verbose` pour obtenir la durée par
fichier et par essai (`npx vitest run <12 fichiers> --reporter=verbose`,
116,31 s / exit 0 / 144 tests). Somme des durées par fichier :

| Fichier | Somme mesurée | Essais |
|---|---|---|
| `gate-sweep.test.js` | **15 794 ms** | 20 |
| `leser-anker-uebertragen.test.js` | **10 973 ms** | 13 |
| `ecran-befehle.test.js` | **8 177 ms** | 15 |

Les trois causes, chacune mesurée, chacune de la famille « lecture répétée
sans cache » — jamais un plafond de temps :

**① `gate-sweep.test.js` — un seul essai à 14 676 ms** (ligne 362, « un vert
du banc… cite son geste »). `readFileSync` est appelé **dans** une triple
boucle (portes × contrôles × côtés) sans cache : mesuré, **2 099 lectures**
pour **21 fichiers uniques** (`node -e` sur `gate-sweep.json`) — le même
fichier relu jusqu'à une centaine de fois. **Propriétaire : K12** (déjà
l'auteur du fix frère sur ce même fichier, `register-spalten.mjs`/
`beweisZeilen`, 11 s → 350 ms). Diff proposé, non posé :
```diff
   it("un vert du banc ou de l'écran cite son geste, son fichier et sa ligne, et la ligne porte bien ce geste", () => {
     const faux = [];
+    const CACHE_LIGNES = new Map();
+    const lignesDe = (datei) => {
+      if (!CACHE_LIGNES.has(datei)) CACHE_LIGNES.set(datei, readFileSync(join(LAUF4_DIR, datei), "utf8").split("\n"));
+      return CACHE_LIGNES.get(datei);
+    };
     for (const t of SPALTEN.tore) for (const k of KONTROLLEN) for (const s of SEITEN) {
       const c = t.kontrollen[k][s];
       if (c.stand !== PASS) continue;
       if (!gruenMitBeweis(c)) { faux.push(`${t.porte} · ${k} · ${s} : vert sans preuve`); continue; }
       expect(c.beweis.datei, "le fichier de preuve porte le nom de son côté").toMatch(DATEI_MUSTER[s]);
-      const zeilen = readFileSync(join(LAUF4_DIR, c.beweis.datei), "utf8").split("\n");
+      const zeilen = lignesDe(c.beweis.datei);
       const zeile = zeilen[c.beweis.zeile - 1] || "";
```

**② `leser-anker-uebertragen.test.js` — ~11 s répartis sur presque tous
les essais, aucun pic isolé.** Cause tracée : chaque essai appelle
`pruefeTabelle()` (`leser-anker.mjs:336`), qui appelle `dossier(lots)`
(`:337`). `dossier()` lui-même — pas seulement le `leseBaum()` qu'il
contient — est **le** coût : mesuré isolément, trois appels de suite, sans
rien changer entre eux :
```
dossier(["kontrolle"]) 1er appel (froid)                 : 2 274 ms
dossier(["kontrolle"]) 2e appel (même lots, aucun cache)  :   938 ms  (le disque est chaud, pas le process)
leseBaum() seul, isolé                                    :   235 ms
```
`leseBaum()` n'est donc qu'**une part** du coût de `dossier()` (≈235 ms sur
938-2274 ms) : le reste vient de `JSON.parse` sur `APP-STRUKTUR-LAUF-4.json`
(550 Ko) et `FICHEN`, de `codeAnker()`, `ankerHerkunft()`, `tas(lots)`, et
de la boucle `wurzelnVon`/`portee` sur chaque nom du tas. Mémoïser
`leseBaum()` seul (ma première idée, plus bas pour mémoire) ne récupère
qu'une fraction du gain réel ; **le bon niveau est `dossier()` lui-même**,
exactement comme `liens.mjs:67-73` le fait déjà pour `quelleLesen()` — à la
différence que `dossier()` prend un paramètre qui varie (`lots`), donc la
clé du cache doit l'inclure, pas seulement la racine :
```diff
--- a/scripts/v10/lauf4/leser-anker.mjs
+++ b/scripts/v10/lauf4/leser-anker.mjs
@@ (juste avant `export function dossier`)
+const _DOSSIER_CACHE = new Map();
 export function dossier(lots = LOTS_K7) {
+  const _cle = JSON.stringify(lots);
+  if (_DOSSIER_CACHE.has(_cle)) return _DOSSIER_CACHE.get(_cle);
   const baum = leseBaum();
   ...
-  return { out, fehler, gesten, releve: C.size };
+  const resultat = { out, fehler, gesten, releve: C.size };
+  _DOSSIER_CACHE.set(_cle, resultat);
+  return resultat;
 }
```
Avec ce seul changement, `pruefeTabelle` appelée 5 fois dans ce fichier
avec le MÊME `lots` (`["kontrolle"]`, l.79, 159, 164, 238, 251) ne paie le
coût qu'une fois au lieu de cinq ; les 11 autres fichiers du banc qui
passent par `leser-anker.mjs` en profitent pareillement s'ils tournent
dans le même processus vitest.

**Propriétaire : K7.** Diff ci-dessus proposé, non posé (fichier tenu). Si
K7 préfère ne mémoïser que `leseBaum()` (gain plus modeste, 235 ms sur
938-2274 ms, mais périmètre plus étroit à vérifier), le diff est :
```diff
 /** Tous les fichiers de `src`, avec leurs composants et leurs imports. */
+const _BAUM_CACHE = new Map();
 export function leseBaum(racine = RACINE) {
+  if (_BAUM_CACHE.has(racine)) return _BAUM_CACHE.get(racine);
   const dateien = new Map();
@@ (juste avant le `return`)
-  return { dateien, aufl };
+  const resultat = { dateien, aufl };
+  _BAUM_CACHE.set(racine, resultat);
+  return resultat;
 }
```
Caveat vérifié (les deux formes) : aucun essai du banc n'écrit dans `src/`
ni dans les artefacts lus par `dossier()` en attendant qu'un appel suivant
voie l'écriture dans le même process — `grep -rn "writeFileSync.*src/"
src/__tests__/lauf4 scripts/v10/lauf4` rend **zéro résultat**. La pose
reste à K7 (son fichier), mais la garde qui l'aurait retenue est mesurée
absente.

**③ `ecran-befehle.test.js` — pics à 2 098 ms, 1 571 ms, 1 423 ms, 1 211 ms
(7 appels au total).** Cause tracée : `liesDrehbuch()`
(`scripts/v10/lauf4/geste-schema.mjs:158`) relit et reparse **les 86
fichiers JSON du Drehbuch** (7 283 gestes — c'est le dénominateur du
thermomètre JOUBAR) et rejoue `pruefeGeste` sur chacun, à **chaque appel**,
sans cache. Mesuré isolément :
```
liesDrehbuch() : 262 ms, 7283 gestes, 0 erreur
```
Appelée 7 fois dans ce seul fichier de test → ≈1,8 s, cohérent avec le
gros de l'écart. **Propriétaire : non identifié avec certitude** —
`geste-schema.mjs` est un module partagé, pas nommé dans la répartition
K7/K1/K12 que je tiens ; je rends ce correctif à la coordinatrice pour
qu'elle l'oriente vers qui tient ce fichier. Diff proposé, non posé, même
mécanisme que ② :
```diff
--- a/scripts/v10/lauf4/geste-schema.mjs
+++ b/scripts/v10/lauf4/geste-schema.mjs
@@ -157,1 +157,2 @@
+const _DREHBUCH_CACHE = new Map();
 export function liesDrehbuch(dir = DREHBUCH_DIR) {
+  if (_DREHBUCH_CACHE.has(dir)) return _DREHBUCH_CACHE.get(dir);
   const fehler = [];
@@ (juste avant le `return` final de la fonction)
-  return { gesten, fehler, ... };
+  const resultat = { gesten, fehler, ... };
+  _DREHBUCH_CACHE.set(dir, resultat);
+  return resultat;
 }
```
(le nom exact des champs du `return` est à vérifier par qui pose le diff —
je n'ai pas voulu le deviner sans le relire en entier, ce fichier n'étant
pas le mien).

**Aucun des trois correctifs ne relève un plafond de temps** : tous les
trois suppriment un travail redondant (relecture d'un fichier déjà lu),
jamais une exigence du banc.

**LE REMÈDE N'EST PAS NOUVEAU DANS CETTE MAISON, ET LA PORTÉE DÉPASSE LE
BANC DE 12.** `scripts/v10/lauf4/liens.mjs:67-73` porte déjà exactement ce
mécanisme, en production, pour la même raison (« la source, lue une fois
par racine — le relevé la demande des dizaines de fois ») :
```js
const QUELLE_CACHE = new Map();
export function quelleLesen(racine = RACINE) {
  if (QUELLE_CACHE.has(racine)) return QUELLE_CACHE.get(racine);
  const q = quelleLesenFrisch(racine);
  QUELLE_CACHE.set(racine, q);
  return q;
}
```
Les diffs ② et ③ ci-dessus copient ce patron, rien d'inventé. Et la portée
réelle dépasse de loin `ecran-befehle.test.js` : balayage de
`src/__tests__/lauf4/` seul, `liesDrehbuch(` apparaît **33 fois dans 17
fichiers de test**, et `geste-schema.mjs` l'exporte vers **17 scripts de
la chaîne elle-même** (`profil-tage.mjs`, `joubar.mjs`,
`ecran/leseplan.mjs`, `torort.mjs`, `bilan.mjs`… — des noms de LA CHAÎNE du
train, étape 4 du skill `lauf4-train`). Un seul mémoïsation à la source
profite à tout ce qui l'appelle dans le même processus — tests ET scripts
de chaîne — sans qu'aucun appelant n'ait à changer une ligne. C'est la
raison pour laquelle je le remonte à la coordinatrice plutôt que de le
laisser dormir faute de propriétaire nommé : le gain n'est pas local à un
lot, il est à l'échelle du train.

---

## ÉTAT

Voir `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/ENV.md` pour le journal horodaté.
Ce lot continue de son propre chef au-delà des quatre tâches : tout ce qui
coûte du temps aux vingt-cinq fenêtres reste de son ressort.
