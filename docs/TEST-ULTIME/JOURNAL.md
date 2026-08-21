# TEST-ULTIME — PHASE 3 — AXES A1..A15

Le worker initialise les axes au HANDOFF-2. Un axe n'est SEC qu'après deux sweeps consécutifs sans nouveau défaut.

- **22.08 · worker 47** — `RETEST P1 l.195` point ⓒ `fahrgemeinschaft` : **CLOS,
  PASS-JOUÉ**. 4 gestes métier joués en production (`Einsteigen`, `Einsteigen`
  répété → refus, `Aussteigen`, `Einsteigen` sous nom divergent), 5 onglets
  mesurés à 5 états sur un **seul build** (`index-D86QtGqF.js`). `IDENTITY` et
  `STATUS` levés à l'écran. NO-REENTRY prouvé (`v29` immobile sur commande
  répétée). Un faux positif écarté par contrôle (l'écart de l'onglet
  `Vorschläge` venait du **jour**, pas du nom). Production rendue à l'identique :
  `app:stammdaten` **v298** / 8 car., `state:fahrgemeinschaft` **v32** / siège
  vide. Console 0/0, réseau **407/407 en [200]**. Aucun code touché, aucun
  défaut neuf. La ligne `l.195` reste **OPEN** pour son seul point restant :
  ⓓ la condition de sortie de la réserve `woche#weekAuslastung`.
