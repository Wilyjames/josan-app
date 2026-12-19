# I104 C2-LANGSAM-GETEILT — état des lieux (étape 1 commencée), puis RECYCLE

Écrit le 19.12.2026 par la fenêtre C2-PATCHS-LANGSAM (I41), qui a reçu le lot I104 en fin de contexte.
- Branche : `reprise/c2-langsam-geteilt-1219`, partie de `origin/reprise/pose-1218-n-essai` @f07082ce10.
- **Rien n'est encore modifié dans l'app.** Ce fichier et `outils/` servent à la fenêtre suivante.

## Outils (`outils/`)
- `fauxbuild.sh <arbre> <outDir> [<graphe.json>]` : le build factice.
  - Il met toutes les `VITE_SUPABASE_*` à `https://faux.supabase.co`, puis compte les fichiers et cherche un hôte réel.
  - Avec un 3e argument, il écrit aussi :
    - `<graphe.json>` : chaque morceau, avec ses imports et ses modules en octets bruts ;
    - `<graphe.json>.imp.json` : pour chaque module, ses importeurs statiques (`s`) et dynamiques (`d`).
  - Il passe par `graph2.config.mjs`, une copie du vite.config avec un greffon d'export.
- `huelle.mjs <imp.json> [module…]` : recalcule la **Hülle** de `scripts/lib/chunk-plan.mjs`, c'est-à-dire START, plus la fermeture statique de chaque `import()` fait par START, plus HUELLE_DAZU.
  - Il donne la chaîne qui fait entrer un module dans la Hülle.
  - Avec `GRAPH=<graphe.json>`, il range aussi les octets de `geteilt` par « porte » (premier module après `legacy/App.jsx`, ou racine `import()`).
- `warum.mjs <imp.json> <module>` : les chaînes statiques qui remontent d'un module jusqu'à ses points d'entrée `import()`.
- `real.mjs <arbre> <module…>` : le morceau qui porte un module, et sa fermeture hors démarrage, en Ko gz. Les chemins `S=` en tête sont à adapter.
- L'outil de mesure lente (Fast 3G + CPU ×4, empreinte DOM) : `src/__tests__/c2-patchs-langsam-1219/` sur `reprise/c2-patchs-langsam-1219`, et `src/__tests__/c2-langsam-c1-1219/_langsamC1.js`.
  - Il assemble une **scène**, pas l'app entière.
  - Pour mesurer le démarrage réel, il faut un banc qui sert `dist/` (le build factice) sous frein et attend « bedienbar ». Ce banc n'est pas encore écrit.

## Mesuré sur pose n essai (f07082ce10), build factice
- 193 fichiers, `rc=0`, 0 hôte réel.
- `geteilt` : **13 570 Ko brut, 1 691 modules**, environ 2,5 Mo gz. Il est chargé au démarrage par App.
- Par dossier (Ko brut) :
  - zwillingRegler 1 300 ; planspiel1215 1 290 ; v2 565 ; ln 526 ; lib/vernetzung 473 ; lib/assistent 432 ; tagesbericht 431 ;
  - **lohn 399** : modules de paie tirés par la Hülle. Fichiers NON ouverts : seul le chemin d'import est à citer.
- Plus gros module : `planspiel1215/lesen/ablaeufeV2_1216.gen.json`, **1 289 Ko brut** (environ 140 Ko gz).
  - Chaîne : `legacy/App.jsx` → `zwillingRegler/etape5/ZwillingModulBand.jsx` (ÉPINGLÉ) → `etape5/WasWaerePanel.jsx` → `tagesbericht/wasWaere.js` → `lib/zwilling/ablaufNetz.js` → `lib/zwilling/katalogTor.js:16`.
  - `katalogTor.js` l'importe en statique, avec `tagesbericht/profilVerteilungV2.json` (82 Ko brut).
  - Ses 14 importeurs l'utilisent de façon synchrone : le rendre paresseux change des fonctions synchrones en asynchrones, et donc le comportement. **Ce n'est pas un découpage neutre.** À traiter seulement s'il existe un point d'entrée paresseux en amont : WasWaerePanel est un panneau, à vérifier.
- **Octets de `geteilt` par porte** (Ko brut ; la liste complète est dans `huelle-pose-n.txt`) :

| Porte | Ko brut |
|---|---|
| ZwillingModulBand.jsx (épinglé) | 1 903 |
| **`lib/vernetzung/pont.js`** | **1 273** |
| smart/components/Lage.jsx | 1 213 |
| AssistentFrage.jsx (épinglé) | 686 |
| kraftstoff/repository.js | 234 |
| notifications/repository.js | 234 |
| ketten/repository.js | 194 |
| dokument/ablage.js | 192 |
| … | … |

