# T36 · MaPlan sort d'App.jsx (train 36)

Fenêtre : M2.u-app1-a (adresse A.u-app1). Chef : chef-uniques-a. Branche : `a/t36-maplan-1112`.
Base : `a/chef-uniques-m3t2xt36-1112` @81a1752953 (T36 Stammdaten @81cd443fc7 + m3t2), puis fusions de hasinval @58134bb44d et de la prod c502a3e5b3.

## Ce qui bouge
- `src/modules/ma/MaPlan.jsx` (nouveau) : la fonction `MaPlan`, octet pour octet celle d'App.jsx l.20492–21218 de la base, plus 53 imports et `const {useEffect,useMemo,useRef,useState}=React`.
- `src/legacy/App.jsx` (jeton prêté par chef-uniques-a, remplacements seuls, 22520 lignes) :
  - l.20491 : commentaire ; l.20492 : `import { MaPlan } from "../modules/ma/MaPlan.jsx";` (import hissé par ESM) ; l.20493–21218 : vides ; l.21219–21220 inchangées (21220 = en-tête de MaStunden) ;
  - l.6933 : `export { Empty, MaBestZaehler, WeekPicker, Zeiterfassung, maSichtbareKarten };` ajouté (kvFarbe y était déjà) ;
  - l.71, 73, 74, 284, 376, 408, 409, 413, 448, 473, 476, 505, 512, 548, 583 : `/* eslint-disable-line no-unused-vars -- T36 : aussi importé par modules/ma/MaPlan.jsx */` en fin de ligne (extension du jeton ; l.71 après hasinval).
- Déclarations gardées dans App.jsx et exportées (décision chef-uniques-a : export, pas d'emport) : Empty (porte T28-2, l.922), WeekPicker, kvFarbe, Zeiterfassung, MaBestZaehler, maSichtbareKarten.
- La ligne 21134 (T28-2, m3t2) est partie avec le bloc telle quelle.

## Preuves d'égalité
- E1 `src/__tests__/t36/e1-maplan-gleicher-text.test.js` : texte 727 lignes, sha 9e3bf9ba76, 117 noms libres résolus vers les mêmes sources (fixture écrite sur la base seulement).
- E2 `src/__tests__/t36/e2-maplan-gleiches-dom.test.jsx` : rendu SSR par l'hôte `MA` sur /ma/plan, horloge figée, 6 cas + 1 témoin. Même HTML avant et après.
- eslint App.jsx : 0 erreur (1 avertissement préexistant l.4492) ; MaPlan.jsx : 0.

## Lecteurs et registres (iv)
- 1074 lecteurs du source d'App.jsx rejoués après le déplacement : 70 rouges, tous VERTS sur la base sans déplacement (worktree de comparaison) → transposés :
  - `src/__tests__/_quelle.js` : MaPlan.jsx dans AUSGELAGERT ; aides `bisNaechste` et `zeilenIndex` ;
  - 48 bancs : lecture directe → `quelle()` ; 11 comptes de lignes → `appAllein()` ; 4 bancs à position (bisNaechste/zeilenIndex) ; 2 aides de lecture ; `deckung-rot-pforten` (hôtes + MaPlan.jsx) ; registre `src/diagnose/schirme-nach-abbildung.json` (hôte de `ma-sakra-zeit`).
  - Aucune assertion retirée. Réécritures déclarées dans le commit (iv).
- Passe finale : 1078 lecteurs, 11479 tests, 0 rouge.
- Conditions : filtre navigateur officiel m2/filtre-nav-1112 @f020af9521 `--propres` (p068 et k4/duplikat écartés), `./node_modules/.bin/vitest`, env -u des 6 VITE_SUPABASE_* et des proxys d'outils, aucun navigateur, aucun npx.

## Drehbuch, BEWEIS, ORAKEL
- 29 citations de 24 lignes du bloc, toutes produites par l'instrument (aufruf, ankerQuelle, torOrt, « ancre relevée », motif) et positionnelles, la plupart déjà glissées. Aucune ne fixe un texte à sa ligne : pas de décision (c). Rien n'est touché ; kette.sh refait les kontrolle au montage, par l'instrument seulement. Une citation qui glisse se dit.

## Pour plus tard (FAUTES nommées)
- MaBestZaehler / maSichtbareKarten (App.jsx l.22506–22520) ne servent peut-être qu'à MaPlan : à mesurer, puis à emporter.
- Les 15 imports d'App.jsx muets pour eslint : à retirer quand App.jsx n'en a plus besoin (comme l'import mort l.314 de T36).
