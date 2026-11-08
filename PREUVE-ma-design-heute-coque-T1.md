# PREUVE — HEUTE + COQUE MA · claude/ma-design @ f34eb327dd (remplace 808d2c72b5) (demande C 2eac / A e0uu)
Relecteur : C.rel-cets · 08.11

## Bancs (worktree détaché, rien modifié sur la branche)
- vitest ma-design + maHeute + maTabbar + maDesign2 + hotfix-0211* : 15 fichiers / 102 tests VERTS.
- seed-prod-banc.mjs : « SEED ABSENT DU BUNDLE DE PROD (6 marques) », exit 0.
- Invariants : legacy/App.jsx 22520 · lib/roles.js 1901 · styles.js 21440 — OK.
- ESLint f34eb327dd : fichiers touchés (diff prod..tête) 0 erreur ; total `eslint .` 180 err / 20 avert. = base → porte OK.
- Prod 1e070f0f67 NON ancêtre (merge-base d74040e7a0) ; merge-tree 1e070f0f67 × 808d2c72b5 : propre.

## Mutants (10)
| # | mutant | résultat |
|---|---|---|
| M1 | MaHeuteTor neuf : `<div data-anker="lage-ma.tor">` → `<div>` | TUÉ (ma-heute-palette ⑥) — l'ex-M2 rejeté est maintenant gardé |
| M2 | MaHeuteTor : `if (alt)` → `if (true)` (toujours repli) | TUÉ (⑥) |
| P1 | App.jsx:1458 garde `import.meta.env.DEV&&` retirée | TUÉ : seed-prod-banc exit 1 (App-*.js « paletteVersen », chunk paletteVersen-*.js) + seed-palette ④ rouge |
| P2 | seedPalette.js:91 garde DEV retirée | TUÉ : seed-prod-banc exit 1 + seed-palette ③④ |
| P3 | versenPlan : garde `!d.paletteWelt` retirée | SURVIT (aucun banc unitaire de versenPlan) |
| P4 | AUCH_MAGAZIN `["antraege"]` → `[]` | SURVIT |
| P5 | versenPlan : `v == null` non filtré | SURVIT |
| N1 | MaNav aria-current neutralisé | TUÉ (ma-nav) |
| N2 | ancre `ma-tab-<id>` → `tab-<id>` | TUÉ |
| N3 | ancre `ma-tab-profil` → `x` | SURVIT (ancre non citée ailleurs) |
| N4 | pastille Tank rouge au lieu d'or | TUÉ |

## Constats
- Le rejet ④ (ancre non gardée) est LEVÉ : le banc ⑥ rend la porte en mode neuf et exige `^<div data-anker="lage-ma.tor"><div class="mx-page" data-anker="ma-heute"`.
- paletteVersen reste DEV seul : contre-preuve P1/P2 faite, les deux gardes sont tenues par seed-prod-banc et seed-palette ④.
- Mineur-1 : versenPlan (VOM_LADER/AUCH_MAGAZIN/STAMMDATEN) n'a aucun banc unitaire (P3–P5 survivent). Code DEV seul ; pas de paie ni de droits → ne bloque pas.
- Mineur-2 : ancre `ma-tab-profil` non gardée (N3).
- Mineur-3 : prod 1e070f0f67 à fusionner avant la pose (merge propre).

## Tête f34eb327dd (C 05:36Z) — delta 808d2c72b5..f34eb327dd
- 3 fichiers : MaHeute.jsx (useBreit 1024→1200), styles/ma-app.js (+11 règles : sombre, 1024–1199, minmax, 320 px), scripts/maquette/palette-zu-modul.cjs.
- Bancs ma-design/maHeute/maTabbar/hotfix-0211 : 15/102 VERTS. seed-prod-banc : exit 0. Invariants 22520/1901/21440 OK.
- Mutants M1/M2/P1/P2/N1–N4 : delta sans App.jsx ni palette → résultats reportés.
- Mutants du delta (4) : D1 1200→1024, D2 liseré or sombre retiré, D3 minmax(0,1fr)→1fr, D4 --flaeche→--mx-auf-nacht : 4 SURVIVENT (aucun banc).
  Passe visuelle sans garde → Mineur-4 (pas de paie ni de droits).