## La piste la plus nette (neutre pour le comportement)
`lib/vernetzung/pont.js` n'est importé **que** par `import()`, depuis `lib/vernetzung/pontHoerer.js`, qui est dans START. D'après son en-tête, il n'est chargé que sous la clé `vernetzung:pont_1218` AN.
- Or `chunk-plan.mjs` met dans la Hülle la fermeture statique de **tout** `import()` fait par START. pont.js entraîne ainsi `ereignis.js` → `ausfuehren.js` → `wirkung/*` et le reste, soit environ 1,27 Mo brut dans `geteilt`, **chargé au démarrage même clé AUS**.
- Proposition A (`scripts/lib/chunk-plan.mjs`, hors zone §3 ; `scripts/vernetzung/**` est interdit, pas `scripts/lib`) : une liste `HUELLE_OHNE` des racines `import()` sous clé, à ne pas compter dans la Hülle (d'abord `/src/lib/vernetzung/pont.js`). Ces modules tombent alors dans `geteilt-spaet` ou dans leur propre morceau, chargés au premier `import()`.
- **Avant tout**, vérifier que rien d'autre de la Hülle n'importe en statique `ereignis.js` ou `ausfuehren.js` (`warum.mjs`) : sinon ils resteront dans `geteilt`.
- Puis vérifier :
  - le nombre de fichiers (≤ 400) ;
  - les bancs `k4-chunk-plan.test.js`, `r35-chunk-gruppen.test.js`, `q11-perf-1213/faul-klein.test.js`, `zero-pr-ma-l-04` ;
  - l'ordre d'exécution : ne pas recréer le cycle `init_logic$17` (fuhrpark / fix403 / kraftstoff, I87 GARDE-CYCLES). Sur cette tête, aucun banc nommé « cycles-scenes » n'a été trouvé par `ls src/__tests__ | grep -i cycle` : chercher sur la branche de I87 ;
  - le build réel : 0 pageerror.
- Même examen à faire pour la porte `smart/components/Lage.jsx` (1 213 Ko) : est-elle statique depuis App, ou un `import()` sous clé ?

## Reste à faire (I104)
1. Finir l'étape 1 :
   - les 30 portes (`huelle.mjs`, avec `GRAPH=`) ;
   - pour chacune : statique depuis App ou épinglé (intouchable), ou bien `import()` sous clé (à sortir de la Hülle) ;
   - `geteilt-spaet` : même méthode, avec Mein Zwilling (`tagesbericht`) comme racine.
2. Patchs neutres : `chunk-plan.mjs` (proposition A), sinon `besoins/langsam-geteilt/*.patch` pour la zone du compte 1.
3. Écrire le banc de démarrage réel : servir `dist/` sous Fast 3G + CPU ×4, 390, UTC et Berlin, jusqu'à « bedienbar » et Mein Zwilling ; prendre l'empreinte DOM avant et après ; exiger 0 pageerror.
4. Build factice ≤ 400 fichiers ; bancs du découpage ; PRÊT avec sha.

## I104b (19.12, fenêtre C2-LANGSAM-GETEILT 2) — FAIT
- Proposition A en place dans `scripts/lib/chunk-plan.mjs`, sous la clé de build `perf:huelle_ohne_pont_1219` (`VITE_PERF_HUELLE_OHNE_PONT_1219=an`). Fiche : `docs/schalter/perf-huelle-ohne-pont-1219.md` (mesures complètes). Même changement en patch : `01-huelle-ohne-pont-chunk-plan.patch`, au cas où `chunk-plan.mjs` revient au compte 1 (`git apply --check -R` OK sur la branche).
- AUS : dist identique à l'octet. AN : `geteilt` 2 570 → 2 326 Ko gz ; « bedienbar » de 1,5 à 2,2 s plus tôt (390, Fast 3G, CPU ×4), **avec les mêmes octets avant bedienbar** ; Pont AN : 7,0 s plus TARD → Empfehlung an seulement tant que `vernetzung:pont_1218` est AUS.
- Lage.jsx : importé en statique par App (épinglé), page d'accueil, n'apporte que 131 Ko brut à lui seul (ErneuerungVorschlaege 54, StundenKette 44…) → pas de coupe neutre, rien fait.
- BESOIN (compte 1, App épinglé + paie) : `App.jsx:1626` `import("../modules/lohn/einstellungen/repository.js")` au démarrage tire tout `geteilt-spaet` (≈ 1 Mo gz) avant bedienbar, AUS comme AN. Cible non ouverte.
- Banc réel : `src/__tests__/c2-langsam-geteilt-1219/boot-echt.mjs` (`BOOT_ECHT_SPUR=<dir>` : fichiers, empreinte, pile de l'initiateur de geteilt-spaet).
