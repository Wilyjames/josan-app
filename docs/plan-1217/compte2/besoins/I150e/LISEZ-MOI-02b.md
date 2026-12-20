# I150e · 02b remplace 02 (`fix:ma_plan_std_1219`, Plan du Mitarbeiter « Std. »)

**`02b-maplan-std.patch` remplace `02-maplan-std.patch`.** N'appliquez pas les deux. Le patch 01 d'I150e ne change pas.
Écrit par I163c (compte 2, 19.12.2026), à la demande de COORD2 (06:42).

## Pourquoi 02 n'est pas posé
02 crée la fiche `docs/schalter/fix-ma-plan-std-1219.md`. Avec `git am`, l'auteur de cette fiche est COMPTE2 : c'est donc une
fiche c2 au sens de la règle C2_FICHE. Mais sa clé n'était pas dans `LECTEUR` de `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js`.
Le test « chaque fiche c2 … est une clé de la liste » devenait donc rouge.

Ajouter la clé à la liste ne suffisait pas. Le lecteur de 02 passe par un alias (`planStdAn("…") === true`), et la règle §2bis ①
ne le reconnaît pas : elle n'accepte que `=== "an"`, `schalterAn(` ou `= schalterAn) … === true`.

## Ce que 02b change, par rapport à 02
Le contenu reste le même : la ligne 177 de `maDesign2/plan/Plan.jsx`, la fiche et le banc Chromium `scripts/c2-maplan-std/` sont
identiques à l'octet. Deux points changent, et aucun ne relâche une règle :
1. **Lecteur littéral** :
   - l'import devient `import { schalterAn } from "../../../lib/schalterKarte.js";`, sans alias. Plan.jsx n'avait pas d'autre
     `schalterAn`, donc il n'y a pas de collision ;
   - la ligne 177 lit `schalterAn("fix:ma_plan_std_1219") === true`, en « an » strict ;
   - comme dans 02, aucune ligne n'est ajoutée au fichier.
2. **La clé est inscrite au banc c2** : `"fix:ma_plan_std_1219": "../maDesign2/plan/Plan.jsx"` est ajoutée dans `LECTEUR`, et
   le compte passe de 65 à **66** sur la tête 50d9ecb7db. Aucune exception n'est ajoutée, et aucun test n'est retiré ni assoupli.

## Appliquer (série complète, dans cet ordre, sur reprise/pose-1218-n-essai @ 50d9ecb7db)
```
git am docs/plan-1217/compte2/besoins/I150e/02b-maplan-std.patch      # 66 clés
git am docs/plan-1217/compte2/besoins/I163b/02-stunden-std.patch       # Stunden, même clé
git cherry-pick 09873ecc77                                             # I158 : crée src/modules/v2/zeit/anzeigeDatum.js
git am docs/plan-1217/compte2/besoins/I163b/01-ausfuehrung-datum.patch # 67 clés
node scripts/zwilling-fichen-index.mjs && node scripts/messung-schalter-manifest.mjs
```
I163 (83688946a1) est déjà dans la tête (« fusion I163 », 87f8ecc1ac).

## Mesuré sur cet arbre (UTC et Europe/Berlin, chaque fichier seul, `--maxWorkers=1`)
Voir le PRÊT d'I163c. `c2-cles-2bis-1219` : 150/150. `maplan-std.chromium` : 4/4. `pruefen.mjs --check` : 0 manque.
