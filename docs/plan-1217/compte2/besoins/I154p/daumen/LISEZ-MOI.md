# I154p · daumen — BESOIN COMPTE 1 : brancher fix:v2_daumen_ziel_1219 dans V2Stil (Teile.jsx)

**Demande** (RACCORD C1 08:4xZ) : `c2-zugang-1219-chromium` est rouge sur 8 des 22 écrans, en UTC comme à Berlin, et c'est
préexistant : des cibles font moins de 2.75rem au téléphone (390 px).
- Wochenplan : `button[zustand].v2e-vd` ≈ 127×28.
- Dossier : `button[szenario]` ≈ 90×36, `button[warumBaustelle]`, `button[klein].v2e-knopf`, `button[person]`.
- Vergleich, Strategie GF, Krise, Krise 16:40, Selbst et Stadt.

Ces écrans n'ont qu'une feuille en commun : `V2Stil` (`src/modules/v2/ansicht/Teile.jsx:9`). Les règles F12/F17 y vivaient sans clé,
avant que C1 `9f027c75d4` les retire.

**Déjà sur la branche c2** `reprise/c2-seul-zugang-daumen-1219` (fichiers c2 uniquement) :
- la clé `fix:v2_daumen_ziel_1219`, lue par `src/modules/v2/ansicht/daumen/schalter.js` ;
- la feuille `src/modules/v2/ansicht/daumen/stil.js` : `DAUMEN_CSS`, et `daumenCss()` qui rend `""` clé AUS ;
- la fiche `docs/schalter/fix-v2-daumen-ziel-1219.md` ;
- `fichenIndex.json` et `schalterManifest.json`, régénérés par leurs scripts ;
- le banc `src/__tests__/c2-zugang-daumen-1219/daumen-ziel-aus-octet.test.jsx` ;
- la carte du banc chromium (fichier COMPTE2), qui reçoit la clé AN.

**Ce patch** (`01-teile-v2stil-daumen.patch`, 3 fichiers, à poser par le compte 1) :
1. `src/modules/v2/ansicht/Teile.jsx` (C1) : 2 lignes existantes complétées, aucune ajoutée.
   - L'import de `./stil.js` reçoit à sa suite `import { daumenCss } from "./daumen/stil.js"`.
   - `V2Stil` devient `<style>{(v2EchteDatenAn() ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS) + daumenCss()}</style>`.
   - Clé AUS, `+ ""` : la même chaîne, donc la même feuille à l'octet.
2. `src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx` (zone interdite) : la garde ⑥ défait mot pour mot les deux ajouts,
   comme elle le fait déjà pour V2-VISUEL #160.
3. Un banc neuf, `src/__tests__/c2-zugang-daumen-1219/daumen-v2stil-an.test.jsx` : clé AN, V2Stil rend la feuille d'hier + `DAUMEN_CSS`,
   avec et sans données réelles.

**Bancs, tête ed033a29a9 + branche + patch** (chaque fichier lancé seul, `--maxWorkers=1`, UTC et Europe/Berlin) :
- `c2-zugang-1219-chromium`, clé AN : 21 passent + 1 expected fail (22), dans les deux fuseaux. L'it.fails « Stand TT.MM.JJJJ »
  (BESOIN I155b) était déjà là. Sur la tête nue : 8 échecs, 13 réussis, 1 expected fail.
- Les 24 fichiers de banc qui lisent `Teile.jsx` ou `V2Stil` (dont `warum-1218` 15/15, `zugang-c1-aus-1219` et `daumen-ziel-aus-octet`) :
  48 runs verts.
- `daumen-ziel-aus-octet` sous `paie-garde.wache.mjs` : 3/3, « [wache] 412 lectures, 0 paie ».

**Rückweg** : `git apply -R 01-teile-v2stil-daumen.patch`, ou la clé AUS, qui rend la feuille d'hier à l'octet.
