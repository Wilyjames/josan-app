# I178 · c2 — C2-ZEIT-ERGEBNIS (deux bancs qui marchent dans src/ sans lire la paie)

Branche `reprise/c2-besoins-i178-1219`, sur `origin/reprise/pose-1218-n-essai` @ `3bacf4b2ad`.
Aucun fichier de `src/` n'est changé sur cette branche : seulement deux patchs et ce LISEZ-MOI.

## A) `zeit/01-zeit-marche-sans-paie.patch` — pour le propriétaire de `src/modules/v2/zeit/__tests__/zeit.test.js`
Le fichier n'est pas c2 (créé par « v2 R-A vague 2 », 48 commits REPRISE, 4 COMPTE2) → patch, pas de branche c2-seul.

Le test « AUS = l'app identique : hors src/modules/v2… » parcourt tout `src/` et LIT chaque `.js/.jsx/.mjs`,
donc `LohnAusgleichHinweis.jsx`, `woche.js`, etc. Le test « §20 / ADAPTATION » parcourt aussi `src/`.
Le patch :
- ajoute `PAIE_NAME` (celle de C, avec `/i`) et `istPaieName(p) = PAIE_NAME || /(^|\/)lohn/i` sur le chemin relatif ;
- l'applique AVANT `statSync` / `readFileSync` dans les DEUX marches (AUS et §20) — le dossier `src/modules/lohn` n'est même pas parcouru ;
- ajoute une contre-épreuve : `src/X/LohnY.jsx`, `src/modules/lohn`, `src/lib/woche.js` rejetés ; `src/X/austrittLohnGlocke.js` gardé.

Effet à savoir : un fichier de paie qui importerait v2 n'est plus contrôlé par ce banc (il ne peut plus être lu). Aucune
garde de paie retirée ; la marche devient plus stricte.

## B) `ergebnis/01-ergebnis-1218-liste-reepinglee.patch` — pour le propriétaire de `v2/ansicht/ergebnis` (V2 R9.3, zone interdite c2)
Cause du rouge (bisect sous wache, chaque banc seul, `--maxWorkers=1`) :

| état | UTC | Berlin |
|---|---|---|
| tête nue `3bacf4b2ad` | 4/6, 2 rouges : `lecture refusée (LohnAusgleichHinweis.jsx)` (PAIE_NAME sans `/i`) | idem |
| + `I160j/01-paie-name-casse-C.patch` (C) | 5/6 : liste épinglée périmée | idem |
| + 01 + `I160k/ergebnis-1218/01` | 5/6 : liste encore périmée | idem |
| + 01 + **ce patch** | **6/6**, `[wache] 382 lectures, 0 paie` | **6/6**, idem |

Donc : ni défaut c2 (clé AUS et fiche passent, ① vert), ni code de l'écran — **banc périmé** + casse de PAIE_NAME.
La liste épinglée (bancs qui importent l'écran) reçoit `c2-i161d-1219/echt-r46-r47-wochen-1219.test.jsx`, `allumage-21`,
`moteurs-1216-tete`, `r2-kreuz-1219-chromium` ; **`moteurs-1216-prod` n'y est plus** (I148k, option (a) : il n'importe plus
l'écran). Ce patch REMPLACE `I160k/ergebnis-1218/01` et `I161e/ergebnis-1218/01` (qui ne s'appliquent plus ensemble).
**Il dépend de `I160j/01` (C)** et s'applique par-dessus : sans 01, la marche tombe encore sur la paie (refusée par la wache).

## Preuves
Surveillant : `paie-garde.wache.mjs` de `origin/reprise/c-paie-scripts-1219` (copie de travail, non committée).
- zeit (tête + patch A) : 34/34 en UTC et en Europe/Berlin, `[wache] 297 lectures, 0 paie`, `failed|skipped` vide.
  Fenêtre `date -u` : Sat Dec 19 09:50:19 → 09:50:27 UTC 2026.
- Contre-épreuve de la wache dans le worker vitest : un banc jetable qui lit `src/X/LohnY.jsx` (nom factice, inexistant)
  reçoit `code = "PAIE"` (et non ENOENT), en UTC et Berlin — la garde couvre bien le processus du banc.
- ergebnis (tête + I160j/01 + patch B) : 6/6 en UTC et Berlin, `[wache] 382 lectures, 0 paie`, `failed|skipped` vide.
  Fenêtre `date -u` : Sat Dec 19 09:51:42 → 09:51:49 UTC 2026.
- Le banc zeit tel quel (sans patch) n'a PAS été lancé (ordre).
