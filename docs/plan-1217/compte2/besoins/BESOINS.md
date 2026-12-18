# BESOINS COMPTE 1 — les patches prêts du compte 2 (lot F28, fenêtre C2-BESOINS, 19.12.2026)

Chaque « BESOIN COMPTE 1 » des PRÊTs de `docs/plan-1217/compte2/PRETS.md` (branche `reprise/plan-1217`) qui touche une zone
du compte 1 est ici, soit en **patch prêt à appliquer**, soit avec la **raison** pour laquelle il n'y a pas de patch.

- Les patches sont au format `git diff`, produits sur une copie jetable. Cette branche ne modifie AUCUN fichier du dépôt :
  elle ne contient que les `.patch` et ce fichier.
- Base : `origin/reprise/pose-1217-l` @ 6a43136fc0. Pour les patches qui dépendent d'une branche C2 : `origin/reprise/c2-integration-1219`
  @ 9f927aafe1 (elle contient pose-l et toutes les branches C2 citées).
- **Ordre d'application** : celui du tableau (`git apply docs/plan-1217/compte2/besoins/<n>-….patch`). 00 avant 01 et 03–09 ;
  12 avant 13 ; 14 **ou** 14b (pas les deux).
- Aucune ligne de paie lue ni touchée ; aucune garde affaiblie (les deux bancs adaptés gardent une liste fermée ou une
  égalité exacte) ; aucune porte de droits redéfinie ; aucun fichier épinglé ; pas de `<select>`, pas de px, « Std. ».
- Après application : régénérer par leurs scripts `fichenIndex.json` (`node scripts/zwilling-fichen-index.mjs`),
  `schalterManifest.json` (`node scripts/messung-schalter-manifest.mjs`) et le REGISTRE (`node scripts/v2-registre/registre.mjs`).

## Preuve cumulée

