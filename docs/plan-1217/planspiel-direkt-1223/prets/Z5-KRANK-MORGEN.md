# Z5 : une Krankmeldung à 05:15, du téléphone au remplaçant (sans la paie)

Joué dans l'app montée, base inventée, horloge posée au 24.12. à 05:15. Un Mitarbeiter a une Schicht à 07:00, il conduit deux collègues, et il est malade.

| Sujet | Pour la production (h97a, 029389d24a4) | App réunie (branche `c4/krank-morgen-1223`, base 983aae57d0f) | Clé, éteinte |
|---|---|---|---|
| 1. Le conducteur est absent, ses passagers l'apprennent | `c4/fix-fahrer-abwesend-1223` @ a3c2c1ebe2a | d6e7cb50a02 | `fahrgemeinschaft:fahrer_abwesend_1223` |
| 2. Ce qui a besoin d'Ersatz est en haut des Anträge | – | ba267be5000 | `antraege:ersatz_oben_1223` |
| 3. « Heute » dit « Krank gemeldet » | – | 2dfc403a1ba | `ma:krank_heute_1223` |

Aucune migration, aucun droit changé, aucun calcul de paie. Personne n'est remplacé tout seul.

## Ce qui n'allait pas, et ce qui change
1. **Les passagers attendaient un conducteur malade.** La Fahrt restait « Bestätigt » à son nom, même quand la Dispo Fahrgemeinschaft ouvrait l'écran. Maintenant : une cloche à la Dispo, une à chaque passager, retirées si la confirmation est retirée. Jamais le motif. Vaut aussi pour un Urlaub.
2. **Après « Ja, bestätigen », l'Einsatzleitung devait chercher.** La ligne passait tout en bas et « Ersatz suchen » n'ouvrait que la Baustelle. Maintenant : en haut, « 3 Schichten brauchen Ersatz », et le bouton ouvre la liste des remplaçants de cette Schicht.
3. **Le malade ne savait pas s'il devait venir.** Heute gardait « Beginn in 1 Std. 45 », « Schicht bereit », « PSA bestätigen ». Maintenant : « Krank gemeldet, gesendet um 05:15 », puis « Du musst heute nicht zur Schicht ». « Krank von » propose aujourd'hui.
   Sans clé : une absence confirmée est relue tout de suite, et « Dein Stand » ne dit plus « bereit » un jour d'absence.

## Ce qui marchait déjà
Deux touches jusqu'au formulaire, la cloche « kritisch » à l'Einsatzleitung tout de suite, « du musst diese Schicht nicht antreten » au Mitarbeiter (mais seulement quand quelqu'un ouvre le Wochenplan).

## À d'autres
- **Cockpit (A1)** : tant que la Krankmeldung attend, « Heute im Einsatz » montre la Schicht en vert, « bestätigt ». Après la confirmation, « 1 Person fehlt », c'est juste.
- **A3** : le message au Mitarbeiter dit « Krankmeldung — genehmigt ». « bestätigt » serait plus juste.
- **MA-TELEFON** : le formulaire Krank nomme deux fois de suite les six destinataires.

## Essais
Voir le bas de la fiche après la série des voisins. Pas essayé : vraie base, vrai téléphone, push, une Fahrt saisie à la main (Handfahrt), la dernière étape chez le remplaçant.