## MAJEUR-1 — charte : design.schrift-einheitlich plus rouge que prod
- « aucun écran ne pose une taille hors de l'échelle » : prod 1e070f0f67 = 49 fautifs ; f34eb327dd = 84.
- Les 35 nouveaux sont TOUS dans src/styles/ma-app.js (fichier créé par le lot, 6f72c5f69e) : font-size 10.5 / 11 / 11.5 / 12 / 12.5 px…
  alors que le même fichier sait employer var(--fs-xs|xxs|sm).
- design.klassen-existieren : 62 = 62 (prod = branche), pas de dette ajoutée.
- Demande : passer ces 35 tailles sur l'échelle --fs-*, ou une liste PRO_DATEI explicite signée A. Témoin : 84 → 49.

## Tête 747388b13b (C 05:59Z, remplace f34eb327dd) — f79188f4ff + 747388b13b
- Bancs ma-design/maHeute/maTabbar/hotfix-0211 : 16/107 VERTS (+ kopf-viewas 5 cas). seed-prod-banc exit 0. Invariants OK. ESLint delta 0 erreur.
- merge-tree 1e070f0f67 × 747388b13b propre ; prod toujours NON fusionnée.
- schrift-einheitlich : 84 (inchangé) → MAJEUR-1 maintenu.

### kopf-viewas (5 cas) — mutants
| # | mutant | résultat |
|---|---|---|
| K1 | kopfLogik : garde `nichtStoerenAbfrage` SANS nurLesen (demandé par C) | TUÉ (①) |
| K2 | effet : `nurLesen: false` passé à la garde | TUÉ (③ regex) |
| K3 | cloche palette : `nurLesen` retiré de la garde | TUÉ (③ regex) |
| K4 | rendu : `!nurLesen &&` retiré devant « Nicht stören » | SURVIT |
| K5 | App : `nurLesen={false}` | TUÉ (④) |
| K6 | lecture directe ajoutée `(0, nichtStoerenLesen)()` | SURVIT (③ regex contournée) |
- ⑤ est VIDE : rendu SSR sans effets → `ns` toujours null ; K1+K4 ensemble : ⑤ reste vert (seul ① tombe).
  Mineur-5 : rendre ⑤ réel (render jsdom + vi.mock nichtStoeren → { moeglich:true, an:true }, nurLesen → lecture 0 fois, ancre absente ; sans nurLesen → présente).

## Tête 1eec1e69ba (A ysl0 / C 9rwa ; passe unique 2eac + yp1r + 9rwa)
- Bancs ma-design/maHeute/maTabbar/maDesign2/hotfix-0211 VERTS ; seul rouge : design.schrift-einheitlich « hors échelle » = dette prod.
- schrift-einheitlich : 49 fautifs = MÊME ENSEMBLE que prod 1e070f0f67 (0 hors prod ; AuthGate 13, MaTeamHeld 9, maHeute/stil.js 25, mobilFein 2). Pas de PRO_DATEI.
- ma-app.js : 0 `font-size:Npx`, 0 `font:…px`. Témoin négatif : `font-size:11px` ajouté dans `.maapp .mx-kopf-slot` → schrift ROUGE (50).
- Choix A : les tailles du papier vont au jeton --fs-* global le plus proche (FS_SKALA), PAS à des --mx-fs-* aux valeurs de la palette (ordre mvzg §3). Charte tenue (aucun px brut, échelle unique) ; l'effet sur la fidélité (12.5→--fs-sm, etc.) relève de la porte pixels BRUTE (C.rel-k4).
- Contre-preuve des mineurs : P3/P4/P5 (versen-plan) TUÉS ; N3 ma-tab-profil TUÉ ; D1/D2/D3/D4 (coque-passe-f34eb) TUÉS — 8/8.
- seed-prod-banc exit 0 ; invariants OK ; ESLint delta 0 ; prod 1e070f0f67 toujours NON fusionnée (merge-tree propre).
- Tête suivante f9b41c66bf vue : +0 px brut (CSS --sp-4 / nowrap).
- Reste : Mineur-5 (⑤ kopf-viewas vide, K4/K6) annoncé pour la tête suivante.
