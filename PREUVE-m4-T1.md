VERDICT C.rel-m4 · M4 T1 · tête d0ef1248b · patch-id cc22a00430f0… vérifié identique
**REJETÉ** (1 Majeur ; le rangement kraftstoff lui-même est juste)

Ce qui tient (vérifié à la source) :
- Les 69 cellules K4 sont toutes dans le rangement. Sur le socle : 127 au registre (SOURCE 67 / INSTRUMENT 50 / DREHBUCH 20) et 122 au Drehbuch (68 / 42 / 12). `--drehbuch` sur K4 5f3518183 (T3 ACCEPTÉ par C.rel-k4, descendant de c289b35f8) donne 0 non rangé. APP 0, justifié :
  · bewegungId : le résolveur garde `vorschuss_fehlend` (gabarit-aufloesen.mjs:267), la porte n'accepte que `storno_vorschuss` (repository.js:2134), et vorschussFehlend écrit `storno_vorschuss` (:1516). L'app est cohérente, c'est l'instrument qui a tort.
  · rueckzahlungAnfordern : la porte (repository.js:2683) ne garde aucun statut, et l'écran l'offre dès istGenehmigt (logic.js:1802). La garde `angenommen` du résolveur (:243) est plus stricte que l'app : c'est un défaut d'instrument.
  · dateiId, versuchId, premier rang : le classement en INSTRUMENT ou DREHBUCH est juste.
- Les 5 gestes `|recht-entzogen|` sont bien rangés DREHBUCH. Le droit est retiré par rechte.mjs, et les cinq portes sont des écritures automatiques au refus silencieux (planung.js:1054, lohnkosten.js:176, verwaltung/repository.js:2510). LIVE RIGHT REMOVED passe sur les cinq.
- Codes nus : kraftstoff-sans-source 0 ; file-des-defauts 0 (1135 lus, 0 non rangé) ; liens --plan --controle 0 (7869 gestes) ; refus-motif-leer 0 ; ESLint 0 ; build 0 (index 4u6smYoC). Invariants 22520 / 1901 / 21440.
- Mutants kraftstoff : 6 sur 6 tués (K1 garde corrigée, K2 Rückzahlung au monde, K3 ligne ôtée, K4 grund de la porte changé, K5 HORS-RESSORT rangé SOURCE, K6 case vidée).

MAJEUR. Deux règles R10 de outils/M4/file-des-defauts.mjs rangent en DREHBUCH (à K4) des défauts d'app. La sonde sonde-r10.mjs montre que les mutants F1 et F2 survivent :
- :298 `D-RUECKWEG-AUTRE-OBJET`. La règle ne demande que « nicht gefunden » et `mesure.details` non vide, sans comparer l'objet visé par l'inverse à celui de l'aller. Scénario : au rejeu de K2, une porte inverse perd réellement l'objet rendu par l'aller. La file le range en recette fausse de K4, le défaut d'app disparaît.
- :302 `D-RUECKWEG-SANS-AKTEUR`. La règle prend tout « Kein Schreibrecht » sans vérifier que la recette n'a pas d'acteur (`kontrollParameter.RÜCKWEG.akteur`). Scénario : la recette nomme le bon acteur, et la porte le refuse à tort (droit de l'app cassé). La file le range en DREHBUCH.
Remède : ② exiger que l'id visé par l'inverse ≠ les ids de `mesure.details` ; ③ exiger l'absence de `RÜCKWEG.akteur` dans la recette du geste (o). Sinon, laisser la cellule non rangée (null).

Mineurs (non bloquants) :
- file-des-defauts.mjs:130 et FILE-DES-DEFAUTS.md §R10 : « erwartet.ergebnis doit être ok » est faux pour `refus->still`. Le droit est retiré, l'attente juste est `still`. Si K4 écrit « ok », le rejeu rougira.
- kraftstoff-sans-source.mjs : « l'écran offre dès istGenehmigt » n'est pas relu par l'outil (contrairement à la garde bewegungId). Un changement de la porte rueckzahlungAnfordern ne le ferait pas sortir à 1. Il faut ajouter la relecture `zeileVon`.
- Hors lot, pour B : rueckzahlungAnfordern ne refuse pas une Anfrage non genehmigt (seul l'écran filtre). À regarder chez D*.

Décision prise seul (§0) : le RENDU demande de juger le tri, et le prompt classe Majeur toute règle qui fait passer un défaut d'app pour autre chose. Les deux règles valent aussi pour les courses à venir, d'où le REJET, même si les 4 cas de la course 10 sont rangés à juste titre aujourd'hui.

---
## Sorties brutes
- sonde-r10 (sur d0ef1248b) : F1 => D-RUECKWEG-AUTRE-OBJET (survit) · F2 => D-RUECKWEG-SANS-AKTEUR (survit) · F3 => null · F4 => D-DREHBUCH-RECHT-ENTZOGEN · F5 => D-TORBEREICH · F6 => null
- mutants kraftstoff K1..K6 : code 1 chacun (tués) ; tête intacte : code 0
- ks socle : registre 127 {SOURCE 67, INSTRUMENT 50, DREHBUCH 20} ; Drehbuch 122 {68, 42, 12} ; ressort {RÈGLE 101, RÉSOLU 6, HORS-RESSORT 15}
- ks --drehbuch K4 5f3518183 : 122 {68, 42, 12}, écarts []
Lancer : `node sondes/sonde-r10.mjs <wt>/docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs`
- merge-tree : PROD (k3/deploy-t24d 39f14f7cc) propre ; aucune branche coord/* ni *-t25 ne touche FILE-DES-DEFAUTS.md, TABLEAU/M4.md ou outils/M4/.
