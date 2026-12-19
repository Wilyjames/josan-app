# `perf:planspiel_ouverture_1219` — la ville du Planspiel affichée avant son image

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = la ville d'hier, à l'octet, image comprise (banc `ouverture-1219-browser` : empreinte relevée sur la base 0dcde1d995 (hotfix-planspiel-1219), relevé refait sur la prod e975655dc8 le 19.12 : identique, UTC = Berlin).
* Plan 1217, 19.12.2026, fenêtre P, décision COORD (« ultra rapide », feu vert a+b+c). Lue par `perfSchalterAn()`
  (`src/lib/imLeerlauf.js`) dans `src/modules/planspiel1215/host/schalter.js`, qui pose la porte
  `window.PL_OUVERTURE_1219` ; la ville la lit dans `docs/planspiel-1215/plan/p3-karte.js` et `p1-daten.js`
  (`src/modules/planspiel1215/host/planspiel.gen.js` régénéré par `scripts/planspiel-1215/app-bauen.mjs`).

## Ce qui se passait (banc VITESSE 4 `--supa-gzip --dok-koepfe --prod-cache`, Chefin, Fast 3G, CPU ×4, 1280)
Avec `perf:planspiel_vorladen_1219` AN (code déjà chargé, lectures parties au survol), le clic sur « Planspiel » lançait
UNE tâche de ≈ 2,9 s : le démarrage de la ville, dont ≈ 1,2 s pour peindre l'image de TOUTE la ville (`cacheBauen` →
`stadtMalen`), puis les longueurs des voies du décor (`getTotalLength` / `getPointAtLength`). Ville visible ≈ 3,4–3,8 s.

## AN
1. L'image de toute la ville est peinte juste APRÈS le premier affichage (premier cadre, puis `requestIdleCallback`,
   au plus 1,5 s) ; en attendant, le fond seul derrière la ville SVG. Puis la même suite de repeintures qu'AUS.
2. Le décor (lumières des voies, tour du Regelkreis, donc les mesures de chemins) attend cette image.
3. Chaque texte n'est nettoyé qu'une fois (`klarRoh` mémorisé : fonction pure, mêmes sorties).
Seul l'ORDRE change : au repos, l'image, le SVG et le conteneur ont la même empreinte qu'AUS (banc `ouverture-1219-browser`).
La marque `performance` `pl-stadt-gemalt-1219` date l'image (AN seulement).

## Mesure (banc VITESSE 4, même build, 2 tours alternés, ville SVG visible après le clic)
Base hotfix-planspiel-1219 0dcde1d995 (prod + hotfix, SANS `perf:planspiel_vorladen_1219` : le code de la ville part au clic) :

| | AUS | AN |
|---|---|---|
| 1280 | 7 068 / 7 359 ms | **5 925 / 6 092 ms** |
| 390 | 6 405 / 7 235 ms | **5 804 / 5 684 ms** |

Essai 813997e1de, AVEC `perf:planspiel_vorladen_1219` AN (code préchargé, lectures au survol) :

| | AUS | AN |
|---|---|---|
| 1280 | 3 549 / 3 777 ms | **2 362 / 2 640 ms** |
| 390 | 3 586 / 4 273 ms | **2 257 / 2 873 ms** |

L'image de toute la ville suit ≈ 0,7–1 s après la ville SVG (marque `pl-stadt-gemalt-1219`).

## Mesure combinée sur la prod e975655dc8 (hotfix-planspiel-schnell-1219, 19.12, fenêtre P)
Même banc, AUS = les trois clés `perf:planspiel_vorladen_1219`, `perf:planspiel_ouverture_1219`,
`perf:planspiel_blatt_layout_1219` AUS ; AN = les trois AN. Survol 300 ms puis clic ; ville SVG peinte (cadre), ms après le clic.

| profil, largeur | tours | AUS (médiane) | AN (médiane) |
|---|---|---|---|
| chefin 1280 | 5 | 8 250 | **2 443** |
| chefin 390 | 5 | 7 928 | **2 780** |
| teamleiter 1280 | 3 | 7 804 | **2 248** |
| einsatzleiter 1280 | 3 | 7 826 | **2 460** |

Limite : AN, l'image de toute la ville est peinte ensuite (≈ 4,0–4,7 s) et le fil principal reste occupé jusque-là ;
« ville prête au geste » (Playwright, fil libre) : médiane AN 5 633 (1280) / 5 786 (390) contre AUS 8 459 / 7 935.

## Retour arrière
Clé absente ou ≠ « an » : rien ne change. Aucune ligne dans `PlanspielTor.jsx` ni `appDaten.jsx` (épinglés).
