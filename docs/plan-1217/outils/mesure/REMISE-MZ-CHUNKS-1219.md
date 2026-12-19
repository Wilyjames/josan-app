# REMISE V2-MZ — lot perf:mz_chunks_1219 (découpage du code sur le chemin Mein Zwilling), 19.12.2026 ~13:10Z

Ordre COORD2 13:01Z. Base : prod 7f05e7c1a7. Branche : `reprise/mz-chunks-1219` (cette remise + les outils de mesure).
**Aucun code d'app écrit pour ce lot.** Fenêtre arrêtée pour contexte > 200k (RECYCLE).

## Ce qui est établi (mesuré)
1. Fast 3G + CPU ×4, build factice, faux Supabase (outil `messen.mjs` ici) : menu ≈ 83 s, Mein Zwilling ≈ 103,5 s après le
   clic, 1280 comme 390. Après le clic, **24,3 Mo de JS** (27 fichiers) : geteilt 9,1 Mo, geteilt-spaet 4,4 Mo, stil 2,3 Mo,
   vendor 1,0 Mo, tagesbericht 0,6 Mo, index 0,6 Mo, vendor-start 0,5 Mo, geteilt-ma 0,4 Mo.
2. CPU ×4 sans freinage : Mein Zwilling 2,6–3,9 s (médianes), menu ≈ 2–3 s.
3. La file de lectures (perf:zwilling_vorrang_1219, branche `reprise/zwilling-vorrang-1219` @ 4fefd5917e) : AUCUN effet
   prouvé → en RÉSERVE (décision COORD2 13:01Z).

## Composition des morceaux (taille rendue AVANT minification, build de 7f05e7c1a7)
Relevée par un plugin de build qui ne lit que les ids de modules et `renderedLength` (aucune source ; ids de paie agrégés
en « <paie> ») : config temporaire `vite.analyse.tmp.mjs` = `vite.config.js` + `generateBundle` qui émet
`analyse-chunks.json` (recette dans le message de commit, rien de commité).
- **geteilt** 13,78 Mo, 1585 modules : zwillingRegler 1,33 · planspiel1215 1,32 · <paie> 0,58 · ln 0,54 · v2 0,50 ·
  lib/vernetzung 0,48 · tagesbericht 0,44 · lib/assistent 0,44 · projektierung 0,41 · kraftstoff 0,40 · material 0,37 ·
  lib/dokument 0,37 · unterkunft 0,31 · dokumentation 0,30.
- **geteilt-spaet** 6,05 Mo, 452 modules : planspiel1215 2,60 · zwillingRegler 0,69 · tagesbericht 0,45 · v2 0,28 · statistik 0,25.
- **stil** 2,27 Mo : styles.js 0,89 (FIGÉ à l'octet, règle) · styles/tagesbericht.js 0,35 · styles/refonte 0,28 · team 0,17.
- **index** (entrée) 0,88 Mo ; **vendor-start** 1,05 Mo (react-dom 0,46, supabase 0,35).

## Ce qu'il faut savoir avant de coder
- Le découpage est calculé par `scripts/lib/chunk-plan.mjs` (`PLAN.gruppen`, `vite.config.js` l.100–105) : start / vendor /
  vendor-start / stil / geteilt (src partagé par ≥ 2 morceaux) / geteilt-spaet (partagé des seuls écrans à la demande) /
  geteilt-ma. Bancs : `src/__tests__/r35-chunk-gruppen.test.js`, `k4-chunk-plan.test.js`. Un changement là est de BUILD :
  **non mettable sous clé** → preuve « app identique à l'écran » exigée (écrans MZ, Lage, Dossier, Wochenplan, Planspiel,
  UTC+Berlin, 0 paie) + seuls noms/tailles de chunks changent.
- Une clé AUS ne peut agir que sur des imports DIFFÉRÉS (`import()`) : un `import()` sous clé laisse le module dans le graphe
  statique tant qu'un import statique subsiste — il faut retirer l'import statique, donc l'effet sur les chunks existe même AUS
  (seul le moment du chargement change). À arbitrer avec COORD2.
- Piste la plus rentable : planspiel1215 (1,32 Mo dans geteilt + 2,60 Mo dans geteilt-spaet) et zwillingRegler (1,33 Mo) :
  trouver qui les importe STATIQUEMENT depuis le chemin du menu / de Mein Zwilling (P : `ficheSaeubern.js` exécuté au boot,
  appelant non trouvé ; host MZ `src/modules/v2/ansicht/mz/host.jsx`, `planspiel1215/host/quellen.js`).
  Outil : le graphe d'imports de `analyse-chunks.json` (`imports`, `dynamicImports`, `facade`) ou un parcours d'imports
  depuis `src/modules/tagesbericht/components/MeinZwilling.jsx` (épinglé : 0 ligne ajoutée) qui s'arrête AVANT tout chemin de paie.
- Pathspec paie (COORD2 12:06Z) : `':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'`.
- INTERDITS jusqu'au correctif de C : `scripts/messung-schalter-manifest.mjs`, `pruefen --alle`. schalterManifest : version prod.
- `scripts/paie-attrappe/` est SUIVI dans la prod : ne pas le supprimer.
- Mesure : `messen.mjs` (README ici) — Fast 3G ET `OHNE_NETZ=1`, médiane 5, `jsNachKlick` pour les tailles au clic.
