# BESOIN COMPTE 1 — I160b (C2-DATENWAHL-REPLI, 19.12.2026) : datenWahl SANS lecteur réel rend encore la Kopie (clé AN)

Tête : `reprise/pose-1218-n-essai` @ c551ec33fe. Branche du compte 2 : `reprise/c2-seul-datenwahl-repli-1219b`.

## Ce qui a changé depuis la commande (lire d'abord)
La commande (I149e) visait `datenWahl` (`src/modules/v2/anschluss/schalter.js`, REPRISE 918983f5fe, zone interdite) qui
rendait la Kopie quand le lecteur réel rend null ou lève, avec `concept:v2_echte_daten_1217` AN. Sur 813997e1de c'était vrai
(5 écarts prouvés par la scène). **Le HOTFIX7 de C1 (2f742e3f78 / 4827b151a4) l'a déjà corrigé** : null ou exception →
`{ daten: null, echt: false, grund: "Echte Daten nicht gelesen…" }`. Conséquences :
- mon premier patch (sur 813997e1de, paramètre `leer` + clé `fix:v2_sans_kopie_1219`) est **abandonné** ;
- les patchs I159 `besoins/sans-kopie/03-lage-verdikte`, `04-lage-voll`, `05-terrain-ma` sont **sans objet** (doublons du
  HOTFIX7 : le `fiktiv` qu'ils remplacent n'est plus appelé en cas d'échec). Mesuré avant le HOTFIX7 : I159 01+02 + mon
  patch au lieu de 03–05 → `SANS_KOPIE_STRENG=1` 7/7 UTC et Berlin ; 01+02 seuls → rouge (F · lage, F · lageVoll, F · mz).
  01 (Stadt) et 02 (Szenarien) ne passent pas par datenWahl : le HOTFIX7 les traite autrement (kopieGesperrt).

## Ce qui reste
| cas (echte_daten AN) | tête c551ec33fe | propriétaire | correctif |
|---|---|---|---|
| lecteur null / qui lève | null + « nicht gelesen » (HOTFIX7) | C1 | déjà là |
| **V2Tafel**, lecteur `v2LageFuerLeser` qui lève | **PLANTE** : « Cannot read properties of null (reading 'verdikte') » | COMPTE2 (49c83d489b) | branche c2 : `.daten \|\| { verdikte: [] … }` → Tafel « nicht gelesen » |
| `useV2Verdikte`, `echteVerdikte` qui lève | null ; V2LageKopf, HeuteZuerst, MZ, TerrainLeitung le tiennent | C1 | déjà là |
| **datenWahl sans `echt`** (aucun lecteur réel) | **la Kopie** | C1 (zone interdite) | **`datenwahl-ohne-leser.patch`** (1 ligne) |

En prod (4827b151a4, 6 clés AN ; et 1ec2cda549, hotfix7b) : V2Tafel n'existe pas → aucun plantage (rendu des écrans V2 avec exactement ces clés,
lecteur cassé, 3 profils : 0 plantage ; Selbst monté non vide dans Chromium).

## Le patch : `datenwahl-ohne-leser.patch`
`anschluss/schalter.js` l.16, ligne complétée (0 ligne ajoutée) : clé AN et `echt` absent → `{ daten: null, echt: false,
grund: "Echte Daten nicht gelesen" }`, comme le HOTFIX7 ; clé AUS → la ligne d'avant, à l'octet. Aucun appelant actuel ne
passe sans `echt` : c'est une ceinture, la règle C1 tenue jusqu'au bout.

## Preuve (arbre jetable = c551ec33fe + branche c2 + patch)
```
git apply docs/plan-1217/compte2/besoins/I160/datenwahl/datenwahl-ohne-leser.patch
DATENWAHL_STRENG=1 TZ=UTC           npx vitest run src/__tests__/c2-datenwahl-repli-1219 --maxWorkers=1   # 8/8
DATENWAHL_STRENG=1 TZ=Europe/Berlin npx vitest run src/__tests__/c2-datenwahl-repli-1219 --maxWorkers=1   # 8/8
```
Sans le patch, le banc normal attend exactement `BESOIN_C1 = { "datenWahl · ohne Leser" }` ; une fois posé, vider la liste
(`BESOIN_C1 = {}`) — un écart en moins est aussi rouge. Contre-épreuve : sur c551ec33fe sans le correctif c2, la scène est
rouge (« V2Tafel · wirft » en plus, et « V2Tafel, lecteur cassé » ✗). Bancs voisins : voir le rapport PRÊT I160.

## BESOIN COMPTE 1
1. Poser `datenwahl-ohne-leser.patch` (zone `v2/anschluss`) et vider `BESOIN_C1` du banc c2.
2. Ne pas poser I159 `sans-kopie/03`, `04`, `05` (doublons du HOTFIX7).
