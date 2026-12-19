# `perf:huelle_ohne_pont_1219` — pont.js et sa fermeture hors de `geteilt` (interrupteur de BUILD)

I104b C2-LANGSAM-GETEILT, 19.12.2026 (compte 2). Interrupteur de **build** lu par `scripts/lib/chunk-plan.mjs` (donc par
`vite.config.js`) : aucune lecture d'`app_config`, aucune ligne d'écran, aucune migration, aucune donnée.

**Profil** : kein Bildschirm, kein Profil sieht etwas anderes — nur die Aufteilung der Dateien beim Build ändert sich (welcher Morceau welches Modul trägt). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Clé** : variable de build `VITE_PERF_HUELLE_OHNE_PONT_1219` = `an` (environnement du build, ou la ligne `"VITE_PERF_HUELLE_OHNE_PONT_1219": "an"` dans `build-schalter.json`). AUS par défaut.

**Rückweg** : variable absente ou ≠ « an » (ligne retirée de `build-schalter.json`, puis rebâtir) → `HUELLE_OHNE` n'est pas appliquée,
`dist/` est **identique à l'octet** au build d'avant (vérifié, `diff -r`, pose n essai f07082ce10). Rien à faire côté base.

**Empfehlung: an** — MESSWERTE_PLATZHALTER

## Le défaut (performance seulement)
`lib/vernetzung/pont.js` n'est importé QUE par `import()` (`lib/vernetzung/pontHoerer.js`, dans START), et seulement sous la clé
`vernetzung:pont_1218` AN. Mais `chunk-plan.mjs` met dans la Hülle la fermeture statique de **tout** `import()` fait par START :
pont.js y entraînait `ereignis.js` → `ausfuehren.js` → `wirkung/*` et le reste, soit **129 modules, 1 273 Ko bruts**
(`renderedLength`) dans `geteilt`, chargé au démarrage par App, **clé du pont AUS comprise**.
Vérifié sur le graphe : rien d'autre de la Hülle n'importe `ereignis.js` ni `ausfuehren.js` en statique (`lauf.js`,
`pupitreDaten.js`, `V2Ausfuehrung.jsx` y arrivent par des `import()` hors START).

## Ce que fait l'interrupteur
| valeur au build | effet |
|---|---|
| **AUS** | `HUELLE_OHNE` ignorée : la Hülle d'aujourd'hui, le même découpage, `dist/` identique à l'octet |
| **AN** | la racine `import()` `/src/lib/vernetzung/pont.js` ne compte plus dans la Hülle. Un module que la Hülle atteint aussi autrement y reste. Sa fermeture va là où rolldown la range hors Hülle (`geteilt-spaet`, morceau `pont`) |

## Mesures
MESSWERTE_TABELLE

## Bancs
- `src/__tests__/c2-langsam-geteilt-1219/huelle-ohne-pont.test.js` (9 cas, graphe factice) : ROUGE 3/9 sans le patch → VERT 9/9, UTC et Berlin.
- Voisins du découpage (AUS) : k4-chunk-plan, r35-chunk-gruppen, q11 faul-klein, m8 huelle-leitstand, zero-pr-ma-l-04, perf-c2-1114 asset-grenze : verts UTC et Berlin.
- `src/__tests__/c2-langsam-geteilt-1219/boot-echt.mjs` : démarrage réel des deux `dist/` (390, Fast 3G, CPU ×4), empreinte DOM, pageerror.
