# AUDIT DE COMPATIBILITÉ VIEUX SAFARI (iOS 15.x) — ce qui est RÉELLEMENT servi (QUELLEN, 18.12.2026)

**Ce qui a été lu** : le build factice de la pose m @ 99486d59bc (elle contient le hotfix lookbehind 89ca6594d4), soit `dist/assets/*.js`, 139 morceaux JS
(et non les sources). Lecture par `node scripts/quellen-1218/compat-ios.mjs --bauen`.
- La syntaxe est lue par le tokenizer acorn. Il voit aussi `RegExp(\`…\`)`, la forme sous laquelle le compilateur réécrit une regex littérale : c'était le cas de l'incident.
- Les API sont relevées avec leur version iOS.
- La source d'origine est retrouvée par la sourcemap.
- Le relevé brut complet (174 lignes) est dans `COMPAT-IOS-ROH.md`.
**Garde** : `src/__tests__/hf-ios/compat-ios-build-1218.test.js` construit l'app et refuse toute nouvelle forme. Contre-épreuve : sur le build de cea0b203ea (avant le hotfix), le scanner trouve les 4 `RegExp(\`(?<!…\`)` (sicht.js, InnenAnsicht.jsx, kriseFinition.js ×2) ; le banc ① y aurait été rouge.

## Cible de compilation

`vite.config.js` : `build.target = ['safari14', 'ios14', …]`. C'est juste pour la SYNTAXE du code de l'app et des dépendances qui passent par le bundler : `static {}`, `#x in`, `??=` et les champs de classe sont réécrits, et 0 trouvaille dans ces morceaux. Je ne propose aucun changement de cible.
Ce que la cible ne fait pas :
- elle ne transforme pas le contenu d'une regex (lookbehind : réécriture à la main, garde-statique ①) ;
- elle ne polyfille aucune API (c'est le rôle de `src/lib/kompat.js`) ;
- elle ne touche pas un fichier copié tel quel par `?url` (voir n° 1).

## Démarrage

- Morceaux de l'entrée : `index`, `vendor-start`, `rolldown-runtime`.
- Importés aussitôt par l'entrée : `geteilt`, `vendor`, `App`, `stil`, `pont`, `SakraMappe`, `AssistentFrage`, `maKatalog`, `faulVorladen`, `MaSchlank`.
Résultat sur ces morceaux :
- **0 syntaxe qui jette**.
- **0 API absente d'iOS 15.0 qui ne soit pas posée par kompat.js**.
- Les usages de `structuredClone`, `Object.hasOwn`, `crypto.randomUUID` et `requestIdleCallback` (122) sont couverts par `kompat.js`. Il est évalué dans le corps de l'entrée, avant tout import dynamique. `vendor-start`, évalué avant lui, n'en contient aucun : son seul `BroadcastChannel` (supabase) est gardé.

## Constats hors démarrage (morceaux chargés à la demande)

| n° | morceau | forme | chargé | source | effet sur iOS 15.x | propriétaire | correctif proposé |
|---|---|---|---|---|---|---|---|
| **1** | `pdf.worker.min-*.mjs` | **bloc `static {}`** (Safari 16.4) dans `class WorkerMessageHandler` | à la demande (lecture d'un PDF) | `pdfjs-dist/legacy/build/pdf.worker.min.mjs` (6.2.108), copié **tel quel** par `?url` dans `src/lib/pdfjsLaden.js:45` | le worker ne se parse pas avant iOS 16.4. pdf.js retombe sur le « fake worker », qui importe le même fichier : même erreur. **La lecture des tickets de carburant PDF (kraftstoff/ocr.js) et l'aperçu des documents PDF (lib/dokument/geraet.js) tombent sur iOS 15.0–16.3.** | `src/lib/pdfjsLaden.js` (HOTFIX 03.11) | `?worker&url` au lieu de `?url` : le worker passe alors par le bundler (cible safari14). **Essayé** sur une copie : `static{` 0, polyfills core-js gardés (`withResolvers`). Une ligne. À valider par un banc Chromium qui ouvre un vrai PDF. |
| 2 | `sharepoint-*.js` | `new BroadcastChannel(…)` sans garde ×2 (Safari 15.4) | à la demande (SharePoint) | `@azure/msal-browser` (BrowserUtils.mjs:185, LocalStorage.mjs:35) | connexion SharePoint / Microsoft sur iOS 15.0–15.3 : ReferenceError | `src/sharepoint.js` | poser dans `kompat.js` un `BroadcastChannel` minimal (postMessage sans effet, close, addEventListener), marqué `kompat` comme les autres replis |
| 3 | `pdf-*.js` | `Promise.withResolvers` ×27 | à la demande | pdf.js legacy | aucun : core-js (legacy) le pose avant usage | — | — |
| 4 | `pdf-*.js` | `AbortSignal.any` ×4 (Safari 17.4) | à la demande | pdf.js legacy : `AnnotationEditorUIManager.combinedSignal`, `TouchManager` | pas sur le chemin de l'app (`getDocument({ data })` + rendu d'une page, sans éditeur ni gestes) ; à surveiller si un éditeur PDF arrive | — | — |
| 5 | `pdf-*.js` | `findLast` (Safari 15.4) | à la demande | pdf.js legacy, `getPdfFilenameFromUrl` | pas sur le chemin : l'app passe `data`, jamais une URL | — | — |
| 6 | `tagesbericht-*.js` | `dialog.showModal` (15.4) | à la demande | `tagesbericht/components/SchreibFeld.jsx:50` | aucun : gardé (`typeof e.showModal == "function"`) | — | — |
| 7 | `geteilt-spaet-*.js` | 2 chaînes à lookbehind (données) | à la demande | `planspiel1215/lesen/fiche.gen.json#verboten[13]`, `[39]` | aucun écran blanc (try/catch) ; filtres inactifs sur iOS < 16.4 | — | **déjà fait** : `reprise/quellen-verboten-1218` @ 76659753e6 (repli `lib/lookbehindErsatz.js`, pose n) |
| 8 | `geteilt-*.js`, `html2canvas-*.js` | `Intl.Segmenter` | — | — | aucun : gardé, et présent depuis iOS 14.1 | — | — |

Aucun de ces fichiers n'est à QUELLEN : je n'ai rien corrigé. Le n° 1 est le seul défaut qui casse une fonction en service, et je recommande de le corriger en priorité.
