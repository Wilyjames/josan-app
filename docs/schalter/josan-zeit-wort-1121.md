# josan:zeit_wort_1121

- **Clé** : `app_config.read_from["josan:zeit_wort_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `zeitWortAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/lib/assistent/grammatik.js` (`lesen`, texte de la case « zeit » de `verstanden`).
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 2 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) : « Jeden Freitag um 15 Uhr: bereite die LN der Woche vor » et « Wer arbeitet am Montag? » affichent, dans la ligne « Verstanden » du Josan-Assistent, la pastille « ZEIT : [object Object] ». Un temps dit par un jour de la semaine, par « nächste Woche », par une trace (Nacht, Früh, Spät) ou par une plage horaire seule n'a pas de morceau de phrase.

## AUS (défaut)
Le texte d'hier, au caractère près (« [object Object] » compris).

## AN
La pastille porte le mot tel que la personne l'a écrit (« Freitag », « nächste Woche », « Nachtschicht », « 22:00–06:00 ») ; un clic sur la pastille corrige ce mot dans la phrase. Les cases lues (`zeit`, `fehlt`, `wert`) ne changent pas : seul le texte affiché change.

## Preuve
`src/lib/assistent/__tests__/zeit-wort-1121.test.js` (témoin des cartes ; AUS = hier ; AN = le morceau ; cases identiques dans les deux états).

## Retour arrière
Retirer la valeur.
