# C2-EINMAL-PUR (I56) — 19.12.2026 · le banc einmal-1219 ne charge plus la paie

Base : `reprise/c2-integration-1219` @0b46020f32, + fusion de `reprise/c2-mutation-bancs-1219` @09c96b00c3 (banc einmal
renforcé et outil `scripts/c2-mutation/`, absents de 0b46). Aucun code de l'app touché ; aucun fichier de paie ouvert.

## 1. La chaîne (lignes d'import seulement, cible jamais ouverte)
- `einmal-1219.test.js:6` `import { ereignisEinmal as original, … } from "../../../zwillingZustand/assistenten.js";`
- `zwillingZustand/assistenten.js:12` `import { schalterAn } from "../../data/backendFlag.js";`
- `data/backendFlag.js` → `lib/lohnEntscheide1111.js` (chaîne la plus courte ; 37 autres fichiers lohn* atteints par
  backendFlag.js, par `laden.js → echtzeit.js → data/broadcast.js → lib/storage.js → lib/verlauf.js → lib/roles.js → …`
  et par `laden.js → ausfall.js → bestaetigung/repository.js → …`).

## 2. La coupe (côté banc)
`vi.mock` des trois maillons qui précèdent la paie, jamais d'un fichier de paie : `data/backendFlag.js` (seul symbole
lu par le graphe restant : `schalterAn`, clés absentes = AUS), `zwillingZustand/echtzeit.js` et `zwillingZustand/ausfall.js`
(utilisés seulement par le crochet, hors `ereignisEinmal`). `supabase.js` (import dynamique de laden.js, jamais
atteint : `rpc` toujours fourni) est mocké pour LEVER s'il est chargé. `ereignisEinmal` et `laden.js ereignisMelden`
restent les vrais. Aucune fixture, donc aucune valeur de paie possible.

## 3. Force conservée (scripts/c2-mutation/liste-einmal-pur-1219.mjs, `muter.mjs --bancs-locaux`)
7/7 ROUGES en UTC ET Europe/Berlin : einmal-cle-objektart, einmal-oubli-refus, einmal-nachher,
einmal-nachher-sur-refus (les 4 de MUTATION-BANCS), garde-copie-statique, garde-original-statique,
garde-original-dynamique (faux `lohnFaux1219.js`, aucune paie réelle).

## 4. Garde
`afterAll` + cas « registre des modules chargés » : `__vitest_worker__.evaluatedModules.fileToModulesMap` ne contient
aucun chemin « lohn » (registre vide = garde aveugle = rouge) ; cas « graphe statique » : `reinheit(assistenten.js,
{ halt })` coupé aux maillons mockés n'atteint aucun « lohn ».

