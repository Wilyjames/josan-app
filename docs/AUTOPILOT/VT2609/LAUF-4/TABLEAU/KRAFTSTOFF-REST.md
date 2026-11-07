# KRAFTSTOFF-REST (B.krest, coordinateur B)

Base : coord/hotfix-accueil 98b2f5e33. Branche : coord/kraftstoff-rest.

Décision Inhaber (relayée par B.design, bus yjad) : Rest = Σ (ausgezahlt − Tankbeleg) sur les Anfragen
payées de la semaine ; une payée sans Beleg → « Tankbeleg fehlt », hors somme.

Lecteurs du Rest : affichage seul (`VerbrauchWoche.jsx#Rest`, repris par `VerbrauchMeineWoche.jsx`).
Aucune Rückzahlung, aucun LN, aucune paie, aucun export ne le lit → codé directement, sans PLAN.

Décisions prises dans l'esprit de l'Inhaber :
- « payée » = une transaction existe (le même juge que `auszahlungOhneBeleg`) ; montant = transaktion.betrag, sinon betragFreigegeben ;
- toutes les Anfragen payées de la ligne entrent (Schicht, ohne Auto, außerhalb) : c'est l'argent reçu, pas l'estimation ;
- Beleg = statut ≠ « fehlt » et belegBetrag lisible ; 0,00 € versé sans Beleg n'est pas « fehlt » (n°108) ;
- Rest = null (« — ») quand aucune Anfrage avec Beleg ne le porte.

État : RENDU — voir message bus à C (copie B).
