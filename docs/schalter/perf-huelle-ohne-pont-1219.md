# `perf:huelle_ohne_pont_1219` — pont.js et sa fermeture hors de `geteilt` (interrupteur de BUILD)

I104b C2-LANGSAM-GETEILT, 19.12.2026 (compte 2). Interrupteur de **build** lu par `scripts/lib/chunk-plan.mjs` (donc par
`vite.config.js`) : aucune lecture d'`app_config`, aucune ligne d'écran, aucune migration, aucune donnée.

**Profil** : kein Bildschirm, kein Profil sieht etwas anderes — nur die Aufteilung der Dateien beim Build ändert sich (welcher Morceau welches Modul trägt). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Clé** : variable de build `VITE_PERF_HUELLE_OHNE_PONT_1219` = `an` (environnement du build, ou la ligne `"VITE_PERF_HUELLE_OHNE_PONT_1219": "an"` dans `build-schalter.json`). AUS par défaut.

**Rückweg** : variable absente ou ≠ « an » (ligne retirée de `build-schalter.json`, puis rebâtir) → `HUELLE_OHNE` n'est pas appliquée,
`dist/` est **identique à l'octet** au build d'avant (vérifié, `diff -r`, pose n essai f07082ce10). Rien à faire côté base.

**Empfehlung: an** — aber NUR solange `vernetzung:pont_1218` AUS ist (gemessen: « bedienbar » 1,5–2,2 s früher, dieselben Bytes). Ist der Pont AN, **aus** lassen : dann lädt der Pont `geteilt-spaet` (1 259 Ko gz) schon bei 7,4 s, mitten im Download von `geteilt`/App, und « bedienbar » kommt 7,0 s SPÄTER.

## Valeurs par défaut
Aucune valeur à régler : variable de build absente = AUS (la Hülle d'aujourd'hui, `dist/` identique à l'octet) ; seule la valeur « an » est lue, toute autre valeur vaut AUS. Rien à faire côté base.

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
Build factice (toutes les `VITE_SUPABASE_*` = https://faux.supabase.co, 0 hôte réel), pose n essai f07082ce10 + ce patch ; 193 fichiers des deux côtés (≤ 400).

**Statique (graphe du build)** : `geteilt` 8 949 → 8 047 Ko minifiés, **2 570 → 2 326 Ko gz** ; fermeture index + App 4 206 → 3 963 Ko gz.

**Réel** (`boot-echt.mjs`, 390 × 844, Fast 3G 562,5 ms / 180 000 o/s, CPU ×4, à froid, médiane de 3 après un Vorlauf jeté, avant/après alternés) :

| rôle · TZ | bedienbar AUS → AN | Ko gz statiques avant bedienbar | empreinte DOM | pageerror |
|---|---|---|---|---|
| chefin · UTC | 30 986 → 29 516 ms (**−1 470**) | 5 560 → 5 559 | identique | 0/0 |
| master · UTC | 30 992 → 28 772 ms (**−2 220**) | 5 560 → 5 559 | identique | 0/0 |
| chefin · Berlin | 30 991 → 29 442 ms (**−1 549**) | 5 560 → 5 559 | identique | 0/0 |
| master · Berlin | 30 871 → 29 340 ms (**−1 531**) | 5 560 → 5 559 | identique | 0/0 |
| chefin · UTC · **Pont AN** (read_from) | 30 974 → 37 983 ms (**+7 009**) | 5 568 → 5 567 | identique | 0/0 |

**Franchement : les octets avant « bedienbar » sont les mêmes** (−1 Ko). Le gain vient de l'ORDRE, pas du volume : `geteilt`, qui
bloque App, est 244 Ko gz plus petit ; la fermeture du pont part dans `geteilt-spaet`, que le démarrage tire de toute façon (voir
ci-dessous), mais plus tard, en parallèle. Le transfert total jusqu'à « bedienbar » ne baisse pas.

**Pourquoi `geteilt-spaet` est chargé au démarrage (AUS comme AN)** : `src/legacy/App.jsx:1626` fait
`import("../modules/lohn/einstellungen/repository.js")` dès le démarrage (P1 P49, `lohn:einstellungen`) ; le préchargement de cet import()
(cible de paie, non ouverte) demande `geteilt-spaet`, qui part donc entier (≈ 1 Mo gz) avant « bedienbar ». Trouvé par la pile de l'initiateur (build avec
sourcemaps). App.jsx est épinglé et la cible est de la paie : rien changé ici, signalé comme besoin.

## Bancs
- `src/__tests__/c2-langsam-geteilt-1219/huelle-ohne-pont.test.js` (9 cas, graphe factice) : ROUGE 3/9 sans le patch → VERT 9/9, UTC et Berlin.
- Voisins du découpage (AUS) : k4-chunk-plan, r35-chunk-gruppen, q11 faul-klein, m8 huelle-leitstand, zero-pr-ma-l-04, perf-c2-1114 asset-grenze : verts UTC et Berlin.
- `src/__tests__/c2-langsam-geteilt-1219/boot-echt.mjs` : démarrage réel des deux `dist/` (390, Fast 3G, CPU ×4), empreinte DOM, pageerror.
- Garde des cycles d'I109 (`reprise/c2-seul-garde-cycles-1219` @7399d46a85, `cycles-scenes-1219.test.js`, copiée le temps du banc) : 9/9 UTC et Berlin, variable AUS et AN (pas de retour d'`init_logic$17`).
- `src/modules/v2/__tests__/keine-paie.test.js` : 417/419, les 2 rouges préexistants seuls (zweiterStand.js, HeuteZuerst.jsx — pris par C1).
