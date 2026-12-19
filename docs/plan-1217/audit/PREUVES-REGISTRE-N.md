# C2-PREUVES-REGISTRE-N (I98) — 19.12.2026 · preuves `--tests` du registre pour les lots du compte 2

Branche `reprise/c2-preuves-registre-n-1219` depuis `reprise/c2-bancs-uniques-1219` @d6e8e83f61. Registre jamais écrit au dépôt.

## Déjà là (non refait)
- `besoins/registre/tests-c2-{utc,berlin}.txt` (I77 @51d65fb3bb : 54 bancs mesurés sur la pose n e1a1bffb40).
- Le patch de la fiche `concept-v2-parallel-1218` (et `concept-v2-vertraege-echt-1218`) : `besoins/defauts-essai-n/1-fiches-profil-compte1.patch`
  (C2-DEFAUTS-ESSAI-N). Repris tel quel en `besoins/registre/01-fiches-profil-parallel-vertraege.patch` ; s'applique sur cette branche ;
  avec lui, `pilot-173-174` passe à 17/17 en UTC ET en Berlin.

## 1. État des lieux des listes (I77 → cet arbre)
- Lots du compte 2 (code majoritairement COMPTE2, découpage du registre) : 17 → **21** (+ `ansicht/rang`, `ansicht/zugangc1`,
  `auditreste`, `neubewertung`).
- Bancs : 54 → **66** dans l'arbre. 13 nouveaux : inverse ×3 (doublon-strategie, inverse-reel, relecture-inverse), zugangc1 ×3, audit1820
  relecture-moteurs, auditreste, kanal ×2 (relecture-sql-c2-pglite, zwei-tabs-c2), neubewertung neuberechnen, pilot-p3,
  stammqualitaet relecture.
- 1 banc disparu : `v2/modell/__tests__/voreinstellung-1219.test.js`. Sur cette lignée il est sous
  `v2/gedaechtnis/__tests__/voreinstellung-1219.test.js`, un lot mixte, hors compte 2.
- Branches c2 livrées hors de cet arbre : seule `corrige-delta-n` (a463b2d3c3) se fusionne proprement → ses 3 bancs ajoutés. Les autres
  entrent en conflit avec cette base (ETAT-CIBLE, REGISTRE, fiches, hôtes). C'est le travail de l'essai ; leurs 44 bancs COMPTE2 restent
  à mesurer dans l'essai 3 :