## 5. Autres bancs v2 / c2 qui chargent la paie (outil : scripts/c2-mutation/paie-bancs-scan.mjs)
266 bancs scannés (`src/modules/v2/**/__tests__`, `scripts/c2-*`), 88 touchés. Auteur = auteur git de l'ajout du banc.
Familles : `lib/roles.js → lib/lohnKontoProfile.js` (moteur de droits : c'est ce que les bancs de droits testent),
`styles.js → styles/refonte/lohn.js` (feuille de style des bancs chromium), `data/backendFlag.js → lib/lohnEntscheide1111.js`,
`lib/woche.js → lib/lohn.js`. Un mock de ces maillons viderait la plupart de ces bancs de leur preuve : la coupe
propre est côté app (roles.js, backendFlag.js, styles.js ne devraient pas tirer lohn*) → décision demandée, non faite ici.

| auteur | banc → … → maillon → paie (longueur) |
|---|---|
| COMPTE2 | `__tests__/modes-10-3-1219.test.jsx → ansicht/V2Krise.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| COMPTE2 | `__tests__/rechte-c2-ecrans-1219.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `__tests__/rechte-planspiel-1219.test.js → modules/planspiel1215/host/quellenLeser.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
| COMPTE2 | `__tests__/rechte-v2-1219.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `__tests__/rechte-v2-weitere-1219.test.jsx → ansicht/mz/V2MeinZwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-choix.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-maoptionen.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-nachweis.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-nutzen.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-pilot.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-stammqualitaet.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-strategie.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-tafel.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-maquette-zeit.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/c2-zugang-1219-chromium.test.jsx → ansicht/__tests__/_c2-maquette-gemeinsam.js … styles/refonte/index.js → styles/refonte/lohn.js (5)` |
| COMPTE2 | `ansicht/__tests__/montages-c2-1219.test.jsx → ansicht/V2LageKopf.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (5)` |
| COMPTE2 | `ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx → ansicht/fristen/fristenHost.jsx … lib/roles.js → lib/lohnKontoProfile.js (6)` |
| COMPTE2 | `ansicht/inverse/__tests__/strategie-profile-1219.test.jsx → lib/fixProfileSicht1216.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
| COMPTE2 | `ansicht/karte/__tests__/liste-karte-1219-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| COMPTE2 | `ansicht/karte/__tests__/liste-karte-1219.test.jsx → ansicht/lage/V2LageVoll.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (5)` |
| COMPTE2 | `ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx → ansicht/terrain/V2TerrainMa.jsx … lib/woche.js → lib/lohn.js (4)` |
| COMPTE2 | `ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx → ansicht/pilot/V2Pilot.jsx … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx → ansicht/pilot/V2Pilot.jsx … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `ansicht/pilotbranche/__tests__/pilot-branche-1219.test.jsx → ansicht/pilot/V2Pilot.jsx … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx → ansicht/ressourcen/nachweisHost.jsx … lib/roles.js → lib/lohnKontoProfile.js (6)` |
| COMPTE2 | `ansicht/tafel/__tests__/tafel-1219.test.jsx → ansicht/V2LageKopf.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (5)` |
| COMPTE2 | `ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| COMPTE2 | `ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| COMPTE2 | `ansicht/zwilling/__tests__/relecture-graphe-1219.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| COMPTE2 | `ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx → ansicht/zwilling/V2Zwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| COMPTE2 | `ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| COMPTE2 | `ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `auditreste/__tests__/audit-reste-1219.test.jsx → ansicht/terrain/V2TerrainMa.jsx … lib/woche.js → lib/lohn.js (4)` |
| COMPTE2 | `kanal/__tests__/chat-ereignis-1219.test.jsx → modules/zwillingRegler/q2/chatProblem.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
| COMPTE2 | `modell/__tests__/parcours-concept-4-1-4-2.test.js → modules/ln/zeitbefundLnRegel1214.js … data/backendFlag.js → lib/lohnEntscheide1111.js (3)` |
| COMPTE2 | `pilot/__tests__/pilot-profil-1219.test.js → ansicht/pilot/V2Pilot.jsx … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| COMPTE2 | `szenario/__tests__/arbeit11.test.js → lib/roles.js … lib/roles.js → lib/lohnKontoProfile.js (2)` |
| COMPTE2 | `vergleich/__tests__/vergleich-r11-1219.test.js → modules/einsatzsteuerung/wochePruefen.js … lib/zwilling/machbarkeit.js → lib/lohn.js (3)` |
| Claude | `l0/__tests__/sechs-versuche.test.js → data/backendFlag.js … data/backendFlag.js → lib/lohnEntscheide1111.js (2)` |
| Claude | `propagation/__tests__/propagation.test.js → modules/zwillingZustand/zustand.js … data/backendFlag.js → lib/lohnEntscheide1111.js (3)` |
| Claude | `ressourcen/__tests__/r-c-lesen.test.js → modules/material/logic.js … modules/material/logic.js → lib/lohn.js (2)` |
| Claude | `ressourcen/__tests__/r-c-ressourcen.test.js → modules/unterkunft/entscheidung.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
| REPRISE | `anschluss/__tests__/ecrans-echt-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `anschluss/__tests__/ecrans-echt-1218.test.jsx → ansicht/planHost.jsx … lib/woche.js → lib/lohn.js (4)` |
| REPRISE | `anschluss/__tests__/einstellen-1218.test.js → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| REPRISE | `anschluss/__tests__/gesamt-1218.test.js → modules/einsatzsteuerung/wochePruefen.js … lib/zwilling/machbarkeit.js → lib/lohn.js (3)` |
| REPRISE | `anschluss/__tests__/lot5-signale-assistent-1218.test.js → lib/assistent/wissen/stellen.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
| REPRISE | `anschluss/__tests__/lot6-konvergenz-1218.test.js → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| REPRISE | `anschluss/__tests__/lot7-fortschritt-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `anschluss/__tests__/quellen-zeit-1218.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| REPRISE | `anschluss/__tests__/sicht-1218.test.js → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| REPRISE | `anschluss/__tests__/signal-zustaende-1218.test.jsx → data/backendFlag.js … data/backendFlag.js → lib/lohnEntscheide1111.js (2)` |
| REPRISE | `ansicht/__tests__/ecrans-172-1217-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/__tests__/ecrans-172-1217.test.jsx → modules/zwillingRegler/verhalten/AppZwilling.jsx … lib/woche.js → lib/lohn.js (3)` |
| REPRISE | `ansicht/__tests__/krise-selbst-1217.test.jsx → ansicht/V2Krise.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| REPRISE | `ansicht/ergebnis/__tests__/ergebnis-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx → ansicht/ergebnis/ergebnisHost.jsx … lib/roles.js → lib/lohnKontoProfile.js (6)` |
| REPRISE | `ansicht/krise/__tests__/krise-voll-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/krise/__tests__/krise-voll-1218.test.jsx → ansicht/V2Krise.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| REPRISE | `ansicht/lage/__tests__/lage-voll-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/lage/__tests__/lage-voll-1218.test.jsx → ansicht/lage/V2LageVoll.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (5)` |
| REPRISE | `ansicht/libellen/__tests__/libellen-1218.test.jsx → ansicht/libellen/PlanAbdeckung.jsx … lib/bedarfsprognose.js → lib/lohn.js (3)` |
| REPRISE | `ansicht/mz/__tests__/mz-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/mz/__tests__/mz-1218.test.jsx → ansicht/mz/V2MeinZwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| REPRISE | `ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/selbst/__tests__/selbst-faelle-1217.test.jsx → ansicht/V2Selbst.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (7)` |
| REPRISE | `ansicht/terrain/__tests__/terrain-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/terrain/__tests__/terrain-1218.test.jsx → ansicht/terrain/V2TerrainMa.jsx … lib/woche.js → lib/lohn.js (4)` |
| REPRISE | `ansicht/ueberwachung/__tests__/ueberwachung-r8-ansicht.test.jsx → ansicht/V2Selbst.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (7)` |
| REPRISE | `ansicht/ueberwachung/__tests__/ueberwachung-r8-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/warum/__tests__/warum-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/warum/__tests__/warum-1218.test.jsx → ansicht/V2LageKopf.jsx … data/backendFlag.js → lib/lohnEntscheide1111.js (5)` |
| REPRISE | `ansicht/warum/__tests__/warum-c2-1218.test.jsx → anschluss/__tests__/_rechte.js … lib/roles.js → lib/lohnKontoProfile.js (4)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-audit-1218.test.jsx → ansicht/zwilling/V2Zwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-d2-1218.test.jsx → ansicht/zwilling/V2Zwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-echt-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-echt-1218.test.jsx → ansicht/zwilling/V2Zwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `ansicht/zwilling/__tests__/zwilling-suite-1218.test.jsx → ansicht/zwilling/V2Zwilling.jsx … lib/roles.js → lib/lohnKontoProfile.js (7)` |
| REPRISE | `recette/__tests__/r30-relais-1218.test.js → lib/assistent/wissen/stellen.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
| REPRISE | `recette/__tests__/r34-ecrans-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `recette/__tests__/terrain-recette-1218-chromium.test.js → styles.js … styles/refonte/index.js → styles/refonte/lohn.js (4)` |
| REPRISE | `resilienz/__tests__/lesen.test.js → modules/unterkunft/entscheidung.js … lib/roles.js → lib/lohnKontoProfile.js (3)` |
|  | `ansicht/stadt/__tests__/stadt-1217.test.jsx → ansicht/stadt/V2StadtSchicht.jsx … lib/roles.js → lib/lohnKontoProfile.js (8)` |

## 6. Vérifications
- Chaque fichier seul, `--maxWorkers=1`, UTC ET Europe/Berlin : einmal-1219 12/12, keine-paie 315/315, keine-paie-jsx-1219
  9 + 49 attendus rouges, paie-garde-graphe-1219 5/5, et les 11 bancs fusionnés de MUTATION-BANCS verts ;
  grep `failed|skipped|:: *$` vide.
- Build factice : 148 assets, seul hôte `faux.supabase.co` (`distPruefen` : aucun fichier). ATTENTION : avec seulement
  `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` posées, les variables `VITE_SUPABASE_URL_PRODUKTION` / `_STAGING` du
  conteneur passent dans le bundle (2 hôtes réels). Il faut poser les SIX `VITE_SUPABASE_*` (liste PAARE de
  scripts/lib/banc-ohne-prod.mjs) à faux.
