# fristen-fragil — branchement de V2Krise.jsx (I143, 19.12.2026)

`src/modules/v2/ansicht/V2Krise.jsx` est en zone krise (interdite au compte 2). Le cherry-pick de 2915a75237 y est
**en conflit** sur la tête n. La branche `reprise/c2-int-fristen-fragil-1219b` @30497a3ea6 porte donc tout le lot SAUF ce fichier,
et `01-V2Krise.patch` porte la résolution, à appliquer par le compte 1.

## Le patch
- Base : V2Krise.jsx de la tête `reprise/pose-1218-n-essai` @b5537e74a9. La branche 1219b ne le modifie pas.
  `git apply --check` passe sur la tête nue et sur 1219b.
- **Union, 2 lignes complétées, aucune ligne ajoutée :**
  - la ligne d'imports de la tête est gardée telle quelle (porte appTor A61, kriseFinition, FahrzeugFahrten, nachweisHost, ArbeitsstandMarke), plus `import { fristenDazu } from "./fristen/fristenHost.jsx"` ;
  - `export function V2Krise() { return fristenDazu(V2KriseKern()); } function V2KriseKern() {`, avec la garde de la tête `v2SichtbarFuerIch(V2_ECRAN_KRISE)` inchangée.
- C'est le même texte que la résolution de 8ec54390d1 (tête f5b5566928), identique à l'octet.
- **Clé `concept:v2_fristen_fragil_1219` AUS :** `fristenDazu(el)` rend `el` lui-même, et l'écran n'est pas chargé.

## Preuve, sur un arbre jetable = 1219b + patch, UTC puis Europe/Berlin, chaque banc seul, `--maxWorkers=1`

| banc | résultat |
|---|---|
| fristen-8-3-8-4-1219 | 11/11 (① clé AUS : même objet, même HTML, Krise AN et AUS ; ligne V2Krise « aucune ligne ajoutée ») |
| keine-paie | 455/455 |
| krise-voll-1218 | 24/24 |
| krise-voll-1218-chromium | 6/6 |
| krise-selbst-1217 | 22/22 |
| nachweis-ecran-1219 | 9/9 |
| geld-kopie-1219 | 18/18 |
| warum-fahrten-1218 | 23/23 |
| zwilling-finition-1218 | 15/15 |
| c2-maquette-nachweis | 1/5, **même rouge sur la tête nue b5537e74a9** (Disposition : `locator.waitFor` 30 s), sans lien avec le patch |

Sans le patch, 1219b est en bon état :
- `fristenDazu` n'a aucun appelant ; l'app est celle de la tête, clé AN ou AUS ;
- le seul rouge est la ligne de fristen-8-3-8-4 « V2Krise.jsx : aucune ligne ajoutée ; … complétées » (10/11), qui attend justement ce patch.
