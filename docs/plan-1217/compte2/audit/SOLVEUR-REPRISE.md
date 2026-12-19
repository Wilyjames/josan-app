# C2-SOLVEUR-REPRISE (lot interne I52) — 19.12.2026

Branche `reprise/c2-solveur-reprise-1219`, créée depuis `reprise/c2-integration-1219` @fb60f911a4.

## Déjà là (non refait)
- Rien des lots F1 et F13 n'était dans l'intégration : fb0329a48d, 059a6eb9b8, 3d5b0e770f et b233e7a9f3 (c2-perf) n'étaient pas des ancêtres de fb60f911a4.
- La fiche `concept-v2-perf-1219.md` corrigée par C2-FICHEN (ligne **Rückweg**) se trouvait sur `reprise/c2-fichen-1219` : elle est reprise telle quelle, pas réécrite.

## Fusions (merge --no-edit, dans l'ordre)
| # | Source | Résultat |
|---|---|---|
| 1 | F1 `reprise/c2-solveur-1219` @fb0329a48d (contient c2-perf b233e7a9f3) | propre, 0 conflit |
| 2 | F13 `reprise/c2-solveur-schnell-1219` @059a6eb9b8 | 2 conflits, tous deux dans des fichiers générés (voir plus bas) |
| 3 | AUDIT-REVUE `reprise/c2-audit-revue-1219` @3d5b0e770f | propre, 0 conflit |

### Conflits et résolution
- `src/modules/zwillingRegler/leitstand/fichenIndex.json` : la version de l'intégration (`--ours`) a été gardée, puis le fichier a été régénéré par `node scripts/zwilling-fichen-index.mjs`. `--pruefen` donne 0.
- `src/modules/zwillingRegler/messung/schalterManifest.json` : même méthode (`--ours`, puis régénération par `node scripts/messung-schalter-manifest.mjs`). On passe de 1159 à 1160 clés et de 1098 à 1099 avec fiche ; la clé ajoutée est `concept:v2_perf_1219`, qui a sa fiche. Les clés sans fiche restent 61, comme sur la base.
- Aucun autre conflit. Les apports de l'intégration (zyklus-pur, rouges-base, banc-croise, zugang…) n'ont pas été touchés par la fusion.

## Rouges apparus après la fusion (verts sur la base, corrigés ici)
1. `architektur/__tests__/architektur-16-1-2.test.js` n° 5 : F1 (`ziel/praeferenzRang.js` lit `modell/ressourcen.js#praeferenzen`) crée une nouvelle arête **ziel → modell**. Le banc demande que §1b la note. J'ai donc ajouté l'arête dans `docs/v2-1216/architektur/ARCHITEKTUR-16.md` §1b.5 et dans le banc (`ziel: ["kern", "modell", "personal"]`). C'est la même méthode que la correction d'intégration be392a6ca3. Pas de cycle : modell n'importe pas ziel.
2. `ziel/__tests__/reinheit.test.js` : ce banc était déjà rouge sur la branche F13 elle-même, sans y être cité. Les moteurs ziel atteignent maintenant `personal/suchenSchnell.js` (F13, par `personal/motor.js`, sans aucun import) et `modell/ressourcen.js` (F1, qui n'importe que kern). Les deux fichiers sont purs. Je les ai ajoutés nommément à la liste `erlaubt` ; la vérification `verboten` (supabase, réseau, stockage) et la règle sur la paie s'appliquent toujours. Aucun moteur n'a été modifié.

## Banc audit-revue-1219
Les 6 `it.fails` (écarts liés au solveur et à solveur-schnell non fusionnés) sont passés en `it`, avec l'en-tête mis à jour. Résultat : 11/11 verts en UTC et à Berlin.

## Bancs (chaque fichier seul, --maxWorkers=1, UTC et Europe/Berlin)
Verts : suchen-schnell-1219 (égalité AN/AUS sur 200 mondes, 6/6), modell-ressourcen-1219, praeferenz-rang-1219, gesamt-modell-1218, szenario/{krise, profile, schalter, reinheit}, personal/{motor, lesen, quellen, reinheit, fragen}, anschluss/{gesamt-1218, anschluss-lesen-1217}, loeser-1218, abwaegung-1219, abwaegung-rang-1219, banc-croise-8-1-1219, kreuz-8-1-1219, ziel-haus-1219, architektur-16-1-2, vertraege-16-3, keine-paie, hf-ios/garde-statique, audit-revue-1219, et tous les bancs de `ziel/__tests__`, `szenario/__tests__` et `personal/__tests__`. En tout : 40 fichiers × 2 fuseaux.

Rouge préexistant, nommé : `szenario/__tests__/faisable-1219.test.js`, 1 test sur 19 (« aucun fichier hors de v2/szenario n'importe anfrage.js ni anfrageTor.js »). Il échoue de la même façon sur fb60f911a4. Il est confié à C2-FAISABLE-ROUGE et n'est pas corrigé ici.

## Clés
- `concept:v2_perf_1219` (F13) : la fiche passe le contrôle (**Profil** en allemand, **Rückweg** au format c2registre, « Empfehlung: an »). `scripts/c2-fichen/pruefen.mjs --check` : 51 fiches, 0 manque. Avec la clé AUS, `suchenSchnell` n'est jamais appelé et la sortie est identique (banc d'égalité).
- `concept:v2_modell_1218` (F1, clé existante du compte 1) : la fiche garde volontairement l'avertissement « ne pas allumer sans lecteurs réels projet/LV ». Je n'ai pas ajouté « Empfehlung: an » ; c'est à décider par le compte 1.

## Règles
- Diff par rapport à la base : rien dans la paie, les fichiers épinglés ou les zones interdites, aucune migration. Aucun `<select>`, aucun px (hors 1px), aucun lookbehind ajouté.
- Build factice (URL faux.supabase.co, clé « faux ») : EXIT 0, 148 assets. Deux hôtes supabase réels apparaissent dans `dist`. Ils apparaissent aussi, à l'identique, dans le build de la base fb60f911a4 avec les mêmes variables, et viennent de la carte `produktion` de `src/supabase.js`, alimentée au build. Cette fusion ne les a donc pas apportés, mais le critère « 0 hôte réel » n'est pas rempli sur la base non plus.
