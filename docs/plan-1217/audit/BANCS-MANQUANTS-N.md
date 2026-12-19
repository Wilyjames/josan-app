# C2-BANCS-MANQUANTS-N (I111) — 19.12.2026 · banc ansicht/rang, 44 (+3) bancs mesurés sur la tête, registre à blanc sur la tête

Tête mesurée : `reprise/pose-1218-n-essai` @436faa2846 (f07082ce10 du brief en est un ancêtre). Aucun registre écrit au dépôt.
Chaque banc seul, `--maxWorkers=1`, TZ=UTC et TZ=Europe/Berlin. Aucun fichier de paie ouvert, aucun fichier épinglé touché.

## Déjà là (non refait)
- Listes I98 (68 bancs, `reprise/c2-preuves-registre-n-1219` @70aa71a330) : reprises, puis **rejouées sur la tête** (§3).
- Patch registre/01 (Profil des fiches parallel / vertraege-echt) : **déjà sur la tête** (276014a48f, compte 1), ne s'applique plus.
- Banc moteur du lot rang : `ziel/__tests__/abwaegung-rang-1219.test.jsx` (I19) — non refait ; le banc ÉCRAN manquait.
- `scripts/c2-mutation/muter.mjs` (I44, présent sur la tête) — réutilisé tel quel.

## Ajouté
### 1. Banc ansicht/rang — `reprise/c2-seul-banc-rang-1219` @66c782d146 (1 commit sur la tête)
`src/modules/v2/ansicht/rang/__tests__/rang-schalter-1219.test.jsx` (11 tests) + `scripts/c2-mutation/liste-rang-1219.mjs` (8 mutations).
**À poser AVEC le lot rang 77bbaba382 (absent de n)** — et avec ce dont il dépend, lui aussi absent : `inverse/InverseEcht.jsx`,
`reelWelt.js`, `reelSchalter.js` (lot C2-INVERSE-REEL 221143c4ed), `ziel/abwaegungRang.js`, `rang/schalter.js` (13 fichiers absents).
- ① AUS = octet : 7 cartes AUS (absente, « aus », « AN », true, « ein », illisible, aucun lecteur) → même HTML pour Choix/Abwägung
  et InverseEcht (6 mondes × chefin/master/disposition × avec/sans GF) ; ordre d'avant (`abwaegen` ; Referenz, Sparsam, Robust), aucun
  numéro de place ; Choix appelle la pesée avec `an = false`.
- ② AN = fiche : Choix suit `abwaegenRang` (1., 2., …) ; InverseEcht numérote dans l'ordre `rang82`, même ordre pour chefin, master,
  disposition ; la clé change l'ordre sur au moins un monde ; montants : chaque profil voit pour chaque variante le même coût qu'en AUS,
  disposition sans « € » ; fiche : clé, AUS par défaut, Empfehlung an, Profil sans Mitarbeiter, Rückweg vers un banc existant.
- ③ Mutations → ROUGE : toujours-an, choixWelt-toujours, reelWelt-toujours, mauvaise-clé, Choix ignore la clé, InverseEcht ignore la
  clé, place non affichée, montants non masqués : **8/8 ROUGES en UTC et en Berlin**, dans l'arbre I98 et dans l'arbre tête + lot.

| arbre | UTC | Berlin |
|---|---|---|
| tête + lot 77bbaba382 (absents posés, raccord Choix/choixWelt posé à la main) | 11/11 | 11/11 |
| tête + fichiers absents seulement (Choix.jsx/choixWelt.js de la tête) | 10/11 | 10/11 — « Choix transmet la clé » rouge : le raccord n'existe pas sur la tête |
| I98 70aa71a330 | 11/11 | 11/11 |

