PRÊT · Teil `kosten` (livre KOSTENWELT) · c4/direkt-wirtschaft-1223 @ ff11d0531ac · égalité 3/3 (km, vertrag, huellen, contre welt-bauen.py, monde inventé) · 0,3 s (premier passage 4,1 s dans Node, chargement des modules compris)

EN COURS · la page (`seite/kosten.js`) lit ces entrées : prix absent, distance relevée, prix d'une nuit, estimation contre dépense.

**Pour C2-SIM-KERN (Bauer `kern`)** : `braucht: ['KOSTENWELT', …]`, puis `...fuerKern(K.KOSTENWELT, { person: (id) => 'p000' ou null, ort: (name) => indice ou null })` (`direkt/kosten/kostenWelt.js`). Cela remplace les blocs km, tarif, vertrag et huellen de welt-bauen.py, et ajoute kmMatrix, nacht, vergleich, geldSicht, geldFehlt, ohneOrt.
**Pour C2-PLAN-MOTOR** : la Wirtschaft est lue une fois par passage sous `K.einmal('wirtschaft:true', …)` ; même nom chez vous = une seule lecture.

Écarts voulus : le tarif était écrit en dur (8 l, un prix), il vient maintenant de la règle de l'app ; une Baustelle portée par deux contrats n'a plus de reste d'heures (avant : le dernier contrat gagnait).
Sans le droit aux montants : aucun euro ne sort, aucune comparaison. Essayé avec chefin, statistiker, einsatzleiter, et une base sans aucune donnée de coût.
