# L13 · correctif V2_HOSTS (planspiel:fiche_vertrag_1221) — 21.12.2026, 05:29 UTC / 06:29 Europe/Berlin

Branche `c3/planspiel-fiche-vertrag-fix-1221`, partie de la prod 2aab7d64a8, fusionnée en avant avec la prod a51a2db41e.
V2_HOSTS, zeit.test.js et recette.test.js : identiques à la prod (aucun BESOIN).

| Mesure (UTC et Europe/Berlin, mêmes résultats) | prod a51a2db41e | branche |
|---|---|---|
| treffer « V2_HOSTS » (zeit.test.js) | 10 lignes, dont 4 `ficheVertrag1221.js → anschluss/{appStand,echt,vertragEcht,teilRechnen1220}.js` | 6 lignes, **0 ligne ficheVertrag** |
| fiche-vertrag-1221 | vert | ①②③ et ④-2 verts, **④-1 rouge** (BLOQUÉ, ci-dessous) |
| recette.test.js (R33), pilot-173-174 | verts | verts |
| voisins src/modules/v2 + src/modules/planspiel1215 (11 344 tests) | 59 rouges UTC, 60 rouges Berlin | 0 nouveau rouge hors ④-1 (les écarts ENOENT de la série large rejoués seuls : 240/240 verts) |

## Parties
- §16.4 « Rechenzeit der Woche » : **FAISABLE** — voie 1 : `LADEN` charge (import() à la demande, clé AN seulement) l'hôte
  inscrit `innenMotor.jsx` (V2_HOSTS : appStand.js, echt.js) et prend `MONTAGE_LESER.quartiere` (+ `bereit: E.laufBereit`, mêmes
  cibles, même ligne). Le banc ④-1 prouve que LADEN se charge (il tombe sur `lageVertragAlle`, pas sur le chargement).
- §16.3 « Vertragsprüfung der Woche » : **BLOQUÉ** — « nicht verfügbar » (clé de lecture AN et calcul fait). Cause :
  `anschluss/vertragEcht.js` n'est la cible d'aucun hôte inscrit ; la recopie (voie 2) entraînerait le moteur des contrats
  (audit16.js, zeit/vertraege.js, kern/zeit.js) et des lectures de clés : refusée.
- §16.4 « Neu gerechnet » (Teil-Neuberechnung) : **BLOQUÉ** — « nicht verfügbar ». Cause : `teilStand` lit l'état du module
  `teilRechnen1220.js` (pas pur, aucun hôte inscrit).
- « Vertragspriorität » : inchangée (Projekte, « nicht gelesen »).

## Captures 390 (carte-390.mjs --vues=vues-fiche-vertrag-1221.mjs, Berlin)
avant = prod a51a2db41e, après = branche (clés AN) : fiche « Zeit », gare 4, Teil-Neuberechnung. Écart : la scène n'a aucun
état du relais → la lecture s'arrête à « nicht gelesen » avant les lignes ; les mots sont donc les mêmes avant et après
(« nicht verfügbar » n'apparaît qu'avec un état réel). Texte visible : texte-avant-berlin.json, texte-apres-berlin.json.
