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

Source de la parole : bus yjad (B.design), seule source à ce jour ; B a demandé à A de l'inscrire au Wortlaut
(précision du mot « reste » de 416/419).

Verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd (B-1, confirmé par B) : 69a44f9a5 rejeté, les deux
définitions coexistent. La défalque 416 ③ / 419 ④ revient sous le nom `restSchaetzung`
(= Schätzung − Ausgezahlt, null si estimation incomplète, négatif visible), libellé « Schätzung − Ausgezahlt » ;
w416:121, :130, :137 et proprietaire-2210:70 y pointent avec les mêmes valeurs (4, −6, −6, 2).

État : RENDU 2 — voir message bus à C.rel-cet (copie B).
