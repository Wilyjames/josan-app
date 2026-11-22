# R9 · bestaetigung:zuruecknehmen_refus_bleibt_1121 — staging seul, 22.11.2026

**Verdict : IMPOSSIBLE** (le geste ne s'atteint pas à l'écran dans le cas que vise la clé) — ni OUI ni NON.

- Valeur avant : absente (AUS). Valeur après : `"an"` (laissée allumée).
- Version servie : début `index-BLOZHjo2.js` (11:17Z) ; fin `index-Cs82zpVv.js` (11:52Z).

## Ce qui a été fait
1. Montage : le MA de test a refusé une Schicht fictive (dimanche, KW48, motif « R9 Test Absage ») : conf2 du compte de test 7 → 8 lignes, une seule ligne ajoutée (abgelehnt + motif).
2. Dispo (compte de test administrateur, 1280 px), Disposition › WhatsApp (`/?ort=/wa/kw48-2026`), ligne du compte de test choisie (« 7 · 1 abgelehnt ») :
   - AUS (11:50Z) : bouton « ↩ zurücknehmen » **absent** ; 0 écriture.
   - AN (11:51Z) : bouton **absent** ; 0 écriture.

## Pourquoi c'est impossible
Le seul appel de `bestaetigungRepository.zuruecknehmen` à l'écran est `rueckName` (legacy/App.jsx, vue WhatsApp). Le bouton n'apparaît que si `istGruen(cur)` est vrai, c'est-à-dire `offen === 0 && ab === 0` : **aucune Absage** dans la semaine de la personne. La clé ne change donc quelque chose que dans une course : l'écran Dispo est ouvert pendant que la personne est « verte », puis le MA refuse une Schicht, puis la Dispo clique sans recharger. Pour jouer cette course, le MA doit refuser une Schicht déjà confirmée. Or l'écran MA n'offre plus de bouton sur une Schicht confirmée (sondé). Il faudrait une Schicht neuve posée dans le plan (écriture de plan et nouvel envoi du plan), hors du temps imparti.

## Relecture conf2 avant/après
Non mesurée sur un retrait, puisqu'aucun retrait n'a eu lieu. Le script de mesure existe (m6k-rueck.cjs : empreinte md5 de chaque ligne de state:conf2 avant/après, nombre de lignes changées, lignes « TEST » ou « AUTRE »), prêt pour la course décrite plus haut.

## Remarque pour M3
Sous la garde actuelle (`istGruen`), la clé ne protège que cette course étroite. Le risque d'allumer est faible pour la même raison : sans Absage, AN se comporte exactement comme AUS (doc de la clé).
