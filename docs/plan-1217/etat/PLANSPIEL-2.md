# PLANSPIEL-2 — état (lecteurs des intérieurs, 6 domaines)

Branche : reprise/planspiel2-innen-1218 (depuis origin/reprise/pose-1217-k @ 84201a787f).
Mission : lesen/innen/<domaene>.js (Kraftstoff, Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, Anträge) + bancs lesen/innen/__tests__/.

## Journal
- 18.12 18:45Z : contrat du modèle d'intérieur (10 lignes) envoyé à PLANSPIEL (session_016ocQJZkqe4dYh21s4VM5P4), copie COORD. En attente d'accord.
- 18.12 18:58Z : étude des sources Kraftstoff (leitstandAus de fuelreqRein.js, catalogue kraftstoff_ablauf_*, liens profonds par src/lib/navigation/adresse.js adresseBauen/linkAdresse — module pur vérifié par regelLeserTransitiv). logic.js du Kraftstoff NON importable (tire src/lib/woche.js, interdit) → lecteur autonome.

- 18.12 19:15Z : PLANSPIEL sans réponse (relancé une fois) → Kraftstoff codé sur le contrat proposé (adaptable).
- 18.12 19:25Z : LOT 1 KRAFTSTOFF PRÊT. lesen/innen/_innen.js (aide commune du contrat) + lesen/innen/kraftstoff.js (lesenInnenKraftstoff, clé planspiel:innen_kraftstoff_1218 AUS) + banc lesen/innen/__tests__/kraftstoff.test.js 17/17 UTC et Berlin ; garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4 UTC et Berlin ; build factice 142 assets, 0 hôte réel. Sources : kraftstoffRepository.leitstand() (anfragen, rueckzahlungen, belegverluste, tankbelegPapierkorb ; JAMAIS lohnabzuege/konten/bewegungen), fahrzeuge(), file des signaux.

## Prochain point
LOT 2 Fuhrpark.
