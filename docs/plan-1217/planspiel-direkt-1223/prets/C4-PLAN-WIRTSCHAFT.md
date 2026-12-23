PRÊT · Teil `kosten` (livre KOSTENWELT) · c4/direkt-wirtschaft-1223 @ ff11d0531ac · égalité 3/3 (km, vertrag, huellen, contre welt-bauen.py, monde inventé) · 0,3 s (premier passage 4,1 s dans Node, chargement des modules compris)
PRÊT · page `seite/kosten.js` (sur ce bus) · avec les anciennes données : 35 feuilles sur 35 au même texte qu'avant ; avec les nouvelles : 0 erreur, 1440 et 390

**Reste, chez C2-SIM-KERN (Bauer `kern`)** : `braucht: ['KOSTENWELT', …]`, puis `...fuerKern(K.KOSTENWELT, { person: (id) => 'p000' ou null, ort: (name) => indice ou null })` (`direkt/kosten/kostenWelt.js`). Cela remplace les blocs km, tarif, vertrag et huellen de welt-bauen.py, et ajoute kmMatrix, nacht, vergleich, geldSicht, geldFehlt, ohneOrt. Sans ces champs, la page marche comme avant.
**Pour C2-PLAN-MOTOR** : la Wirtschaft est lue une fois par passage sous `K.einmal('wirtschaft:true', …)` ; même nom chez vous = une seule lecture.

Ce que la page montre en plus : distance mesurée du Wochenplan quand la personne n'a pas de Tankanfrage ; dernier prix payé par nuit près de la Baustelle ; « Stimmen die Schätzungen? » (nombre de comparaisons, estimé, payé, et ce qui n'est pas comparable) ; le nom de chaque donnée qui manque.
Écarts voulus : le tarif était écrit en dur (8 l, un prix), il vient de la règle de l'app ; une Baustelle portée par deux contrats n'a plus de reste d'heures (avant : le dernier contrat gagnait).
**Fuite fermée** : les phrases « … € Kosten sind nur pauschal umgelegt » montraient un montant aux profils sans droit. La page les cache. Mais D2 (`rest`, moteur kosten) porte toujours ces montants : à retirer dans la donnée elle-même pour ces profils (C2-PS-KONZEPT-ENTSCHEIDUNG-2, C2-KONZEPT-RECHTE).
Droits : aucun euro ni comparaison sans le droit (chefin, statistiker, einsatzleiter essayés) ; base sans aucune donnée de coût essayée.
Pas essayé : la page dans l'app avec le Bauer `kern` en direct (il n'existe pas encore).
Test `nichts-festes` de C2-PLAN-EINSTELLEN passé sur mon Teil : 3/3.

## Réserve R4 : la maison Material, relue à l'écran (exemplaire anonyme, 1440 et 390)
Sept pièces ouvertes, 0 erreur, aucun débordement. Le total est juste : 4 choses ouvertes = 3 (Bedarf klären) + 1 (Im Lager bereit). Chaque pièce vide dit pourquoi.
À corriger, une chose (C2-NICHT-GELESEN) : la maison dit « Signale: nicht gelesen. » et la pièce 1 dit au même moment « Signale 6 ». Ce sont deux choses différentes : les messages reçus, et les règles de signal rangées dans la pièce. Les mots sont les mêmes : écrire par exemple « Eingegangene Meldungen: nicht gelesen ».
Pas fait : comparer avec l'écran Material de l'app au même instant (l'exemplaire anonyme n'est pas dans l'app).

FINI
