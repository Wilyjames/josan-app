# AUDIT R01–R60 — recette du concept V2 §18 contre l'essai (clé, état en prod, preuve)

QUELLEN, 19.12.2026, ordre COORD 04:25Z (« début de l'audit profond de fin de concept »).
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` §18.1–18.4 (ligne 1352 et suivantes).

**Déjà là (non refait)** :
- `docs/v2-1216/RECETTE.md`, 68/68 vert @ `6a43136fc0` (pose l), généré par `recette-bericht.mjs`. Il n'est **pas** régénéré ici.
- `docs/plan-1217/audit/AUDIT-18-20.md` (compte 2, F34), avec ses verdicts de fond cas par cas : textes 60/60 identiques au concept, chiffres
  cherchés dans les `expect`. Il n'est pas refait ; ses réserves MANQUE sont reprises dans la colonne « Suite ».

**Ajouté** :
1. **Rejeu de la preuve sur l'essai actuel `99059646f0`.**
   - Fichiers : les 70 fichiers de test qui portent un id R/E/H, et le ZUSATZ de `beweise.js`.
   - Méthode : copie restreinte de `recette-lauf.sh`, un fichier à la fois, `--maxWorkers=1`, TZ=UTC puis Europe/Berlin.
   - Rapport : `recette-bericht.mjs`, écrit hors du dépôt.
2. **Pour chaque R : la clé qui le porte et son état en prod.**
   - Clé du moteur : `katalog.js`, puis la fiche `docs/schalter/concept-v2-<moteur>-1216.md`.
   - Clés propres au cas : fiches `concept-v2-*` et `hotfix-*-1215` qui nomment l'id.

## Sources de l'état en prod (je n'ai AUCUN accès à la prod — rien n'est deviné)
- `docs/plan-1217/einstellung/ist-prod-1219-0050.json` : relevé `read_from` de prod à 00:50Z (COORD).
  - Une clé absente du relevé est lue **AUS** : `schalterAn` exige `"an"`.
- Allumages après 00:50Z, tels que notés sur le bus :
  - POSE-N-LISTE #160 : 21 clés `concept:v2_*` allumées à 03:33Z ;
  - REPONSES COORD 04:02Z : `concept:v2_ecran_vergleich_1217` et `concept:v2_ecran_krise_1217` AN (hotfix5).
- Toute bascule postérieure non notée sur le bus n'est **pas** connue ici. Il faudra un nouveau relevé `read_from` pour figer cet audit.

## Synthèse

| | Nombre | Détail |
|---|---|---|
| Cas R prouvés **verts** UTC + Berlin sur l'essai `99059646f0` | **59 / 60** | les 8 essais E1–E6, H1–H2 aussi verts (via leurs R) |
| Cas **ROUGE** | **1** | **R33** (10/12) : 2 tests, causes et propriétaires ci-dessous |
| Moteur du cas **AN** en prod | 54 | 53 cas par un moteur `concept:v2_*_1216` relevé AN (11 moteurs sur 12 ; seul autonomie manque) + R34 (ses 6 écrans `concept:v2_ecran_*_1217` AN) |
| Moteur du cas **AUS** en prod | **3** | **R56, R58, R59** : `concept:v2_autonomie_1216` absente du relevé |
| Cas sans clé propre (par construction) | 3 | R05 (kern pur, toujours chargé), R33 (la V2 entière), R35 (temps réel V1 `zwillingZustand/echtzeit.js`) |
| Cas dont une **clé de correction** est AUS en prod | 6 | R07, R08, R10, R11, R29, R55 (détail plus bas) |
| Cas avec **réserve** de la recette (ce qu'un banc en mémoire ne prouve pas) | 4 | R25, R30, R33, R35 (déjà MANQUE dans AUDIT-18-20) |
| Tests rouges **hors grille** dans les 70 fichiers | 4 fichiers | sicht-1218, audit-18-20, kern, pilot-profil (plus bas) |

## Manques, avec propriétaire proposé

| # | Cas | Manque | Preuve | Propriétaire proposé |
|---|---|---|---|---|
| M1 | **R33** | `recette.test` « R33 · clés AUS : aucun fichier de l'app n'importe la V2 » ROUGE : les 4 déposants A61 (`supabase.js`, `FaulerBildschirm.jsx`, `rechte.js`, `fixProfileSicht1216.js`) et `lib/vernetzung/ausfuehren.js` (DOSSIER #218) importent `kern/appTor.js` | rejeu `99059646f0`, UTC + Berlin | **QUELLEN : fait**, `reprise/quellen-a61-kern-rein-1219` @ `926377d969` : exception DEPOSANTS à chemin exact (seul import V2 permis : `{ appTorSetzen }` de `kern/appTor.js`) + témoin à 7 contre-épreuves ; 24/24 UTC + Berlin |
| M2 | **R33** | `autonomie/zulaessigkeit` « pureté transitive ; aucun écran n'importe le lot » ROUGE : le garde parcourt aussi les bancs hors V2, et `src/__tests__/a23-1219/selbst-zahlen-gezaehlt.test.js` nomme `v2/autonomie` | rejeu, UTC + Berlin | **Auteur d'A23** (`0fec36947a`, compte 1) : déplacer le banc sous `v2/`, OU propriétaire du garde (`concept:v2_autonomie_1216`, compte 2) : exclure `__tests__` comme le fait déjà `recette.test` R33. **Pas** les deux. |
| M3 | **R56, R58, R59** | moteur `concept:v2_autonomie_1216` **AUS** en prod (absente du relevé 00:50Z), alors que les 11 autres moteurs `_1216` sont AN | relevé 00:50Z | **COORD** (allumage), après M2. Fiche : compte 2 (`e15721ad20`, C2-RUECKWEG) |
| M4 | **R07** | correction « total simulé 4 500 € / limite visible » sous `concept:v2_audit_18_20_1219` **AUS** en prod. De plus, `audit-18-20` est ROUGE hors grille : `ansicht/nutzen/V2Nutzen.jsx` importe `audit1820/` (garde « aucun fichier hors audit1820 n'importe ces calculs ») | relevé 00:50Z ; rejeu | **Compte 2** : I99 `cf08a6bb0d` (V2Nutzen → audit1820 : nommer l'importeur ou passer par une porte), puis **COORD** (allumage audit_18_20) |
| M5 | R08 | `concept:v2_ressourcen_1219` (7.8/7.9 : trajet, composition, double retrait) AUS en prod | relevé 00:50Z | **COORD** (allumage) ; fiche compte 2 (`5ffb41f08c`) |
| M6 | R10 | `concept:v2_ereignisse_r10_1218` et `concept:v2_events_factures_1219` AUS en prod | relevé 00:50Z | **COORD** (allumage) ; fiches `c82c936648` (compte 1) et `43224592b9` (compte 2) |
| M7 | R11 | `concept:v2_vergleich_1219` et `concept:v2_pilot_profil_1219` AUS en prod | relevé 00:50Z | **COORD**. Ces clés sont du plan pilote (17.3) : leur allumage suit le pilote, pas la recette. Compte 2 |
| M8 | R29 | `concept:v2_buero_listen_1219` (listes Büro sur la lecture réelle) AUS en prod | relevé 00:50Z | **COORD** (allumage) ; fiche A52 `a96ee906bb` (V2-RACCORD) |
| M9 | R55 | `concept:v2_bildschirme_1219` AUS en prod | relevé 00:50Z | **COORD** (allumage) ; compte 2 (`e3e3ef5271`) |
| M10 | R25 | réserve : aucune lecture des factures réelles branchée (`gedaechtnis/wirtschaft.js`) | RECETTE.md, AUDIT-18-20 E-4 | **Compte 2** (déjà signalé E-4) |
| M11 | R30 | réserve : droits serveur (RLS) d'une Vertretung non rejoués | AUDIT-18-20 E-5 | **Compte 1** : banc PGlite RLS (déjà signalé E-5) |
| M12 | R33 | réserve : en PGlite, seuls verw et komm rejoués ; plan, terrain, ln, geld, res non | AUDIT-18-20 E-6 | **V2-RECETTE** (déjà signalé E-6) |
| M13 | R35 | réserve : échéance tous navigateurs fermés (contrôles serveur) non rejouable en banc | AUDIT-18-20 E-7 | **Compte 1** (serveur, `pg_cron`) ; déjà signalé E-7 |

## Rouges hors grille (dans les 70 fichiers rejoués ; ils ne prouvent aucun cas)

| Fichier | Test | Cause | Propriétaire |
|---|---|---|---|
| `v2/anschluss/__tests__/sicht-1218.test.js` | ④ les lecteurs de echt.js / lage.js sont la liste LAUF_LESER | `ansicht/zwilling/reel.js` lit `anschluss` sans être nommé dans `LAUF_LESER` | **Compte 2** (C2-ZWILLING-REEL, `ffbf90b2dc`) |
| `v2/audit1820/__tests__/audit-18-20.test.js` | aucun fichier hors audit1820/ n'importe ces calculs | `ansicht/nutzen/V2Nutzen.jsx` (voir M4) | **Compte 2** (I99) |
| `v2/kern/__tests__/kern.test.js` | jede Datei des Kerns … bleibt im Kern | A61 : `appTor.js` et `appFaul.js` inconnus du kern ; appFaul importait `react` | **QUELLEN : fait** @ `926377d969`. appFaul sans paquet (`createElement` déposé par FaulerBildschirm, sur sa ligne existante). Pour ces 2 fichiers, contrôle plus strict qu'avant : liste exacte des imports (`[]` et `["./appTor.js"]`). Mutant (import ajouté à appTor) ROUGE. |
| `v2/pilot/__tests__/pilot-profil-1219.test.js` | écran Pilot : même HTML qu'avant | porte vide dans le banc (effet #167) | **QUELLEN : fait** dans #220 (`0a3c1508a6`), pas encore dans l'essai `99059646f0` |

## Les 60 cas

Colonnes « Preuves », « UTC », « Berlin », « Résultat » et « Réserves » : rapport `recette-bericht.mjs` sur le rejeu de l'essai `99059646f0`
(70 fichiers, 953/959 tests verts dans chaque fuseau). « Clé du moteur » : `katalog.js`, puis la fiche de clé. État en prod : sources ci-dessus.

| ID | § | Moteur | Clé du moteur | État en prod | Clés propres au cas (état en prod) | Preuves (fichier, nb de tests) | UTC | Berlin | Résultat | Réserves |
|---|---|---|---|---|---|---|---|---|---|---|
| R01 | 18.1 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `l0/…/sechs-versuche.test.js` (6)<br>`personal/…/motor.test.js` (6) | 12/12 | 12/12 | vert |  |
| R02 | 18.1 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `recette/…/recette.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (1)<br>`ziel/…/ziel.test.js` (3) | 6/6 | 6/6 | vert |  |
| R03 | 18.1 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `personal/…/motor.test.js` (6) | 6/6 | 6/6 | vert |  |
| R04 | 18.1 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | `hotfix:ruhe_wochengrenze_1215` AN (relevé 00:50Z : an) | `personal/…/fragen.test.js` (1)<br>`personal/…/motor.test.js` (1)<br>`recette/…/rejeu-1218.test.js` (1) | 3/3 | 3/3 | vert |  |
| R05 | 18.1 | `v2/kern` | — (sans clé) | — | `hotfix:ruhe_wochengrenze_1215` AN (relevé 00:50Z : an) | `kern/…/kern.test.js` (2)<br>`recette/…/registre-recette-1218.test.js` (1)<br>`resilienz/…/letzterMoment.test.js` (3)<br>`resilienz/…/ruptur.test.js` (3) | 9/9 | 9/9 | vert |  |
| R06 | 18.1 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | — | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 13/13 | 13/13 | vert |  |
| R07 | 18.1 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | `concept:v2_audit_18_20_1219` AUS (absente du relevé 00:50Z) | `audit1820/…/audit-18-20.test.js` (3)<br>`recette/…/recette.test.js` (1) | 4/4 | 4/4 | vert |  |
| R08 | 18.1 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | `concept:v2_ressourcen_1219` AUS (absente du relevé 00:50Z) | `recette/…/recette.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (2)<br>`ressourcen/…/c2-ressourcen-1219.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (1) | 5/5 | 5/5 | vert |  |
| R09 | 18.1 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | — | `recette/…/recette.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (3)<br>`ressourcen/…/r-c-ressourcen.test.js` (1) | 5/5 | 5/5 | vert |  |
| R10 | 18.1 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `concept:v2_ereignisse_r10_1218` AUS (absente du relevé 00:50Z)<br>`concept:v2_events_factures_1219` AUS (absente du relevé 00:50Z)<br>`hotfix:chiffres_ressourcen_1215` AN (relevé 00:50Z : an) | `dossier/…/segmente.test.js` (4)<br>`l0/…/sechs-versuche.test.js` (4)<br>`propagation/…/ereignisse-r10-pglite.test.js` (1)<br>`propagation/…/ereignisse-r10.test.js` (3)<br>`ziel/…/ziel.test.js` (2) | 14/14 | 14/14 | vert |  |
| R11 | 18.1 | `v2/dossier` | `concept:v2_dossier_1216` | AN (relevé 00:50Z : an) | `concept:v2_vergleich_1219` AUS (absente du relevé 00:50Z)<br>`concept:v2_pilot_profil_1219` AUS (absente du relevé 00:50Z) | `dossier/…/dossier.test.js` (4)<br>`dossier/…/lesen.test.js` (2) | 6/6 | 6/6 | vert |  |
| R12 | 18.1 | `v2/ziel` | `concept:v2_ziel_1216` | AN (relevé 00:50Z : an) | — | `resilienz/…/stoerung09.test.js` (3)<br>`ziel/…/ziel.test.js` (12) | 15/15 | 15/15 | vert |  |
| R13 | 18.1 | `v2/ziel` | `concept:v2_ziel_1216` | AN (relevé 00:50Z : an) | — | `resilienz/…/stoerung09.test.js` (1)<br>`ziel/…/ziel.test.js` (5) | 6/6 | 6/6 | vert |  |
| R14 | 18.1 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `dossier/…/dossier.test.js` (1)<br>`ziel/…/ziel.test.js` (3) | 4/4 | 4/4 | vert |  |
| R15 | 18.2 | `v2/dossier` | `concept:v2_dossier_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/ausfuehren.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (1)<br>`ziel/…/ziel.test.js` (5) | 7/7 | 7/7 | vert |  |
| R16 | 18.2 | `v2/dossier` | `concept:v2_dossier_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/ausfuehren.test.js` (2)<br>`recette/…/r7-staging-szenarien-pglite.test.js` (2) | 4/4 | 4/4 | vert |  |
| R17 | 18.2 | `v2/dossier` | `concept:v2_dossier_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/ausfuehren.test.js` (1)<br>`dossier/…/entscheidung.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (1) | 3/3 | 3/3 | vert |  |
| R18 | 18.2 | `v2/dossier` | `concept:v2_dossier_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/ausfuehren.test.js` (2)<br>`dossier/…/entscheidung.test.js` (1)<br>`gedaechtnis/…/beweis.test.js` (1)<br>`recette/…/r7-staging-szenarien-pglite.test.js` (2) | 6/6 | 6/6 | vert |  |
| R19 | 18.2 | `v2/ziel` | `concept:v2_ziel_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/wirkung.test.js` (3)<br>`dossier/…/entscheidung.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ziel/…/ziel.test.js` (8) | 13/13 | 13/13 | vert |  |
| R20 | 18.2 | `v2/gedaechtnis` | `concept:v2_gedaechtnis_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/ausfuehren.test.js` (1)<br>`recette/…/r7-staging-szenarien-pglite.test.js` (1) | 2/2 | 2/2 | vert |  |
| R21 | 18.2 | `v2/gedaechtnis` | `concept:v2_gedaechtnis_1216` | AN (relevé 00:50Z : an) | `hotfix:hebel_beleg_1215` AN (relevé 00:50Z : an) | `ausfuehrung/…/wirkung.test.js` (1)<br>`gedaechtnis/…/beweis.test.js` (3) | 4/4 | 4/4 | vert |  |
| R22 | 18.2 | `v2/propagation` | `concept:v2_propagation_1216` | AN (relevé 00:50Z : an) | — | `dossier/…/segmente.test.js` (4)<br>`recette/…/recette.test.js` (1) | 5/5 | 5/5 | vert |  |
| R23 | 18.2 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `concept:v2_ueberwachung_1218` AN (relevé 00:50Z : an) | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R24 | 18.2 | `v2/gedaechtnis` | `concept:v2_gedaechtnis_1216` | AN (relevé 00:50Z : an) | — | `gedaechtnis/…/beweis.test.js` (6) | 6/6 | 6/6 | vert |  |
| R25 | 18.2 | `v2/gedaechtnis` | `concept:v2_gedaechtnis_1216` | AN (relevé 00:50Z : an) | — | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert | Moteur ajouté le 18.12 (gedaechtnis/wirtschaft.js, clé concept:v2_gedaechtnis_1216 AUS) : aucune lecture des factures réelles n'est branchée. |
| R26 | 18.3 | `v2/propagation` | `concept:v2_propagation_1216` | AN (relevé 00:50Z : an) | `hotfix:rest_1215` AN (relevé 00:50Z : an)<br>`hotfix:lesbar_1215` AN (relevé 00:50Z : an) | `recette/…/recette.test.js` (1) | 1/1 | 1/1 | vert |  |
| R27 | 18.3 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | — | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R28 | 18.3 | `v2/zeit` | `concept:v2_zeit_1216` | AN (relevé 00:50Z : an) | `hotfix:periode_jeton_1215` AN (relevé 00:50Z : an)<br>`hotfix:rest_1215` AN (relevé 00:50Z : an) | `recette/…/rejeu-1218.test.js` (1)<br>`recette/…/terrain-recette-1218-chromium.test.js` (3) | 4/4 | 4/4 | vert | Moteur (zeit/antwortGilt) ET écran : Wochenplan V2 sur données réelles dans Chromium (recette/…/terrain-recette-1218-chromium.test.js), chaque état du DOM relevé pendant les changements de semaine. Les calculs V2 de l'écran sont synchrones (useMemo) : la réponse tardive d'un calcul asynchrone n'existe qu'au moteur. |
| R29 | 18.3 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | `concept:v2_resilienz_1216` AN (relevé 00:50Z : an)<br>`concept:v2_buero_listen_1219` AUS (absente du relevé 00:50Z) | `recette/…/recette.test.js` (1)<br>`resilienz/…/buero.test.js` (7) | 8/8 | 8/8 | vert |  |
| R30 | 18.3 | `v2/propagation` | `concept:v2_propagation_1216` | AN (relevé 00:50Z : an) | `concept:v2_assistent_1218` AN depuis 03:33Z (POSE-N-LISTE #160) | `recette/…/r30-relais-1218.test.js` (5)<br>`recette/…/recette.test.js` (1) | 6/6 | 6/6 | vert | Moteur sur tous les canaux (écran, ancien lien, assistant, export) et porte réelle de Josan (wissenStellen, clé concept:v2_assistent_1218 AN) : la réponse V2 vient du Wochenplan, jamais d'un dossier délégué. Les droits serveur (RLS) d'une Vertretung ne sont pas rejoués (aucune base). |
| R31 | 18.3 | `v2/propagation` | `concept:v2_propagation_1216` | AN (relevé 00:50Z : an) | — | `recette/…/recette.test.js` (1) | 1/1 | 1/1 | vert |  |
| R32 | 18.3 | `v2/propagation` | `concept:v2_propagation_1216` | AN (relevé 00:50Z : an) | — | `recette/…/recette.test.js` (1) | 1/1 | 1/1 | vert |  |
| R33 | 18.3 | `v2` | — (sans clé) | — | — | `ausfuehrung/…/ausfuehren.test.js` (2)<br>`autonomie/…/zulaessigkeit.test.js` (3)<br>`recette/…/r33-recette-pglite.test.js` (5)<br>`recette/…/recette.test.js` (1)<br>`recette/…/registre-recette-1218.test.js` (1) | 10/12 | 10/12 | **ROUGE** | Environnement de recette = PGlite, arbre entier des migrations, read_from simulé ; deux domaines serveur rejoués (verw : alarme Sicherheitsrisiko, komm : tic). Les autres domaines (plan, terrain, ln, geld, res) gardent leurs propres bancs pglite de clés, non rejoués ici. |
| R34 | 18.3 | `v2/ansicht` | `concept:v2_ecran_*_1217` | voir R34 (écrans) | `concept:v2_ecran_lage_1217` AN depuis 03:33Z (POSE-N-LISTE #160)<br>`concept:v2_ecran_wochenplan_1217` AN depuis 03:33Z (POSE-N-LISTE #160)<br>`concept:v2_ecran_dossier_1217` AN depuis 03:33Z (POSE-N-LISTE #160)<br>`concept:v2_ecran_vergleich_1217` AN (REPONSES COORD 04:02Z, hotfix5)<br>`concept:v2_ecran_krise_1217` AN (REPONSES COORD 04:02Z, hotfix5)<br>`concept:v2_ecran_selbst_1217` AN depuis 03:33Z (POSE-N-LISTE #160)<br>`hotfix:chiffres_lage_1215` AN (relevé 00:50Z : an) | `recette/…/r34-ecrans-chromium.test.js` (10)<br>`recette/…/r34-maquette-browser.test.js` (9)<br>`recette/…/registre-recette-1218.test.js` (1) | 20/20 | 20/20 | vert | Prouvé sur les écrans V2 réels (src/modules/v2/ansicht, clés concept:v2_ecran_*_1217 AN dans le banc : Lage, Wochenplan, Dossier, Vergleich, Krise, Selbst) et sur la maquette L3. Seule langue active de l'app : allemand (i18n.js, LANGS = de). Bande premium V1 du Leitstand (E1-140) vérifiée à 390/768/1280/1440/1920 avec la clé V1 hotfix:chiffres_lage_1215 AN ; valeur de prod (vérifiée par la coordination le 18.12, 16:06 UTC) ; AUS, la boucle du Regelkreis dirait « 180 h » (RegelSchleife.jsx:32) : défaut de fiche, non vu en prod. |
| R35 | 18.3 | `zwillingZustand/echtzeit.js` | — (sans clé) | — | — | `recette/…/r7-staging-szenarien-pglite.test.js` (1)<br>`recette/…/rejeu-1218.test.js` (1) | 2/2 | 2/2 | vert | Prouvé en mémoire (échéance non observable signalée, aucun doublon à la reconnexion) et côté client (signal vide, relecture) ; le passage d'une échéance tous navigateurs fermés dans un environnement isolé (contrôles serveur) n'est pas rejouable ici. |
| R36 | 18.3 | `v2/ziel` | `concept:v2_ziel_1216` | AN (relevé 00:50Z : an) | — | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R37 | 18.4 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `l0/…/sechs-versuche.test.js` (6)<br>`personal/…/motor.test.js` (6) | 12/12 | 12/12 | vert |  |
| R38 | 18.4 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `l0/…/sechs-versuche.test.js` (1)<br>`personal/…/motor.test.js` (1) | 2/2 | 2/2 | vert |  |
| R39 | 18.4 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | `hotfix:abdeckung_nenner_1215` AN (relevé 00:50Z : an) | `l0/…/sechs-versuche.test.js` (6)<br>`personal/…/motor.test.js` (6) | 12/12 | 12/12 | vert |  |
| R40 | 18.4 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `l0/…/sechs-versuche.test.js` (3)<br>`personal/…/fragen.test.js` (2)<br>`szenario/…/aenderung-1219.test.js` (1)<br>`szenario/…/szenario.test.js` (1)<br>`ziel/…/ziel.test.js` (2) | 9/9 | 9/9 | vert |  |
| R41 | 18.4 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `l0/…/sechs-versuche.test.js` (3)<br>`personal/…/fragen.test.js` (2)<br>`szenario/…/aenderung-1219.test.js` (1)<br>`szenario/…/szenario.test.js` (1)<br>`ziel/…/ziel.test.js` (2) | 9/9 | 9/9 | vert |  |
| R42 | 18.4 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | `hotfix:machbarkeit_paar_1215` AN (relevé 00:50Z : an) | `dossier/…/lesen.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (2)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 15/15 | 15/15 | vert |  |
| R43 | 18.4 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | `hotfix:machbarkeit_paar_1215` AN (relevé 00:50Z : an) | `dossier/…/lesen.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 14/14 | 14/14 | vert |  |
| R44 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | — | `dossier/…/segmente.test.js` (2)<br>`l0/…/sechs-versuche.test.js` (4) | 6/6 | 6/6 | vert |  |
| R45 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | — | `dossier/…/segmente.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (4) | 5/5 | 5/5 | vert |  |
| R46 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `hotfix:wirkung_datum_1215` AN (relevé 00:50Z : an) | `gedaechtnis/…/wochen-q6.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (3) | 4/4 | 4/4 | vert |  |
| R47 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `hotfix:wirkung_datum_1215` AN (relevé 00:50Z : an) | `gedaechtnis/…/wochen-q6.test.js` (7)<br>`l0/…/sechs-versuche.test.js` (3) | 10/10 | 10/10 | vert |  |
| R48 | 18.4 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | `hotfix:machbarkeit_paar_1215` AN (relevé 00:50Z : an) | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 12/12 | 12/12 | vert |  |
| R49 | 18.4 | `v2/ressourcen` | `concept:v2_ressourcen_1216` | AN (relevé 00:50Z : an) | — | `recette/…/recette.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 8/8 | 8/8 | vert |  |
| R50 | 18.4 | `v2/personal` | `concept:v2_personal_1216` | AN (relevé 00:50Z : an) | — | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R51 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `hotfix:pruefen_statt_verlust_1215` AN (relevé 00:50Z : an)<br>`concept:v2_ecran_lage_voll_1218` AN depuis 03:33Z (POSE-N-LISTE #160) | `ansicht/lage/…/lage-voll-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1)<br>`zeit/…/zeit.test.js` (1) | 5/5 | 5/5 | vert |  |
| R52 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `hotfix:pruefen_statt_verlust_1215` AN (relevé 00:50Z : an)<br>`hotfix:lesbar_1215` AN (relevé 00:50Z : an) | `ansicht/lage/…/lage-voll-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1) | 4/4 | 4/4 | vert |  |
| R53 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `hotfix:zahlen_1215` AN (relevé 00:50Z : an)<br>`hotfix:rest_1215` AN (relevé 00:50Z : an)<br>`concept:v2_libellen_1218` AN depuis 03:33Z (POSE-N-LISTE #160) | `ansicht/libellen/…/libellen-1218.test.jsx` (2)<br>`recette/…/rejeu-1218.test.js` (1) | 3/3 | 3/3 | vert |  |
| R54 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `hotfix:lesbar_1215` AN (relevé 00:50Z : an)<br>`concept:v2_libellen_1218` AN depuis 03:33Z (POSE-N-LISTE #160) | `ansicht/libellen/…/libellen-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1) | 4/4 | 4/4 | vert |  |
| R55 | 18.4 | `v2/l0` | `concept:v2_l0_1216` | AN (relevé 00:50Z : an) | `concept:v2_bildschirme_1219` AUS (absente du relevé 00:50Z) | `ansicht/lage/…/lage-voll-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1)<br>`zeit/…/zeit.test.js` (1) | 5/5 | 5/5 | vert |  |
| R56 | 18.4 | `v2/autonomie` | `concept:v2_autonomie_1216` | AUS (absente du relevé 00:50Z) | `hotfix:lesbar_1215` AN (relevé 00:50Z : an)<br>`hotfix:rest_1215` AN (relevé 00:50Z : an) | `ausfuehrung/…/wirkung.test.js` (1)<br>`autonomie/…/zulaessigkeit.test.js` (2)<br>`dossier/…/entscheidung.test.js` (1)<br>`gedaechtnis/…/beweis.test.js` (3) | 7/7 | 7/7 | vert |  |
| R57 | 18.4 | `v2/dossier` | `concept:v2_dossier_1216` | AN (relevé 00:50Z : an) | — | `ausfuehrung/…/wirkung.test.js` (1) | 1/1 | 1/1 | vert |  |
| R58 | 18.4 | `v2/autonomie` | `concept:v2_autonomie_1216` | AUS (absente du relevé 00:50Z) | — | `ausfuehrung/…/wirkung.test.js` (1) | 1/1 | 1/1 | vert |  |
| R59 | 18.4 | `v2/autonomie` | `concept:v2_autonomie_1216` | AUS (absente du relevé 00:50Z) | — | `ausfuehrung/…/tore.test.js` (5)<br>`autonomie/…/zulaessigkeit.test.js` (5) | 10/10 | 10/10 | vert | Environnement isolé simulé en mémoire ; aucune transmission réelle tentée. |
| R60 | 18.4 | `v2/ziel` | `concept:v2_ziel_1216` | AN (relevé 00:50Z : an) | — | `dossier/…/entscheidung.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ziel/…/ziel.test.js` (7) | 9/9 | 9/9 | vert |  |

## Limites de cet audit (dites, pas cachées)
- **Prod.**
  - L'état vient du relevé de 00:50Z et des allumages notés sur le bus. Un nouveau relevé `read_from` est nécessaire pour le figer.
  - La présence d'une clé AN ne prouve pas qu'un écran l'utilise. Les moteurs V2 sont appelés par les écrans V2, eux-mêmes sous clé (R34).
- **Rejeu.**
  - Seuls les fichiers qui portent un id R/E/H ont été rejoués, pas toute la série V2. La règle de preuve est celle de `beweise.js`.
  - Un rouge ailleurs dans la série n'apparaît pas ici, sauf s'il est dans ces 70 fichiers.
- **Clés propres.**
  - Elles ont été relevées par recherche de l'id dans les fiches `concept-v2-*` et `hotfix-*-1215`.
  - Les autres fiches qui nomment un « Rnn » parlent d'autre chose : lots V1, numéros de route.
  - Les fiches `lohn*` sont exclues.
- **Déclaration (règle paie).** Ma recherche d'ids a d'abord parcouru tout `docs/schalter/`, donc aussi deux fiches `lohn-*.md`.
  - Seuls leur NOM et les ids R trouvés ont été affichés, aucun contenu.
  - Elles sont exclues de tout le reste de l'audit et n'entrent dans aucune ligne ci-dessus.
