# I157e · les 12 « À FAIRE » de l'audit A61 (A61-112.txt @ 7e0d749a31) — porte A61 des bancs Chromium

Pour chaque banc, la règle est la même :
- les trois modules qui se déposent dans `src/modules/v2/kern/appTor.js` sont importés en `import * as` :
  `FaulerBildschirm.jsx`, `rechte.js` et `fixProfileSicht1216.js` ;
- la porte est remplie **à la main** : faul, hatRecht et meineProfile ;
- elle est **relue** dans appTor.js ;
- le banc vérifie « faul est une fonction » (avec hatRecht et meineProfile) et « écran monté, non vide ».

Base : l'essai `reprise/pose-1218-n-essai` @ f5f6772766. Branche : `reprise/c2-seul-a61-reste-1219`. Le rejeu des 165 bancs
revient à I162b : il n'est pas refait ici.

| # | Banc | Zone | Avant | Fait |
|---|---|---|---|---|
| 1 | scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs | libre | imports nommés ; porte lue par un typeof local | `import * as`, porte relue dans appTor.js (commit) |
| 2 | scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs | libre | déjà conforme | rejeu seul |
| 3 | scripts/c2-sicht-ma-tete/sicht-ma-tete.chromium.test.mjs | libre | déjà conforme (porteLeer) | rejeu seul |
| 4 | src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js | libre | seul faul était rempli et vérifié | hatRecht et meineProfile remplis et vérifiés (scène C) ; prod sans appTor.js : ligne `TOR-PORTE` ôtée → null (commit) |
| 5 | src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js | **interdite** | aucune porte | **patch** `planspiel1215/01-…` : scène `browser/planspiel.jsx` + assertions dans les 9 tests |
| 6-9 | src/modules/v2/ansicht/__tests__/c2-maquette-{nachweis,nutzen,pilot,tafel}.test.jsx | libre | déjà conformes (porteLeer, « écran monté, non vide ») | rejeu seul |
| 10 | src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx | libre | imports nommés | `import * as` ; « faul est une fonction » + écran monté non vide dans le test I149 (commit) |
| 11 | src/modules/v2/ansicht/__tests__/namen-releve-1219.test.jsx | libre | **aucune porte : FAUX VERT** | porte remplie et vérifiée ; écrans master non vides (rendu serveur ET texte Chromium) (commit) |
| 12 | src/modules/v2/ansicht/mz/__tests__/mz-1218-chromium.test.js | **interdite** (v2/ansicht/mz) | aucune porte | **patch** `mz/01-…` : porte dans la scène + un test « A61 » |

## Le faux vert de namen-releve
Avant la porte, les écrans du profil master ne rendaient presque rien : wochenplan 164 caractères, dossier/krise/vergleich
49, mz 454, ergebnis 881. Le relevé des noms ne mesurait donc rien. Avec la porte, ils rendent 970 à 1599 caractères, et les
noms inventés apparaissent : le relevé AUDIT-NOMS doit être refait sur cette base. Seules les 12 lignes master changent sur
210 (390 et 1280).

## Appliquer (zones interdites, BESOIN COMPTE 1)
```
git apply --check docs/plan-1217/compte2/besoins/I157e/mz/01-mz-1218-chromium-porte-a61.patch docs/plan-1217/compte2/besoins/I157e/planspiel1215/01-planspiel-1215-sicherheit-porte-a61.patch
git apply docs/plan-1217/compte2/besoins/I157e/mz/01-mz-1218-chromium-porte-a61.patch
git apply docs/plan-1217/compte2/besoins/I157e/planspiel1215/01-planspiel-1215-sicherheit-porte-a61.patch
```
Ces deux patchs ne touchent que des bancs (aucun écran, aucun CSS, aucune paie). Résultats : voir `PREUVE.md`.
