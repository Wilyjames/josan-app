# PREUVE-FAUL-T1 — coord/faul-hors-ligne a1f95e4a4 → 023358e58 (première relecture)

Relecteur adverse (LAUF 4), 06.11.2026. Tête relue : **023358e58**.

## VERDICT : ACCEPTÉ (023358e58) — aucun bloquant, aucun majeur ; 3 mineurs.

## Identité et portes
- `git diff a1f95e4a4 023358e58 | git patch-id --stable` = `d5752b0035d031705e144fb7210799e17a575450` (conforme).
- `scripts/v10/lauf4/liens.mjs --plan --controle` 0 (7487 gestes) ; `refus-motif-leer.mjs` 0 violation.
- ESLint des 5 fichiers touchés : 0. Build prod : 0 (121 assets, borne 140) ; `dist/sw.js` porte 20 fichiers MA.
- Invariants : legacy/App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree rc 0 contre a1f95e4a4, coord/lenteur, coord/lenteur-suite, k3/deploy-t23 et toutes les coord/* touchant sw.js / vite.config.js / scripts/lib.

## Bancs (build réel, vrai SW)
| Banc | 023358e58 |
|---|---|
| sw-ma-vorrat.test.js + 12 fichiers voisins du SW / chunk-plan (107 tests) | 107/107 |
| `ma-offline.mjs --modus offline` | VERT : 13/13 au cache, 13/13 s'importent hors ligne, 25 /assets (borne 140) |
| `ma-offline.mjs --modus coupure` (B-1bis) | VERT : 0 navigation, 0 vite:preloadError, 39/39 entrées gardées |

## Mutants du relecteur (sondes/mut-faul-t1.sh, cible : sw-ma-vorrat.test.js)
- Tués : R1 saveData ignoré, R2 coupure en route ignorée, R3 re-téléchargement de l'existant, R4 404 mis au cache, R6 delete sur échec, R7 appel retiré de install, R9 fermeture d'imports retirée, R10 CSS retirées.
- Survivent : R5 (install qui lève après maVorratLaden — aucun test n'exige que install se résolve), R8 (échéance AbortController retirée).

## Points jugés
1. B-1bis : `fetch` seul dans le SW, aucun `import()`, aucun `delete` ; R6 tué ; banc coupure vert.
2. waitUntil : `maVorratLaden` ne peut pas rejeter (try externe, try par fichier) ; l'install n'échoue donc pas. Ceinture absente (R5 survit) → mineur m-1.
3. Coût : mesure relecteur (brotli q11) écrans 105 Ko + geteilt-spaet 176 Ko ≈ 281 Ko br hors ce que le MA charge déjà (geteilt/stil/vendor sont dans la fermeture d'App). Écart avec les 219 Ko annoncés = méthode de compression. saveData et onLine respectés (R1/R2 tués). Safari n'expose pas `connection` : téléchargement toujours. Acceptable.
4. `PLAN.plugin` n'est lu qu'à vite.config.js l.33 (`.concat(PLAN.plugin, …)`) ; `chunkPlan()` rend un objet neuf, seul appelant vite.config.js. Neutre.
5. Mise à jour : nouveaux hachages seulement (`c.match`) ; les anciens fichiers MA restent jusqu'à `beschneideCache` (borne 140, plus anciens d'abord, insertion à l'install donc après les fichiers de l'ancienne build). Pas d'accumulation au-delà de la borne.

## Mineurs
- m-1 public/sw.js:180 — `await maVorratLaden()` sans `.catch` : sûr aujourd'hui, mais une régression future qui le ferait rejeter bloquerait l'install (SW figé). Ceinture `.catch(() => {})` + test (R5).
- m-2 public/sw.js:138/155 — échéance par fichier (15 s) sans budget global : en « lie-fi » (onLine vrai, rien ne répond) 20 × 15 s = 300 s + kernVorladen sans échéance → atteint la limite d'événement de Chrome (~5 min) : install abandonnée, retentée plus tard (pas de perte, mais mise à jour retardée). Budget global ~60 s conseillé ; R8 survit (échéance non testée).
- m-3 l'install attend le vorrat (~1,47 Mo br sur une build neuve, dont 1,2 Mo que la page chargerait de toute façon) avant skipWaiting : l'annonce « neue-version » arrive plus tard sur réseau lent.
