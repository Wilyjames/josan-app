# PLANSPIEL-2 — état (lecteurs des intérieurs, 6 domaines)

Branche : reprise/planspiel2-innen-1218 (depuis origin/reprise/pose-1217-k @ 84201a787f).
Mission : lesen/innen/<domaene>.js (Kraftstoff, Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, Anträge) + bancs lesen/innen/__tests__/.

## Journal
- 18.12 18:45Z : contrat du modèle d'intérieur (10 lignes) envoyé à PLANSPIEL (session_016ocQJZkqe4dYh21s4VM5P4), copie COORD. En attente d'accord.
- 18.12 18:58Z : étude des sources Kraftstoff (leitstandAus de fuelreqRein.js, catalogue kraftstoff_ablauf_*, liens profonds par src/lib/navigation/adresse.js adresseBauen/linkAdresse — module pur vérifié par regelLeserTransitiv). logic.js du Kraftstoff NON importable (tire src/lib/woche.js, interdit) → lecteur autonome.

## Prochain point
Accord PLANSPIEL → coder lesen/innen/kraftstoff.js + banc ; tests UTC + Berlin ; build factice ; KRAFTSTOFF PRÊT.