Note de pose : `choixWelt.js` de la tête a divergé (import `fermetureAn` A46 sur la ligne de l'import abwaegung) ; le diff 77bbaba382
ne s'applique pas tel quel. Trois remplacements à la main : import `abwaegenMitSchalter` ; signature `rang = false` ;
`abwaegenMitSchalter(ergebnis, { vorrang }, rang === true)`. Le hunk de `Choix.jsx` s'applique proprement.

### 2. Les 44 bancs d'I98 (+3 de zugang-c1), chacun seul, sur la tête
Arbre jetable par branche = tête + les fichiers ABSENTS de la tête pris de la branche (`git show`, sans fusion) ; le banc mesuré est la
version de sa branche. Rouge « préexistant » = rouge aussi sur la pointe de sa branche ; « causé (tête) » = vert sur sa branche.
**27 verts, 17 rouges causés par la tête, 3 rouges préexistants.**

| branche | banc | sur la tête | verdict | UTC | Berlin | cause (une ligne) |
|---|---|---|---|---|---|---|
| b781c1299d | `scripts/c2-403/__tests__/c2-403-scan.test.mjs` | pareil | vert | 11 passed (11) | 11 passed (11) |  |
| b781c1299d | `src/__tests__/c2-relecture-pose-m-final-1219/gefahr-gleich-angeklebt.test.js` | pareil | vert | 2 passed (2) | 2 passed (2) |  |
| b781c1299d | `src/__tests__/c2-relecture-pose-m-final-1219/gen-ohne-lookbehind.test.js` | pareil | vert | 5 passed (5) | 5 passed (5) |  |
| b781c1299d | `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` | pareil | vert | 19 passed (19) | 19 passed (19) |  |
| b781c1299d | `src/__tests__/c2-sicht-ma/sicht-ma-n.test.js` | absent | vert | 20 passed (20) | 20 passed (20) |  |
| b781c1299d | `src/__tests__/c2-sicht-ma/sicht-ma-planspiel.test.js` | pareil | vert | 13 passed (13) | 13 passed (13) |  |
| b781c1299d | `src/modules/v2/__tests__/einstellen-b-1219.test.js` | pareil | vert | 20 passed (20) | 20 passed (20) |  |
| b781c1299d | `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` | pareil | vert | 20 passed (20) | 20 passed (20) |  |
| b781c1299d | `src/modules/v2/personal/__tests__/voreinstellung-1219.test.js` | pareil | vert | 8 passed (8) | 8 passed (8) |  |
| b781c1299d | `src/modules/v2/propagation/__tests__/a17-auftrag-ein-fakt-1219.test.js` | pareil | vert | 8 passed (8) | 8 passed (8) |  |
| b781c1299d | `src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js` | pareil | vert | 6 passed (6) | 6 passed (6) |  |
| b781c1299d | `src/modules/v2/zeit/__tests__/purete-168-1219.test.js` | pareil | vert | 17 passed (17) | 17 passed (17) |  |
| b781c1299d | `src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js` | pareil | vert | 9 passed (9) | 9 passed (9) |  |
| e13d190143 | `scripts/c2-403/__tests__/c2-403-scan.test.mjs` | autre | vert | 11 passed (11) | 11 passed (11) |  |
| e13d190143 | `src/__tests__/c2-garde-hotes-1219.test.js` | absent | vert | 6 passed (6) | 6 passed (6) |  |
| e13d190143 | `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` | pareil | vert | 19 passed (19) | 19 passed (19) |  |
| e13d190143 | `src/__tests__/c2-sicht-ma/sicht-ma-planspiel.test.js` | pareil | vert | 13 passed (13) | 13 passed (13) |  |
| e13d190143 | `src/modules/v2/__tests__/einstellen-b-1219.test.js` | pareil | vert | 20 passed (20) | 20 passed (20) |  |
| e13d190143 | `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` | absent | rouge causé (tête) | 5 failed | 62 passed | 17 expected fail (84) | 5 failed | V2Ausfuehrung, EntscheidungAnlegen, V2Pilot, V2Zweiter de la tête ont des sorties hors liste A (versions de la tête ≠ branche) |
| e13d190143 | `src/modules/v2/ansicht/haus/__tests__/banc-croise-an-1219.test.js` | absent | rouge causé (tête) | 1 failed | 12 passed (13) | 1 failed | permis : AUS/AN identiques — le filtre permis (haus) de la branche n'est pas sur la tête |
| e13d190143 | `src/modules/v2/ansicht/pilot/__tests__/meine-profile-rein-1219.test.js` | absent | vert | 3 passed (3) | 3 passed (3) |  |
| e13d190143 | `src/modules/v2/auditreste/__tests__/audit-revue-1219.test.js` | absent | rouge causé (tête) | 1 failed | 10 passed (11) | 1 failed | gesamtPruefen de la tête n'importe pas modellRessourcen (lot non posé) |
| e13d190143 | `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js` | absent | rouge préexistant | 43 failed (43) | 43 failed (43) | ziel/strategie.js de la tête ≠ lignes citées par AUDIT-08 (43/43 ; déjà 6 et 1 rouges sur la branche) |
| e13d190143 | `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` | pareil | vert | 20 passed (20) | 20 passed (20) |  |
| e13d190143 | `src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` | absent | rouge causé (tête) | 1 failed | 5 passed (6) | 1 failed | clé an : gesamtPruefen de la tête ne passe pas par suchenSchnell (raccord non posé) |
| e13d190143 | `src/modules/v2/personal/__tests__/voreinstellung-1219.test.js` | pareil | vert | 8 passed (8) | 8 passed (8) |  |
| e13d190143 | `src/modules/v2/szenario/__tests__/modell-ressourcen-1219.test.js` | absent | rouge causé (tête) | 3 failed | 6 passed (9) | 3 failed | szenario de la tête sans le modèle inventaire/trajet (lot non posé) |
| e13d190143 | `src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js` | pareil | vert | 6 passed (6) | 6 passed (6) |  |
| e13d190143 | `src/modules/v2/zeit/__tests__/purete-168-1219.test.js` | pareil | vert | 17 passed (17) | 17 passed (17) |  |
| e13d190143 | `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` | absent | rouge causé (tête) | no tests | no tests | TypeError fahrerDa is not a function : export absent du module de la tête |
| e13d190143 | `src/modules/v2/ziel/__tests__/praeferenz-rang-1219.test.js` | absent | rouge causé (tête) | 202 failed | 204 passed (406) | 202 failed | 202/406 : ordre 8.2 de la tête ≠ ziel de la branche (lot non posé) |
| e13d190143 | `src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js` | pareil | vert | 9 passed (9) | 9 passed (9) |  |
| e13d190143 | `src/modules/v2/ziel/__tests__/voreinstellung-suche-1219.test.js` | absent | rouge causé (tête) | 2 failed | 1 passed (3) | 2 failed | la recherche reçue / zielSucheHaus non branchée sur la tête |
| e319c59dc6 | `src/__tests__/c2-garde-hotes-1219.test.js` | absent | vert | 6 passed (6) | 6 passed (6) |  |
| e319c59dc6 | `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` | absent | rouge causé (tête) | 16 failed | 100 passed (116) | 16 failed | liste des 51 clés ≠ fiches *-1219 de la tête (fiches/clés c2 absentes) |
| e319c59dc6 | `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` | absent | rouge causé (tête) | 5 failed | 60 passed | 17 expected fail (82) | 5 failed | V2Ausfuehrung, EntscheidungAnlegen, V2Pilot, V2Zweiter de la tête ont des sorties hors liste A (versions de la tête ≠ branche) |
| e319c59dc6 | `src/modules/v2/ansicht/haus/__tests__/banc-croise-an-1219.test.js` | absent | rouge causé (tête) | 1 failed | 12 passed (13) | 1 failed | permis : AUS/AN identiques — le filtre permis (haus) de la branche n'est pas sur la tête |
| e319c59dc6 | `src/modules/v2/ansicht/pilot/__tests__/meine-profile-rein-1219.test.js` | absent | vert | 3 passed (3) | 3 passed (3) |  |
| e319c59dc6 | `src/modules/v2/auditreste/__tests__/audit-revue-1219.test.js` | absent | rouge causé (tête) | 1 failed | 10 passed (11) | 1 failed | gesamtPruefen de la tête n'importe pas modellRessourcen (lot non posé) |
| e319c59dc6 | `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js` | absent | rouge préexistant | 43 failed (43) | 43 failed (43) | ziel/strategie.js de la tête ≠ lignes citées par AUDIT-08 (43/43 ; déjà 6 et 1 rouges sur la branche) |
| e319c59dc6 | `src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` | absent | rouge causé (tête) | 1 failed | 5 passed (6) | 1 failed | clé an : gesamtPruefen de la tête ne passe pas par suchenSchnell (raccord non posé) |
| e319c59dc6 | `src/modules/v2/szenario/__tests__/modell-ressourcen-1219.test.js` | absent | rouge causé (tête) | 3 failed | 6 passed (9) | 3 failed | szenario de la tête sans le modèle inventaire/trajet (lot non posé) |
| e319c59dc6 | `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` | absent | rouge causé (tête) | no tests | no tests | TypeError fahrerDa is not a function : export absent du module de la tête |
| e319c59dc6 | `src/modules/v2/ziel/__tests__/praeferenz-rang-1219.test.js` | absent | rouge causé (tête) | 202 failed | 204 passed (406) | 202 failed | 202/406 : ordre 8.2 de la tête ≠ ziel de la branche (lot non posé) |
| c6ed9a0a3b | `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | autre | rouge causé (tête) | 9 skipped (9) | 9 skipped (9) | assemblage rolldown du banc sans le suffixe ?worker&url (pdfjsLaden, COMPAT-IOS f93bf79dc8 sur la tête) ; la version du banc de la tête est verte |
| c6ed9a0a3b | `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` | absent | rouge préexistant | 2 failed | 2 passed (4) | 2 failed | empreintes « pose m » : aucune pose pure n'a ce rendu (rouge aussi sur la branche) |
| c6ed9a0a3b | `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-planspiel-1219-chromium.test.js` | autre | vert | 4 passed (4) | 4 passed (4) |  |

Lecture : les 17 « causés » sont tous du même type — le lot modifie des fichiers QUI EXISTENT sur la tête, et la tête en porte une autre
version (pas de fusion ici, par construction). Ils ne verdissent qu'avec l'intégration de leur lot ; aucun ne signale un défaut du banc,
sauf `zugang-c1-1219-chromium` (version de la branche) : son assemblage rolldown ne gère pas `?worker&url` introduit sur la tête par
COMPAT-IOS f93bf79dc8 — la version de ce banc PRÉSENTE sur la tête est verte (§3), à garder à la pose.

keine-paie (signalé à part) : `v2/__tests__/keine-paie-jsx-1219.test.js` (absent de la tête ; versions e13d190143 et e319c59dc6) est
vert sur sa branche et ROUGE sur la tête : garde + V2Ausfuehrung.jsx, EntscheidungAnlegen.jsx, V2Pilot.jsx, V2Zweiter.jsx (sorties hors
liste A dans les versions de la tête). Ce ne sont PAS les 2 rouges connus (zweiterStand.js, HeuteZuerst.jsx, pris par C1). Aucune
paie ouverte : la garde lit des sorties jsx, pas de fichier de paie.

### 3. Les 68 preuves d'I98 rejouées sur la tête pure
51 vertes (UTC+Berlin) ; 14 fichiers absents de la tête ; 3 ROUGES sur la tête, préexistants à la tête (bancs de forme d'hôte rendus
faux par des fusions de la pose : `ansicht/karte/liste-karte-1219` — rendu V2LageVoll ≠ d'avant (fermeture A46, 4c66524113/f8f5873a46) ;
`ansicht/maoptionen/ma-optionen-1219` — V2TerrainMa.jsx 131 lignes au lieu de 130 (fusions terrain-ma-echt / b-pilot-coherence) ;
`ansicht/tafel/tafel-1219` — V2LageKopf : 7 lignes changées au lieu de 2).
Listes livrées (`besoins/registre/`) : `tests-c2-{utc,berlin}.txt` = **63 verts sur la tête** (51 + 12 de sicht-ma-n identiques sur la
tête) ; `tests-c2-hors-tete-{utc,berlin}.txt` = 17 verts hors tête (14 d'I98 + 3 de §2). Voir LISEZ-MOI.

### 4. Registre à blanc sur la TÊTE (`--prod = --integration = HEAD` @436faa2846, `--tests` = les 63 ; patch 01 sans objet)
`REGISTRE-LIVRAISON.md : 62 fonctions, 106 sections` ; sortie dans le brouillon, aucun fichier du dépôt modifié. Lots du compte 2 :

| lot | listes vertes (63) | + 3 rouges de la tête lus | bancs |
|---|---|---|---|
| ansicht/choix | getestet | getestet | 1/1 |
| ansicht/inverse | getestet | getestet | 2/2 |
| ansicht/karte | getestet | integriert | 2/2 |
| ansicht/maoptionen | getestet | integriert | 1/1 |
| ansicht/nutzen | getestet | getestet | 1/1 |
| ansicht/rang | — (dossier absent de la tête) | — | 0 |
| ansicht/tafel | getestet | integriert | 2/2 |
| ansicht/zugangc1 | — (dossier absent de la tête) | — | 0 |
| arbeit | getestet | getestet | 16/16 |
| audit1820 | getestet | getestet | 1/1 |
| auditreste | — (dossier absent de la tête) | — | 0 |
| bildschirme | getestet | getestet | 1/1 |
| kanal | getestet | getestet | 4/4 |
| messen | getestet | getestet | 1/1 |
| modell | getestet | getestet | 14/14 |
| neubewertung | — (dossier absent de la tête) | — | 0 |
| pilot | getestet | getestet | 6/6 |
| referenzen | getestet | getestet | 1/1 |
| stammqualitaet | getestet | getestet | 1/1 |
| vergleich | getestet | getestet | 1/1 |
| versprechen | getestet | getestet | 1/1 |

**17 lots c2 « getestet » avec les listes, 14 si les 3 rouges de la tête sont lus ; 4 lots sans ligne (dossier absent de la tête).**
Le script ne bloque que sur un rouge qu'il LIT : avec les seules listes vertes, karte/maoptionen/tafel paraissent « getestet » alors
que leur banc est rouge sur la tête. État honnête : « integriert ».

### 5. Lots c2 inscrits au bus mais ABSENTS de la tête de la pose n
Bus `reprise/plan-1217:docs/plan-1217/compte2/PRETS.md` : 180 branches c2 (dernier sha inscrit) ; **115 ont ce sha absent de la tête**,
dont 75 avec du code (src/scripts/supabase, hors bancs) différent de la tête et 13 avec seulement des bancs différents. Conséquence commune : **un lot dont le code n'est pas sur la tête ne
peut pas devenir « getestet » dans le registre de la pose n sans intégration** (au mieux « integriert » s'il ne lui manque que des bancs,
sinon pas de ligne).

a) Lots du registre (21 lots c2 d'I98) — fichiers du lot absents de la tête :

| lot | sha qui l'apporte | ce qui manque sur la tête | conséquence registre |
|---|---|---|---|
| ansicht/rang | 77bbaba382 C2-ABWAEGUNG-RANG (I19) | `rang/schalter.js` (+ abwaegungRang.js, raccords Choix/choixWelt/InverseEcht) | pas de ligne → getestet impossible sans le lot |
| ansicht/inverse | 221143c4ed C2-INVERSE-REEL (I9) ; 77bbaba382 ; 9c44dfa2fa | InverseEcht.jsx, reelWelt.js, reelSchalter.js + 3 bancs | 2/2 sur ce qui est posé ; le plan réel absent |
| ansicht/zugangc1 | 2d20470384 C2-ZUGANG-C1 (F41) | ZugangC1Stil.jsx et 3 fichiers | pas de ligne |
| auditreste | 6fc8265c8a C2-AUDIT-RESTE (I8) | dossier entier (3) | pas de ligne |
| neubewertung | 5bfcb903e3 C2-SENS-ESSAI-N (I67) | dossier entier (2) | pas de ligne |
| pilot | 00d2f3c3b2 C2-PILOT-BRANCHE ; cc7e048099 C2-PILOT-P3 | branche.js + banc pilot-p3 | getestet sur 6 bancs présents ; 17.3/17.4 branche absente |
| kanal | 3ad87d1cc7 C2-ZWEI-TABS-C2 ; c7795625ac C2-RELECTURE-SQL-C2 | 2 + 1 bancs | getestet sur 4 bancs présents |
| audit1820 | ede8720085 C2-RELECTURE-C2-MOTEURS | 1 banc | getestet sur 1 banc présent |
| stammqualitaet | 8c80448061 C2-RELECTURE-C2-ECRANS B-S1 | 1 banc | getestet sur 1 banc présent |

b) Branches du bus dont le code manque à la tête (racines, ≤ 33 fichiers de code ≠ tête ; les 33 branches au-delà sont des
intégrations c2 cumulées : essai-n-plus, integration, relecture-vague6, rouges-essai-2, …, qui contiennent ces racines) :

| branche @ sha | fichiers de code ≠ tête | bancs ≠ tête | où |
|---|---|---|---|
| c2-inverse-reel-1219 @ 221143c4ed | 33 | 18 | v2/ansicht(5) v2/ansicht/inverse(4) src/modules(3) v2/ziel(2) |
| c2-ziel-haus-1219 @ 596e2e2bd6 | 33 | 20 | v2/ziel(6) v2/ansicht/inverse(5) v2/ansicht(4) v2/ansicht/fristen(3) |
| c2-abwaegung-rang-1219 @ 77bbaba382 | 26 | 17 | v2/ansicht(5) v2/ansicht/inverse(4) src/modules(3) v2/ziel(2) |
| c2-zwilling-graphe-1219 @ 982d547d1b | 11 | 7 | v2/ansicht/zwilling(8) src/modules(3) |
| c2-index-besoins-1219 @ c1c97f0d2a | 10 | 4 | src/modules(8) scripts/c2-besoins(1) scripts/allumage-1218(1) |
| c2-zwilling-reel-1219 @ ba42524cac | 9 | 5 | v2/ansicht/zwilling(6) src/modules(3) |
| c2-lots-perdus-1219 @ f3a584675a | 9 | 4 | src/modules(8) scripts/allumage-1218(1) |
| c2-a-ids-1219 @ e8cab19fcc | 9 | 4 | src/modules(8) scripts/allumage-1218(1) |
| c2-solveur-1219 @ fb0329a48d | 8 | 3 | v2/personal(3) v2/ziel(2) v2/szenario(2) scripts/v2-mess(1) |
| c2-audit-reste-1219 @ 6fc8265c8a | 8 | 1 | v2/auditreste(2) v2/ansicht/terrain(2) v2/ansicht(2) v2/ressourcen(1) |
| c2-stil-cle-1219 @ 3c916207e1 | 8 | 3 | v2/ansicht(3) v2/ansicht/lage(2) src/modules(2) v2/pilot(1) |
| c2-solveur-schnell-1219 @ 059a6eb9b8 | 7 | 1 | v2/personal(3) src/modules(2) v2/szenario(1) scripts/v2-mess(1) |
| c2-pilot-branche-1219 @ 00d2f3c3b2 | 7 | 4 | v2/pilot(2) v2/ansicht/tafel(2) v2/ansicht/pilotbranche(1) v2/ansicht/pilot(1) |
| c2-zugang-cle-n-1219 @ c269a4e2a3 | 7 | 3 | v2/ansicht(3) v2/ansicht/lage(2) v2/pilot(1) src/modules(1) |
| c2-fristen-fragil-1219 @ a6f77b358c | 6 | 4 | v2/ansicht/fristen(3) v2/ziel(1) v2/ansicht(1) src/modules(1) |
| c2-zugang-c1-1219 @ c6ed9a0a3b | 6 | 5 | v2/ansicht/zugangc1(2) src/modules(2) v2/ansicht/lage(1) v2/ansicht(1) |
| c2-allumage-pose-n-1219 @ 4131c4860a | 6 | 2 | scripts/c2-allumage(6) |
| c2-a-partiels-1219 @ 3d62f89aca | 6 | 3 | scripts/c2-allumage(6) |
| c2-allumage-n-final-1219 @ 5cba9945ed | 6 | 4 | scripts/c2-allumage(6) |
| c2-perf-1219 @ b233e7a9f3 | 5 | 0 | v2/personal(3) v2/szenario(1) scripts/v2-mess(1) |
| c2-kontinuitaet-experte-1219 @ 552a36ae5a | 5 | 2 | v2/ansicht/zwilling(4) src/modules(1) |
| c2-langue-1219 @ 6697356a37 | 4 | 1 | scripts/c2-langue(2) v2/pilot(1) v2/ansicht/lage(1) |
| c2-a54-1219 @ dc1bca2297 | 4 | 1 | v2/szenario(2) src/modules(2) |
| c2-ecran-choix-1219 @ a12d5ca8f6 | 3 | 2 | v2/ansicht/choix(2) v2/szenario(1) |
| c2-getestet-1219 @ 2bd66f277b | 3 | 3 | src/modules(2) v2/anschluss(1) |
| c2-audit-10-4-1219 @ 4ba33dd918 | 3 | 2 | src/modules(2) v2/audit104(1) |
| c2-allumage-ordre-1219 @ a1276853ce | 3 | 1 | scripts/c2-allumage(3) |
| c2-relecture-c2-ecrans-ba1-1219 @ 80dcd56a6f | 3 | 3 | src/modules(2) v2/audit104(1) |
| c2-rouges-pose-n-1219 @ 85864e4dd9 | 3 | 6 | v2/ressourcen(1) v2/pilot(1) v2/anschluss(1) |
| c2-paie-garde-1219 @ 855d623a5d | 2 | 1 | scripts/c2-paie(2) |
| c2-bestaetigung-verantwortlich-1219 @ ed3e45d052 | 2 | 2 | v2/ansicht/verantwortlich(1) src/modules(1) |
| c2-montages-1219 @ b64f7bc5ef | 1 | 2 | v2/anschluss(1) |
| c2-livraison-1219 @ 6d358f42dd | 1 | 1 | scripts/c2-livraison(1) |
| c2-controle-pose-n-1219 @ ef7fd5e623 | 1 | 1 | scripts/allumage-1218(1) |
| c2-rueckweg-fiches-1219 @ 642784811d | 1 | 1 | scripts/c2-fichen(1) |
| c2-codiert-getestet-1219 @ 51d65fb3bb | 1 | 5 | scripts/c2-mutation(1) |
| c2-appelants-a-1219 @ 9534a7b60c | 1 | 1 | v2/gedaechtnis(1) |
| c2-rouges-poses-pures-1219 @ 2d4293adfa | 1 | 2 | src/hooks(1) |
| c2-sicht-ma-n-1219 @ b781c1299d | 1 | 1 | scripts/c2-sicht-ma(1) |
| c2-sicht-ma-pglite-1219 @ 77aec727b6 | 1 | 2 | scripts/c2-sicht-ma(1) |
| c2-sicht-ma-delta-1219 @ 35f811d2b2 | 1 | 3 | scripts/c2-sicht-ma(1) |
| c2-seul-ziel-haus-1219 @ 51f661bda0 | 1 | 1 | v2/ziel(1) |