Les 17 patches (00–13, 14b, 15, 16) appliqués dans l'ordre sur c2-integration @ 9f927aafe1 : **23 bancs × UTC et Europe/Berlin,
46 exécutions, 550 tests, 0 rouge** (contrôle `grep -E 'failed|skipped|:: *$'` vide) ; `maxalter.mjs --check` à jour ;
build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`) : **146 assets, 0 hôte réel**.

## Les patches

| n° | PRÊT d'origine (branche @ sha) | fichier cible:ligne (pose-l) | ce que fait le patch | clé qui le garde (AUS = identique) | branches C2 à fusionner avant | preuve |
|---|---|---|---|---|---|---|
| 00 | C2-BESOINS (support des 01, 03–09) | `src/modules/signale1216/__tests__/signalPlan-1216.test.js:247` + fin | Banc ⑨ : « seule assistent_relais porte une clé » reste vrai pour toute clé hors d'une **liste fermée** de 11 types C2 ; chacun doit porter SA clé. Nouveau bloc ⑩ : sans sa clé (absente, « aus », « AN ») aucun type C2 n'apparaît dans `kanalFuer`, `planspielPlan`, `signaleFuerProfil` ; avec, il va au porteur, jamais à Lohn. | — (banc) | aucune | **prouvé** : apply --check pose-l ; signalPlan-1216 46/46 UTC+Berlin seul, 53/53 avec chacun des 01, 03–09 |
| 01 | C2-SIGNALE reprise/c2-signale-1219 @ 49d89015b7 (couvre les besoins de C2-LERNEN @ 5923740ce6, C2-NUTZEN @ ef229142d8, C2-RESSOURCES @ bbe5c5d568, C2-EQUIPE @ 2a8daad3a8) | `src/modules/signale1216/signalPlan.js` après l.325 (`assistent_relais`) | Les 4 entrées `lektion_revision`, `v2_falsch_bereit`, `v2_nachweis_neu_pruefen`, `team_posten_ohne_loesung` **recopiées** de `v2/propagation/signalEintraege.js` : PAS d'import (le banc ⑦ « le module n'importe rien » l'interdit). Règle ③ : destinataire = porteur du pas → la Teamleitung citée en plus par la vague 1 est retirée (elle voit le dossier). | `concept:v2_signal_eintraege_1219` | 00 (la fiche de la clé vient avec c2-signale) | **prouvé** : apply --check pose-l ; signalPlan-1216, anbindung-1216, signale-v2-verteilung-1217-pglite, tagesbericht-erinnerung-buero-1217-pglite, jumeau-motor-ids-1217-pglite verts UTC+Berlin |
| 02 | C2-SIGNALE @ 49d89015b7 | `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js:44,51` | Le banc de c2-signale disait « signalPlan.js n'est pas touché ». Il prouve maintenant que les 4 types y sont, sous la clé du lot, recopiés champ par champ de l'entrée d'origine. | — (banc) | c2-signale, puis 01 | **prouvé** sur pose-l + c2-signale et sur c2-integration : 19/19 UTC+Berlin |
| 03 | C2-PILOT reprise/c2-pilot-1219 @ 74f401a856 | `signalPlan.js` après l.234 (`traeger_ohne_recht`) | `v2_pilot_anhalten` (= `plan.js SIGNAL_ANHALTEN`) : chefin, sa décision (`eigene`), sofort, Frist 4 Std., sans pas du catalogue. | `concept:v2_pilot_1219` | 00 | **prouvé** (avec 00) : 53/53 UTC+Berlin |
| 04 | C2-VERGLEICH reprise/c2-vergleich-1219 @ a2d5626186 | `signalPlan.js` après l.142 (`ist_abweichung`) | `v2_vergleich_abweichung` : einsatzleiter, digest, Frist 1 Werktag, pas `d1_app_dossier#2` (« Entscheidung im Dossier festhalten »). La GF n'est PAS 2e destinataire : règle « GF seulement au 3e palier ». | `concept:v2_vergleich_1219` | 00 | **prouvé** (avec 00) |
| 05 | C2-EVENTS-FACTURES reprise/c2-events-factures-1219 @ 43224592b9 | `signalPlan.js` après l.212 (`rechnung_ueberfaellig`) | `rechnung_offen` : projektmanager + statistiker, **still**, sans Frist (Projekte/Rechnungen manuels : à lire seulement). | `concept:v2_events_factures_1219` | 00 | **prouvé** (avec 00) |
| 06 | C2-EVENTS-FACTURES @ 43224592b9 | `signalPlan.js` après l.224 (`nachtrag_entschieden`) | `auftrag_geaendert` : einsatzleiter + projektmanager + lnb, **still**, sans Frist (manuel). | `concept:v2_events_factures_1219` | 00 | **prouvé** (avec 00) |
| 07 | C2-CHAT-EREIGNIS reprise/c2-chat-ereignis-1219 @ cc0e8ad3db | `signalPlan.js` après l.168 (`ma_notfall`) | `chat_problem` : einsatzleiter (porteur de `d1_app_dossier#1`), sofort, Frist 4 Std. **Sans `vorher`** : `regel:problem_gemeldet` appartient déjà à `problem_gemeldet` (banc ① : une source = un type). Projektmanager non destinataire (règle ③). | `zwilling:chat_ereignis_1219` | 00 ; la migration 20261219503600 reste ta décision | **prouvé** (avec 00) |
| 08 | C2-STAMMDATEN-QUALITAET reprise/c2-stammqualitaet-1219 @ 8a11ec2b68 | `signalPlan.js` après l.247 (`dokument_auffaelligkeit`) | `stammdaten_unvollstaendig` : verwaltung + einsatzleiter, digest, Frist 5 Werktage (= 7 Tage). | `concept:v2_stammqualitaet_1219` | 00 | **prouvé** (avec 00) |
| 09 | C2-MAXALTER reprise/c2-maxalter-1219 @ f48b35ae09 | `signalPlan.js` après l.301 (`kette_schritt_wartet`) | `quelle_veraltet` : le propriétaire de la source (`traeger`), digest. | `concept:v2_maxalter_1219` | 00 | **prouvé** (avec 00). Les 8 entrées ensemble : 105/116 avec pas (≥ 90 %) |
| 10 | C2-EQUIPE @ 2a8daad3a8 et C2-REGISTRE reprise/c2-registre-1219 @ 3934b4ad63 | `scripts/v2-registre/registre.mjs:193` | Reconnaît les clés `_121\d` ; un module qui a déjà une clé `_1216/_1217` garde SEULEMENT celle-là (zeit garde « aktiviert »). | — | aucune ; puis régénérer REGISTRE | **prouvé** : sortie du registre identique sur pose-l sauf 1 ligne (`modell` reçoit `concept:v2_modell_1218` au lieu de « kein Schlüssel », stade inchangé « codiert ») ; registre-1217 6/6 UTC+Berlin |
| 11 | C2-PILOT-PROFIL reprise/c2-pilot-profil-1219 @ 6ac0003512 | `src/modules/v2/ansicht/schalter.js` fin (l.25) | Ré-exporte `v2SichtbarFuer` (de `pilot/profilTor.js`) pour les hôtes de la phase pilote ; les 7 lecteurs d'écran ne changent pas. + banc `ansicht/__tests__/schalter-profil-c2-1219.test.js`. | `concept:v2_pilot_profil_1219` (clé maître AUS = `schalterAn(clé)`) | c2-pilot-profil (ou c2-maquette qui la contient) | **prouvé** sur c2-integration : 30/30 UTC+Berlin ; keine-paie sans rouge nouveau |
| 12 | C2-MAXALTER @ f48b35ae09 | `src/modules/v2/anschluss/QuellenBand.jsx:13,69` + nouveau `anschluss/maxAlter.js` + fiche `docs/schalter/concept-v2-maxalter-1219.md` | La table générée (`maxalter.gen.json`, lue, jamais recopiée) passée à `quellenZeit({ maxAlter })`. Deux lignes existantes complétées, aucune ajoutée. Le banc de c2-maxalter « aucun lecteur » devient « un seul lecteur, sous sa clé ». + banc `anschluss/__tests__/maxalter-band-1219.test.js`. | `concept:v2_maxalter_1219` (AUS : `{}` = l'argument d'avant) | c2-maxalter | **prouvé** sur c2-integration : maxalter-band, maxalter-1219, quellen-zeit-1218, ecrans-echt-1218, zusatz-relais-1218, selbst-faelle-chromium verts UTC+Berlin |
| 13 | C2-MAXALTER @ f48b35ae09 (`appStand.js:26`) | `src/modules/v2/anschluss/appStand.js:14,54-58` (+ fonction avant l.67) ; `QuellenBand.jsx:69` | Une relecture RÉUSSIE sans changement (zusatz.js) confirme l'heure de lecture des champs relus. Pas pour le Wochenplan (un rendu n'est pas une relecture). Import sur une ligne existante (les `fichier:ligne` de la table maxAlter restent justes). + banc `anschluss/__tests__/appstand-relesen-1219.test.js`. | `concept:v2_maxalter_1219` (AUS : ni heure, ni version, ni réveil) | c2-maxalter, puis 12 | **prouvé** : 12 puis 13 sur c2-integration, bancs verts UTC+Berlin, `maxalter.mjs --check` à jour |
| 14 | C2-STAMMDATEN-QUALITAET @ 8a11ec2b68 (montage) | `src/modules/v2/ansicht/V2LageKopf.jsx:17,58` + nouveau `ansicht/stammqualitaet/stammQualitaetHost.jsx` ; `ansicht/tafel/__tests__/tafel-1219.test.jsx:141-142` | « Vom Büro zu erfassen » sous la Lage, sur les **mêmes 2 lignes** que `tafelDazu` (0 ligne ajoutée). Lage = écran du bureau → `buero` vrai. Le banc tafel qui fige ces 2 lignes est mis à jour (égalité exacte gardée). + banc `ansicht/stammqualitaet/__tests__/stammqualitaet-montage-1219.test.jsx`. | `concept:v2_stammqualitaet_1219` (AUS : l'élément lui-même) | c2-maquette @ bd9505b61d (contient c2-ecran-tafel et c2-stammqualitaet) | **prouvé** sur pose-l + c2-maquette : montage 3/3, tafel-1219 15/15, stammqualitaet-1219 18/18, ecrans-172 24/24, keine-paie 234/234, UTC+Berlin |
| 14b | idem | idem, contexte de c2-integration | Le même patch pour une base qui contient c2-integration (la ligne d'import voisine y est changée par c2-audit-04-05). | idem | c2-integration @ 9f927aafe1 | **prouvé** pour montage et stammqualitaet ; tafel-1219 ③ **déjà rouge sur c2-integration sans ce patch** (voir plus bas) |
| 15 | C2-SIGNALE-CYCLE reprise/c2-signale-cycle-1219 @ 63d843c1ca | `src/modules/v2/anschluss/signale.js:18,40,47` | `v2Signale` passe les marques par `markenAusSpuren` avant `signaleBilden` et rend `abgeleitet` (à écrire par `markeSetzen`). Inerte tant qu'aucun appelant ne passe la trace d'exécution (`spuren`) : aucune lecture de la trace n'existe encore dans anschluss. + banc `anschluss/__tests__/signale-zyklus-1219.test.js`. | `concept:v2_signal_zyklus_1219` (AUS ou sans trace : même sortie, sans champ de plus) | c2-signale-cycle | **prouvé** sur c2-integration : 4/4 + lot5 17/17 + signal-zustaende 15/15 + zyklus 10/10, UTC+Berlin |
| 16 | C2-STAMMDATEN-QUALITAET @ 8a11ec2b68 (point 2) | `src/modules/v2/anschluss/zusatz.js:15,26,34` | `zusatzLesen` porte `fuhrpark.fuehrerscheine` (déjà dans `state:fuhrpark`), rien d'autre (ni coûts). La famille « Führerschein-Klassen » passe de « nicht gelesen » à lue. Import sur une ligne existante. + banc `anschluss/__tests__/zusatz-fuehrerscheine-1219.test.js`. | `concept:v2_stammqualitaet_1219` | c2-stammqualitaet | **prouvé** : apply --check pose-l ; sur c2-integration 3/3 + zusatz-relais 6/6 + stammqualitaet 18/18, UTC+Berlin ; `maxalter.mjs --check` à jour |

## Besoins sans patch (et pourquoi)

| PRÊT d'origine | besoin | pourquoi pas de patch |
|---|---|---|
| C2-SOLVEUR reprise/c2-solveur-1219 @ f7119f93f9 / fb0329a48d | `anschluss/echt.js` : `mandat.praeferenz = {}` avant `zielSuche` | **Sans objet sur pose-l** : la lecture réelle (anschluss) n'appelle jamais `zielSuche` ; seuls `ziel/gewinn.js`, `ziel/probe.js`, `ziel/strategie.js` l'appellent. À poser le jour où un appelant réel existe. |
| C2-SOLVEUR @ fb0329a48d | lecteurs `welt.modell.inventar`, `fahrzeiten`, `anfahrten`, `e.inventar` | Aucune source de l'app ne porte ces données : rien à lire, « nicht gelesen » reste juste. |
| C2-EVENTS-FACTURES @ 43224592b9 | monter `geldAuftragLesen` par un hôte v2/anschluss | L'hôte des événements est `v2/ansicht/ueberwachung/register.js` (lot R10 de V2-TERRAIN, pas encore dans pose-l, zone en travail). À monter par V2-TERRAIN avec la même forme que `propagation/r10.js`. |
| C2-ECRAN-TAFEL @ 4cb488c0ca | `V2LageKopf.jsx` l.58 `tafelDazu` | **Déjà fait dans la branche** (c2-ecran-tafel, c2-maquette) : fusionner suffit. |
| C2-INVERSE, C2-ECRAN-CHOIX, C2-ECRAN-ZEIT, C2-PILOT, C2-RESSOURCES, C2-MA-OPTIONEN | lignes complétées dans V2Vergleich.jsx, V2WochenplanBand.jsx, ReglerSeite.jsx, V2Krise.jsx, V2TerrainMa.jsx | **Déjà dans les branches** (fichiers hors zones interdites) : fusionner (c2-maquette les contient). |
| C2-SOLVEUR-SCHNELL @ 059a6eb9b8, C2-ARCHI @ 6027cc5578 | Worker dans `anschluss/rechnen.js` | Changement d'architecture (calcul hors du fil principal, « même sortie » à prouver sur 200 mondes) : c'est ton lot « vitesse », avec c2-perf ; pas un montage. |
| C2-NUTZEN @ ef229142d8, C2-ECRAN-NUTZEN @ 24083313f5 | lecteurs d'instants / lecteurs réels 18.6 | Aucune source d'horodatage lue aujourd'hui : il faut d'abord une lecture nouvelle (décision de source), pas un patch. |
| C2-VERGLEICH @ a2d5626186 | un écran/pilote appelle `vergleichEcht` | Aucun hôte décidé ; le pilote (17.4) n'est pas ouvert. |
| C2-MODELL @ f9482874d2, C2-AUDIT-06 @ 206b3d17ef | `ansicht/warum` appelle `dossier/warumSchema.js` / écran « au clic » 6.7 | Zone V2-MZ en travail ; facultatif d'après le PRÊT. |
| C2-CHAT-EREIGNIS @ cc0e8ad3db | poser 20261219503600 puis allumer | Ta décision (migration, prod). Le signal est prêt (patch 07). |
| toutes | régénérer fichenIndex / schalterManifest / REGISTRE | Générés : par leurs scripts, après fusion (voir en haut). |

## Décisions du Chef (aucun patch)

1. **pilotLuecken** (C2-PILOT-PROFIL @ 6ac0003512) : Einsatzleitung et Fuhrpark sont hors de la population « Leitung » de `REGLER_SICHT`
   (`src/lib/fixProfileSicht1216.js`). Élargir `REGLER_SICHT`, c'est une décision de **droits** : non faite, au Chef.
2. **ARBITRAGES F7** (C2-ARBITRAGES @ 95ceab5b66) : les 6 points (prix renfort/location/nuitée, champ « confirmé » de l'Auftrag,
   « indivisible par défaut », profils pour une exception sur vacation confirmée, erstesBild, allumer la table maxAlter) —
   déjà passés au Chef par la COORDINATION 1 (REPONSES 21:45).

## Rouges PRÉEXISTANTS vus sur c2-integration @ 9f927aafe1 (sans aucun de ces patches)

- `src/modules/v2/__tests__/keine-paie.test.js` › `kanal/chatEreignis.js` : `v2/kanal/chatEreignis.js` importe
  `zwillingZustand/assistenten.js`, qui tire la paie par son graphe (branche c2-chat-ereignis).
- `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js` ④ : `src/hooks/useC2Quellen.js` importe `v2/kanal/` hors de v2
  (branche c2-chat-ereignis).
- `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` ③ : V2LageKopf.jsx a 4 lignes changées au lieu de 2
  (c2-audit-04-05 en ajoute 2).

Ces trois rouges sont à corriger côté compte 2 (C2-INTEGRATION) avant la fusion ; ils ne viennent pas de ces patches.
