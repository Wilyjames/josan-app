# RELAIS P — perf:planspiel_saeubern_spaet_1219 (19.12.2026, ~13:44 UTC) — WIP, à reprendre

Base : prod 1aa1542ff2. Branche : reprise/p-saeubern-spaet-1219 (ce commit). Ordre COORD2 12:12Z (« clé AUS + fiche »).

## PASSÉ (mesuré, banc VITESSE 4 messen-p4.mjs, build factice + double local, Fast 3G, CPU ×4, chefin 1280, 1 tour chacun)
- Cause : `src/modules/planspiel1215/lesen/fiche.js` est dans le morceau partagé `geteilt-spaet`, évalué au démarrage de l'app.
  Au chargement du module : l.64 nettoie TOUT le relevé (`elementSaeubern` sur chaque élément) et l.405 `ELEMENT_IDS =
  Object.keys(RELEVE.elemente)`. Profil CPU du démarrage : `ficheSaeubern.js` 550 ms (appelant : fiche.js:64 ← geteilt-spaet:1).
- Code (3 lignes COMPLÉTÉES, aucune ajoutée, fiche.js seul) :
  · l.60 : import `perfSchalterAn` (lib/imLeerlauf.js) + `export const SAEUBERN_SPAET_SCHALTER = "perf:planspiel_saeubern_spaet_1219"` ;
  · l.64 : `releveSauber()` (le même calcul) ; AUS : `{ ...RELEVE_ROH, elemente: releveSauber() }` comme hier ; AN : `elemente` est
    un getter mémorisé (nettoyé au premier accès, même fonction, même liste verboten posée l.63) ;
  · l.405 : AN, `ELEMENT_IDS` = clés de `RELEVE_ROH.elemente` (mêmes clés, même ordre : fromEntries(entries.map) les garde).
- Profil démarrage clé AN (après l.405) : ficheSaeubern ABSENT du profil (< seuil), fiche.js absent. Avant l.405 : la l.405 seule
  redéclenchait le nettoyage (578 ms).
- menu / repos (1 tour, bruit) : AUS 5 225 / 25 598 ms ; AN 5 093 / 25 065 ms. Pas de conclusion sur le menu sans médiane.

## FUTUR (à faire, dans l'ordre)
1. Le coût passe à la PREMIÈRE lecture d'une fiche (ouverture du Planspiel, appDaten.jsx:65 → lesenFiche). Mesurer l'ouverture
   du Planspiel (schirme du hotfix planspiel-schnell, survol + clic) avec les 3 clés du hotfix AN, et saeubern_spaet AUS / AN,
   médiane de 5. Si l'ouverture perd > 100 ms : nettoyer en repos après la vague (requestIdleCallback, au plus 5 s) sous la clé AN.
2. Banc src/modules/planspiel1215/lesen/__tests__/saeubern-spaet-1219.test.js : AUS → elemente est une propriété simple,
   elementSaeubern appelé au chargement ; AN → 0 appel avant le premier accès ; pour TOUS les ids, lesenFiche AN deep-equal AUS
   (avec et sans ohneMaquette) ; ELEMENT_IDS identiques (ordre compris). Porte : perfStartLeserSetzen((n) => n === CLÉ).
3. Fiche docs/schalter/perf-planspiel-saeubern-spaet-1219.md (clé en backticks l.1, Retour) ; fichenIndex par
   scripts/zwilling-fichen-index.mjs (--pruefen) ; schalterManifest : NE PAS lancer messung-schalter-manifest.mjs (interdit COORD2
   12:20Z) → demander à COORD2.
4. Bancs sous surveillant 1219c (PAIE_GARDE_MODUS=laden), UTC + Berlin, --maxWorkers=1 : garde-aus-octet ×4, garde-lecteurs,
   garde-epingles, les bancs de lesen/fiche (git grep -l "lesen/fiche" dans les __tests__), planspiel-1215, sicherheit.
   Build factice (VITE_SUPABASE_* = https://faux.supabase.co), 0 hôte, 0 lookbehind. Puis PRÊT à COORD2.
Outils : messen-p4.mjs = docs/plan-1217/outils/p-vitesse/ (bus reprise/plan-1217), copié NON SUIVI sous un autre nom
(scripts/vitesse-1218/messen.mjs est suivi : ne jamais l'écraser dans un commit).
