# A54 — BESOIN COMPTE 1 (facultatif, aucun patch appliqué)

Le lot A54 ferme 5.3, A06-5, A06-6 et 7.5 n° 2 **sans toucher** au code du compte 1 : tout est dans
`src/modules/v2/szenario/audit54.js`, derrière `concept:v2_audit54_1219` (AUS), par ajout seulement.
Les moteurs aktiviert `zeit/zahlen.js`, `zeit/vertraege.js`, `dossier/beziehung.js` et `kern/vertrag.js` rendent la même sortie
(banc `audit54.test.js`, bloc « les moteurs aktiviert sont intacts »).

BESOIN COMPTE 1, pour le jour où la clé est allumée (décision du compte 1, propriétaire R-A) :
1. 5.3 : les appelants de `pruefeRelation` (`zeit/vertraege.js`) lisent le mot par `bindungEinheitlich` ; à terme,
   `RELATION_ARTEN` est remplacé par `BINDUNGEN` (ça change la sortie d'un moteur aktiviert : sous clé, avec un banc).
2. A06-5 : les écrans qui montrent `fristStand` appellent `fristStandMitDatum` (porte `audit54Tor.frist`).
3. A06-6 : les écrans de rapprochement appellent `gleicherUmfang` (porte `audit54Tor.umfang`) au lieu de `angleichen` seul.
4. 7.5 n° 2 : le contrat `Bedarf` (`kern/vertrag.js`, docs/v2-1216/CONTRAT.md §2) gagne le champ `prioritaet` par poste ;
   jusque-là `pruefeBedarfPrioritaet` et `nachPrioritaet` le lisent sans changer le kern.
