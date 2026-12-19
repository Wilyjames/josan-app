# `perf:planspiel_ouverture_1219` — la ville du Planspiel affichée avant son image

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = la ville d'hier, à l'octet, image comprise (banc `ouverture-1219-browser` : empreinte relevée sur la base 813997e1de).
* Plan 1217, 19.12.2026, fenêtre P, décision COORD (« ultra rapide », feu vert a+b+c). Lue par `perfSchalterAn()`
  (`src/lib/imLeerlauf.js`) dans `src/modules/planspiel1215/host/codeVorladen1219.js`, qui pose la porte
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

## Mesure (même build, 2 tours alternés, vorladen AN + survol)
| 1280 | AUS | AN |
|---|---|---|
| ville SVG visible (Playwright) | 3 549 / 3 777 ms | **2 362 / 2 640 ms** |
| premier cadre avec la ville (rAF dans la page) | 3 196 / 3 412 ms | **2 051 / 2 272 ms** |
| image de toute la ville peinte | (dans la même tâche) | 3 313 / 3 740 ms |

## Retour arrière
Clé absente ou ≠ « an » : rien ne change. Aucune ligne dans `PlanspielTor.jsx` ni `appDaten.jsx` (épinglés).
