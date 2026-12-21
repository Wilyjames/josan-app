# josan:wochentag_frage_1121

- **Clé** : `app_config.read_from["josan:wochentag_frage_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `wochentagFrageAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/lib/assistent/faktenraum.js` (`wochentagDatum`, appelée par `tagesParameter` et `werKannParameter`).
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 6 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) : « Wer arbeitet am Montag? » et « Wer ist am Freitag frei? » reçoivent « An welchem Tag? » au lieu d'une réponse. « morgen » et « am 2. Oktober » répondent ; un jour de la semaine, non. C'est la question la plus courante du métier.

## AUS (défaut)
La question en retour d'hier (« An welchem Tag? »).

## AN
Un jour de la semaine désigne sa prochaine occurrence APRÈS aujourd'hui (jour de Berlin) : « am Montag », dit un lundi, est le lundi suivant — « heute » dit aujourd'hui ; avec « nächste Woche », ce jour de la semaine calendaire suivante. Vaut pour « Wer arbeitet / wer ist frei am … » (TAGESLAGE) et « Wer kann am … » (WER_KANN). Une date écrite ou un mot relatif (heute, morgen) gagnent toujours. La date trouvée est dite en toutes lettres dans la réponse (« Am Freitag, 2. Oktober … »), comme pour « morgen » : une lecture fausse se voit. Aucun droit ne change : la réponse est celle de la même date écrite.

## Preuve
`src/lib/assistent/__tests__/wochentag-frage-1121.test.js` (témoin des cartes ; AUS = « datum » manque ; AN = neuf questions datées, réponse identique à celle de la date écrite, « wer kann » compris ; dates écrites et mots relatifs inchangés).

## Décision (22.11.2026)
« am Montag » dit un lundi = le lundi SUIVANT. Tranché sans attendre (règle du propriétaire « ne bloque pas, tranche », avis de M3) : en allemand courant « heute » dit aujourd'hui, et la date calculée est toujours affichée (« Am Montag, 23. November … »). Le propriétaire peut revenir dessus : la clé est éteinte.

## Retour arrière
Retirer la valeur.