| branche | banc |
|---|---|
| b781c1299d | `scripts/c2-403/__tests__/c2-403-scan.test.mjs` |
| b781c1299d | `src/__tests__/c2-relecture-pose-m-final-1219/gefahr-gleich-angeklebt.test.js` |
| b781c1299d | `src/__tests__/c2-relecture-pose-m-final-1219/gen-ohne-lookbehind.test.js` |
| b781c1299d | `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` |
| b781c1299d | `src/__tests__/c2-sicht-ma/sicht-ma-n.test.js` |
| b781c1299d | `src/__tests__/c2-sicht-ma/sicht-ma-planspiel.test.js` |
| b781c1299d | `src/modules/v2/__tests__/einstellen-b-1219.test.js` |
| b781c1299d | `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` |
| b781c1299d | `src/modules/v2/personal/__tests__/voreinstellung-1219.test.js` |
| b781c1299d | `src/modules/v2/propagation/__tests__/a17-auftrag-ein-fakt-1219.test.js` |
| b781c1299d | `src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js` |
| b781c1299d | `src/modules/v2/zeit/__tests__/purete-168-1219.test.js` |
| b781c1299d | `src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js` |
| e13d190143 | `scripts/c2-403/__tests__/c2-403-scan.test.mjs` |
| e13d190143 | `src/__tests__/c2-garde-hotes-1219.test.js` |
| e13d190143 | `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` |
| e13d190143 | `src/__tests__/c2-sicht-ma/sicht-ma-planspiel.test.js` |
| e13d190143 | `src/modules/v2/__tests__/einstellen-b-1219.test.js` |
| e13d190143 | `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` |
| e13d190143 | `src/modules/v2/ansicht/haus/__tests__/banc-croise-an-1219.test.js` |
| e13d190143 | `src/modules/v2/ansicht/pilot/__tests__/meine-profile-rein-1219.test.js` |
| e13d190143 | `src/modules/v2/auditreste/__tests__/audit-revue-1219.test.js` |
| e13d190143 | `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js` |
| e13d190143 | `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` |
| e13d190143 | `src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` |
| e13d190143 | `src/modules/v2/personal/__tests__/voreinstellung-1219.test.js` |
| e13d190143 | `src/modules/v2/szenario/__tests__/modell-ressourcen-1219.test.js` |
| e13d190143 | `src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js` |
| e13d190143 | `src/modules/v2/zeit/__tests__/purete-168-1219.test.js` |
| e13d190143 | `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` |
| e13d190143 | `src/modules/v2/ziel/__tests__/praeferenz-rang-1219.test.js` |
| e13d190143 | `src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js` |
| e13d190143 | `src/modules/v2/ziel/__tests__/voreinstellung-suche-1219.test.js` |
| e319c59dc6 | `src/__tests__/c2-garde-hotes-1219.test.js` |
| e319c59dc6 | `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` |
| e319c59dc6 | `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` |
| e319c59dc6 | `src/modules/v2/ansicht/haus/__tests__/banc-croise-an-1219.test.js` |
| e319c59dc6 | `src/modules/v2/ansicht/pilot/__tests__/meine-profile-rein-1219.test.js` |
| e319c59dc6 | `src/modules/v2/auditreste/__tests__/audit-revue-1219.test.js` |
| e319c59dc6 | `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js` |
| e319c59dc6 | `src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` |
| e319c59dc6 | `src/modules/v2/szenario/__tests__/modell-ressourcen-1219.test.js` |
| e319c59dc6 | `src/modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` |
| e319c59dc6 | `src/modules/v2/ziel/__tests__/praeferenz-rang-1219.test.js` |

## 2. Résultats (chaque banc seul, UTC ET Europe/Berlin)
- 68 verts dans les deux fuseaux → listés.
- `modell/audit06-1219` était ROUGE : il cherchait le MOT « wahrheit06 », et `pilot/plan.js` (C2-ROUGES-BASE) ne fait que citer la clé.
  Recalé : il cherche l'IMPORT réel du module (statique, nu, dynamique). 16/16. Mutations `liste-preuves-registre-n-1219.mjs` 3/3 ROUGES.
- `pilot/pilot-173-174` : ROUGE sans le patch 01 → non listé (voir LISEZ-MOI).

## 3. Registre à blanc (`--prod = --integration = HEAD`, `--tests` = les deux listes ; sortie dans le brouillon)
20 lots du compte 2 « getestet », 1 « integriert » :

| lot | stand à blanc | bancs |
|---|---|---|
| ansicht/choix | getestet | 1/1 |
| ansicht/inverse | getestet | 5/5 |
| ansicht/karte | getestet | 2/2 |
| ansicht/maoptionen | getestet | 1/1 |
| ansicht/nutzen | getestet | 1/1 |
| ansicht/rang | integriert | 0/0 |
| ansicht/tafel | getestet | 2/2 |
| ansicht/zugangc1 | getestet | 3/3 |
| arbeit | getestet | 16/16 |
| audit1820 | getestet | 2/2 |
| auditreste | getestet | 1/1 |
| bildschirme | getestet | 1/1 |
| kanal | getestet | 6/6 |
| messen | getestet | 1/1 |
| modell | getestet | 13/13 |
| neubewertung | getestet | 1/1 |
| pilot | getestet | 5/5 |
| referenzen | getestet | 1/1 |
| stammqualitaet | getestet | 2/2 |
| vergleich | getestet | 1/1 |
| versprechen | getestet | 1/1 |

Manques : `ansicht/rang` n'a aucun banc dans son dossier (« integriert » au mieux) → banc à écrire (lot du compte 2). `pilot` n'est
« getestet » qu'avec le patch 01 appliqué (sinon un de ses bancs est rouge, non lu par le script).
