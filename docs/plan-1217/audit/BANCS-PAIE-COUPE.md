# C2-BANCS-PAIE-COUPE (I63) — 19.12.2026 · les 40 bancs du compte 2 qui chargent la paie

Branche `reprise/c2-bancs-paie-coupe-1219`, depuis `reprise/c2-einmal-pur-1219` @fc5adecbc5. Aucun code de l'app touché,
aucun fichier de paie ouvert (outil : `scripts/c2-mutation/paie-bancs-scan.mjs --auteur COMPTE2` : 40 → **39**).

Méthode : pour chaque banc, les « maillons » = fichiers qui importent directement un chemin « lohn », imports statiques
suivis, `vi.mock` du banc respectés. Même après une coupe de `data/backendFlag.js`, il reste `lib/roles.js` (qui importe
`kontoProfile` de `lib/lohnKontoProfile.js`) sur 24 bancs et `styles/refonte/index.js` (qui compose `REFONTE_LOHN_CSS` de
`styles/refonte/lohn.js` dans le CSS global) sur 15 bancs.

## « autres » — coupé (1)
| banc | coupe | force |
|---|---|---|
| `v2/modell/__tests__/parcours-concept-4-1-4-2.test.js` | `vi.mock(data/backendFlag.js)` → `{ schalterAn }` (la clé est toujours passée en 3e argument) + garde `evaluatedModules` sans « lohn » (afterAll + cas) | aucune mutation dans liste-1219 → `liste-paie-coupe-1219.mjs` : 4/4 ROUGES UTC + Berlin (idempotence, profil, AUS, garde faux lohnFaux1219.js) ; 27/27 verts, aucune assertion retirée |

## « droits » — non coupés → BESOIN COMPTE 1 (coupe côté app : `roles.js` ne devrait pas tirer `lohnKontoProfile.js`) (24)
Raison commune : le maillon qui précède la paie est `lib/roles.js`, la matrice des droits et des profils. Ces bancs
vérifient des écrans ou des sources filtrés par profil (droits, portes, 403, sicht, pilote par profil). Un mock de roles.js
changerait ce qu'ils vérifient (règle c). Les bancs à 11–23 maillons tirent en plus woche.js, durchfuehrung, zeitbefund,
material… : une coupe en ferait des coquilles.

| banc | maillons (backendFlag coupé) |
|---|---|
| `v2/__tests__/modes-10-3-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/__tests__/rechte-c2-ecrans-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/__tests__/rechte-planspiel-1219.test.js` | parents 18: lib/roles.js lib/woche.js modules/durchfuehrung/logic.js modules/material/logic.js modules/zeitbefund/abrechnung.js lib/lnwMater |
| `v2/__tests__/rechte-v2-1219.test.jsx` | parents 17: lib/roles.js lib/woche.js modules/durchfuehrung/logic.js modules/zeitbefund/abrechnung.js modules/material/logic.js lib/lnwMater |
| `v2/__tests__/rechte-v2-weitere-1219.test.jsx` | parents 23: lib/roles.js lib/woche.js modules/durchfuehrung/logic.js modules/notifications/repository.js modules/notifications/ereignisse.js |
| `v2/ansicht/__tests__/montages-c2-1219.test.jsx` | parents 17: lib/woche.js modules/durchfuehrung/logic.js lib/roles.js modules/zeitbefund/abrechnung.js modules/material/logic.js lib/lnwMater |
| `v2/ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` | parents 17: lib/woche.js modules/durchfuehrung/logic.js modules/zeitbefund/abrechnung.js modules/material/logic.js lib/lnwMaterial.js module |
| `v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` | parents 11: lib/woche.js modules/notifications/repository.js modules/notifications/ereignisse.js modules/zeitbefund/istSchritte.js lib/roles |
| `v2/ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/pilotbranche/__tests__/pilot-branche-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` | parents 17: lib/woche.js modules/durchfuehrung/logic.js lib/roles.js modules/zeitbefund/abrechnung.js modules/material/logic.js lib/lnwMater |
| `v2/ansicht/zwilling/__tests__/relecture-graphe-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | parents 1: lib/roles.js |
| `v2/auditreste/__tests__/audit-reste-1219.test.jsx` | parents 11: lib/woche.js modules/notifications/repository.js modules/notifications/ereignisse.js modules/zeitbefund/istSchritte.js lib/roles |
| `v2/kanal/__tests__/chat-ereignis-1219.test.jsx` | parents 6: lib/roles.js modules/chat/logic.js lib/woche.js lib/lnwMaterial.js lib/lnOptimierung.js lib/lnAbgleich.js |
| `v2/pilot/__tests__/pilot-profil-1219.test.js` | parents 1: lib/roles.js |
| `v2/szenario/__tests__/arbeit11.test.js` | parents 1: lib/roles.js |
| `v2/vergleich/__tests__/vergleich-r11-1219.test.js` | parents 23: lib/zwilling/machbarkeit.js lib/woche.js lib/planungsAssistent.js lib/bedarfsprognose.js modules/verwaltung/logic.js modules/ein |

## « styles » — non coupés → BESOIN COMPTE 1 (15)
Raison : le seul maillon est `styles/refonte/index.js`, qui compose la feuille de style globale (`styles.js css`). Ces
bancs posent cette feuille ENTIÈRE dans chromium (`page.setContent(<style>${css}…`) et mesurent l'écran : la couper
changerait la page mesurée (règle c). Remarque : `styles/refonte/lohn.js` est du CSS (`REFONTE_LOHN_CSS`), pas du calcul de
paie ; il n'est classé « paie » que par son nom. Piste côté app : le renommer ou le sortir du motif lohn*.

| banc |
|---|
| `v2/ansicht/__tests__/c2-maquette-choix.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-maoptionen.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-nachweis.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-nutzen.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-pilot.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-stammqualitaet.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-strategie.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-tafel.test.jsx` |
| `v2/ansicht/__tests__/c2-maquette-zeit.test.jsx` |
| `v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` |
| `v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` |
| `v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js` |
| `v2/ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js` |
| `v2/ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js` |
| `v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` |

## Vérifications
- parcours-concept-4-1-4-2 seul, `--maxWorkers=1`, UTC ET Europe/Berlin : 27/27, grep `failed|skipped|:: *$` vide.
- Mutations (`muter.mjs --bancs-locaux`) : 4/4 ROUGES UTC, 4/4 ROUGES Berlin.
- `paie-bancs-scan.mjs --auteur COMPTE2` : TOTAL 39 ; tous auteurs : 87 / 266.
- Build factice, les 6 `VITE_SUPABASE_*` à faux : 148 assets, seul hôte `faux.supabase.co` (0 hôte réel). `distPruefen` cite quand même `index-*.js` : `faux.supabase.co` n'est pas dans sa liste `FAUX_HOTES`.
