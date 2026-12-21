# GARDE-HOTES — audit du banc c2-garde-hotes-1219 (lot I171, compte 2, 19.12.2026)

Tête auditée : `origin/reprise/pose-1218-n-essai` @ f6a860c6f8. Branche : `reprise/c2-seul-garde-hotes-1219`.
Aucun fichier de paie lu (ni source, ni chunk compilé `dist/*Lohn*`). Tout lancement sous `paie-garde.wache.mjs`
(reprise/c-paie-scripts-1219 @ 6389f71fe3, copié dans le scratch, non commité).

## 1. Le banc et son but

`src/__tests__/c2-garde-hotes-1219.test.js` (lot I57, commits 502fe060be et 522377e158). But : le compte 2 ne peut jamais
ajouter un hôte Supabase au bundle.

- ① un vrai `vite build` avec TOUTES les variables `VITE_SUPABASE_*` mises à faux (`https://faux.supabase.co`, clé `faux`)
  → 0 hôte `*.supabase.co` / `*.supabase.in` hors `faux` et `bank` dans `dist` (empreintes sha256, jamais le nom).
  Contre-épreuve : un hôte factice à 20 caractères injecté dans `src/main.jsx` → rouge.
- ② `src` (hors `__tests__`) ne porte aucun hôte de projet Supabase (référence à 20 caractères) en dur. Contre-épreuve sur un src factice.

Hôtes visés : prod et staging (ils n'arrivent que par `VITE_SUPABASE_URL{,_PRODUKTION,_STAGING}`, lues par `src/supabase.js`)
et tout projet Supabase réel écrit en dur.

## 2. « Ne lit plus les chunks dist/Lohn* » : voulu

- Sur la tête, le banc n'a **aucun** filtre : son parcours lit `dist/assets/Lohn*.js` et `src/modules/lohn/**`, `src/lib/lohn*`.
  C'est une lecture de paie (règle du Chef). **Ne pas lancer la version de la tête.**
- I158i (`reprise/c2-seul-bancs-sans-paie-1219-c`, 6f82efcdf1) ajoute un `readdirSync` filtré par `PAIE_REGEL`
  (copie de `scripts/paie-garde.mjs:15`, insensible à la casse). C'est **voulu** et conforme à la règle paie.
- Cette branche reprend ce filtre **à l'identique** (e96ea5c66b, même blob 857267d8fd), pour que la fusion avec la branche c soit propre.

## 3. Ce que le filtre cache (preuve sans lire la paie)

Build factice (sous surveillant, `[wache] 168 lectures, 0 paie`), graphe du build par un plugin `generateBundle`
(`chunk.moduleIds`, NOMS seulement) : 151 chunks, **2 chunks écartés** par le filtre.

| Chunk écarté | modules de paie | modules NON-paie |
|---|---|---|
| `LohnBereich-*.js` | 60 | 1 : `src/lib/feiertagListe.js` |
| `LohnkostenAblage-*.js` | 1 | 0 |

(a) Seul module non-paie caché : `src/lib/feiertagListe.js`. `git grep -i -E 'supabase\.(co|in)|https?://'` → **aucune URL**.
Le filtre n'a donc caché **aucun hôte non-paie** sur la tête.

(b) Les 61 modules de paie de ces chunks sont hors de portée (règle du Chef) : un hôte interdit présent SEULEMENT dans une
source de paie passerait inaperçu, au niveau ① comme au niveau ② (② ignore aussi les fichiers `lohn*`).
→ **Risque résiduel connu, accepté par la règle paie.** Il est limité : les variables `VITE_SUPABASE_*` sont toutes fausses
au build, donc un hôte réel ne pourrait venir que d'un hôte écrit en dur dans la paie ou d'une autre variable d'environnement.

## 4. Garde perdue en route → corrigée (banc seul)

`git log -p` du banc : la seule perte est celle du filtre d'I158i (le contrôle dist de `feiertagListe.js`, et de tout futur
module non-paie rangé dans un chunk `Lohn*`). Ajout ③ (869802745f) :

- le build ① écrit le graphe des chunks (noms seulement) ;
- chaque chunk écarté doit porter au moins un module de paie (sinon le filtre cacherait un chunk sans paie) ;
- les modules NON-paie des chunks écartés sont lus **à la source** (`istPaie` testé avant toute lecture) : 0 hôte hors faux/bank ;
- contre-épreuve : hôte factice dans un module non-paie d'un chunk `Lohn*` → rouge ; la fonction de lecture n'est appelée
  que sur le module non-paie (la paie n'est jamais lue) ; un chunk `Lohn*` sans paie → signalé.

0 garde de paie retirée (diff vs tête : seules 4 lignes remplacées, aucune ligne `PAIE`/`istPaie` ôtée). App identique à l'octet (banc seul).

## 5. Résultats (sous surveillant, `--maxWorkers=1`)

| TZ | Résultat | Surveillant |
|---|---|---|
| UTC | 1 fichier, 9 tests passés | `[wache] 264 lectures, 0 paie` |
| Europe/Berlin | 1 fichier, 9 tests passés | `[wache] 265 lectures, 0 paie` |

`grep 'failed|skipped'` : vide. Note : le surveillant garde le fs de Node ; vite/rolldown lit les sources dans son code natif
(exécution transitive du build, voie a) — aucune lecture de paie par le banc lui-même.

## 6. BESOIN C1

1. **Contrôle des hôtes sur la paie** (C1 a le droit de la lire) : sur les sources de paie (`src/modules/lohn/**`, `src/lib/lohn*`,
   `**/lohn*`, `AbwesenheitenView.jsx`, `woche.js`, `vertretungQuelle.js`, `lohnPruefung.js`, `maLohnSicht.js`) et sur les chunks
   `dist/assets/Lohn*.js` d'un build factice : `grep -i -E '[a-z0-9-]+\.supabase\.(co|in)|import\.meta\.env\.VITE_'` → attendu :
   aucun hôte hors `faux`/`bank`, et aucune variable `VITE_*` autre que `VITE_SUPABASE_*`. Idéalement un banc C1 jumeau de ① sans filtre.
2. **Question de règle** : le chunk `AbwesenheitenView-*.js` contient `AbwesenheitenView.jsx` (paie) + 4 modules non-paie
   (`abwesenheit/sucheQuellen.js`, `resturlaub.js`, `useBerlinTag.js`, `components/UrlaubAenderungen.jsx`). Il n'est PAS filtré
   (`PAIE_REGEL` exige `.jsx`, la règle ne nomme que `dist/*Lohn*`, `dist/*lohn*`). De même `App-*`, `geteilt-*`, `geteilt-spaet-*`,
   `index-*` et 11 autres chunks embarquent des modules de paie et sont lus par ①. Lecture tolérée par la lettre de la règle ;
   si C1 veut l'interdire, il faut le dire : le ③ couvrira alors ces chunks par leurs sources non-paie.
