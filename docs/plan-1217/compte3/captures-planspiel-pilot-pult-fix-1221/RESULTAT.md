# L11 · correctif V2_HOSTS (planspiel:v2_pilot_pult_1221) — 21.12.2026, 05:29 UTC / 06:29 Europe/Berlin

Branche `c3/planspiel-pilot-pult-fix-1221`, partie de la prod 2aab7d64a8, fusionnée en avant avec la prod a51a2db41e.
V2_HOSTS, zeit.test.js et recette.test.js : identiques à la prod (aucun BESOIN).

| Mesure (UTC et Europe/Berlin, mêmes résultats) | prod a51a2db41e | branche |
|---|---|---|
| treffer « V2_HOSTS » (zeit.test.js) | 10 lignes, dont `PilotPult.jsx → ansicht/pilot/V2Pilot.jsx` | 9 lignes, **0 ligne PilotPult** |
| pilot-pult-1221 | vert | ①②③⑤ verts, **④ rouge** (BLOQUÉ, ci-dessous) |
| recette.test.js (R33), pilot-173-174 | verts | verts |
| voisins src/modules/v2 + src/modules/planspiel1215 (11 344 tests) | 59 rouges UTC, 60 rouges Berlin | 0 nouveau rouge hors ④ (les écarts ENOENT de la série large rejoués seuls : 240/240 verts) |

## Parties
- §17.1 « Reihenfolge L0–L7 » : **FAISABLE** (aucun import de v2). Profils inchangés : PILOT_SICHT est une constante pure,
  recopiée à l'identique (`["chefin", "master"]`, comme V2Pilot.jsx:27 ; voie 2).
- §17.3 + §17.4 « Phasen und Ablauf » : **BLOQUÉ** — affiche « nicht verfügbar ». Cause : aucun hôte inscrit dans V2_HOSTS ne
  rend `ansicht/pilot/V2Pilot.jsx` de façon synchrone (ReglerSeite.jsx n'a que `pilotHost.jsx`, qui charge l'écran à la demande ;
  son import est en plus épinglé par pilot-ecran-1219). Le banc ④ exige les octets de V2Pilot → rouge. La clé reste AN.

## Captures 390 (scripts/planspiel-pilot-pult-1221/pilot-390.mjs, Berlin)
avant = prod a51a2db41e, après = branche : `avant-17-1-reihenfolge` → `apres-17-1-reihenfolge` (identiques en mots),
`avant-17-3-phasen` → `apres-17-3-phasen` (« nicht verfügbar »), `avant-einsatzleitung` → `apres-einsatzleitung` (rien).
Texte visible : texte-avant-berlin.json, texte-apres-berlin.json. Données inventées.
