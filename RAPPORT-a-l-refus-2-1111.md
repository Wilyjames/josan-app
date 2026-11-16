# RAPPORT — a/l-refus-2-1111 (A.l-refus, lot 2, express)

Faute : P002-5, BLOQUANTE. Le geste « LN entfernen » du Mitarbeiter laissait un Nachweis à moitié effacé.
Branche partie de la tête du train, origin/coord/train-ecrans-5 @145305cc56.

## Ce qui se passait
`dateiEntfernen` (src/lib/files.js) fait deux écritures dans cet ordre :
1. il efface le binaire : `file:<id>` passe à null, réponse PATCH 200 ;
2. il retire la ligne de l'index `state:fileindex`.

La deuxième écriture recevait un 403 (42501). L'erreur remontait alors à `lnEntfernen` (planGesten.js), qui s'arrêtait sur un toast technique. Résultat :
- l'entrée `state:ln` restait « hochgeladen ✓ » et pointait sur un fichier vide ;
- ensuite, ni « hochladen » ni « entfernen » ne marchaient plus.

## Pourquoi l'index est refusé
Il s'agit d'une règle de droit voulue, pas d'une policy RLS ni d'une porte de l'app. Pour le Mitarbeiter, la règle d'écriture de `state:fileindex` est `{"form":"anhaengen","eigen":"datei_eigen"}` (migration 20261108100100). La fonction `app_state_eigen_schreiben`, en forme « anhaengen », refuse tout retrait d'une entrée sans `prefix_weg` et rend « bestehende Einträge werden nicht entfernt ». Un Mitarbeiter ne doit pas pouvoir retirer des lignes de l'index, qui est commun à tous : la règle est juste.

Il ne faut donc pas de correction serveur. Élargir ce droit irait contre la règle du lot (jamais un droit élargi sans interrupteur ni preuve).

## Correction (côté app, une ligne, files.js:203)
Si l'écriture de la ligne d'index est refusée (droit ou réseau), elle ne fait plus échouer l'effacement : la fonction rend `zeile:false`.

C'est ce que l'en-tête de la fonction promet déjà (S39, 05.09) : « une ligne restée seule se voit (`fileindexZeilenPruefen`) et se répare, un binaire resté seul ne se voit plus du tout ».

Le binaire et l'entrée LN partent ENSEMBLE. Il reste au plus une ligne d'index orpheline, qui est visible et réparable par le bureau.

Le nombre de lignes de files.js ne change pas : le fichier est cité par numéro de ligne.

## Bancs
- `src/__tests__/parcours-002-1111/ln-entfernen-halb-geloescht.rouge.test.js`, apporté de a/parcours-002-1111 tel quel : ROUGE avant (1 rouge), VERT après (1/1).
- Les bancs qui touchent `lib/files.js`, `dateiEntfernen` ou `lnEntfernen` : 52 fichiers, 618 tests verts.
- Commande : `TZ=Europe/Berlin TMPDIR=<neuf> BANK_TMP=<neuf> npx vitest run src/__tests__/parcours-002-1111/ln-entfernen-halb-geloescht.rouge.test.js`

## À vérifier ensuite (hors ce lot)
Le retrait de l'entrée `state:ln` par le Mitarbeiter passe par la règle `{"form":"karte","schluessel":"blocktag"}` (sa clé de Block-Tag). Le banc rejoue le geste sur le magasin en mémoire, pas contre le serveur. Une preuve en PGlite du retrait de sa propre clé `state:ln` reste à faire, par le propriétaire du parcours 002.

## Migrations
Aucune.

## POINT D'ARRÊT
Lot 2 vert, RENDU envoyé à A.chef-lib.
