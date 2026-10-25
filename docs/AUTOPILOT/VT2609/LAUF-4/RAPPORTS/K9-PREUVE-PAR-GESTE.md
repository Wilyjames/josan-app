# K9 : la preuve par geste, au format que le comparateur lit

Demandé par l'adjointe 2 le 13.10, sur la mesure de K2 : le PASS de la campagne vaut zéro parce qu'aucune ligne de preuve d'écran ne porte **la valeur relue**. Mesuré sur le train 24 (`cb9901ea5`), vérifié par fetch et non sur le hash annoncé (le socle était déjà à 24 quand 22 m'a été nommé).

## Ce qui était vrai, et ce qui ne l'était pas

**« Ton exécuteur ne produit aucune preuve par geste » est inexact** : il en produit une par geste depuis le début (`beweis.mjs`, une ligne JSONL par geste, avec les clefs du LAUF 2 et les lectures sous `gelesen`), et `beweisSchreiben` refuse une ligne fautive au lieu de l'écrire. Ce qui manquait est plus étroit et plus grave : **ma ligne n'écrivait pas sous les clefs que le comparateur lit**. Il ne lit que `werte` (`wertVon(ecran.werte, w.was)`, `vergleich.mjs:177`) et `ergebnis` (l. 189-192). Mes lectures étaient donc des **preuves invisibles**, et personne ne l'aurait vu avant le 26.11. La substance du signalement est juste ; sa taille n'était pas celle d'un système à construire, mais de deux champs à poser et d'un contrat à épingler.

## Ce qui est posé

| Champ | Ce qu'il porte | Pourquoi |
|---|---|---|
| `werte: [{ was, wert, anker, schirm, profil }]` | LA VALEUR RELUE, sous le `was` du geste | c'est le seul champ que le comparateur chiffre |
| `werteOffen: [{ was, grund }]` | les valeurs attendues que cette preuve NE mesure pas, et pourquoi (`sans-lecteur`, `lecture-echouee`) | hors du champ comparé, pour qu'une preuve se lise à l'œil sans devenir un faux rouge |
| `ergebnis: "ok" \| "refus" \| null` | le verdict MESURÉ | la classe C du comparateur (le serveur tranche autrement que le banc) |
| `basis: { ergebnis, art, motif }` | le verdict de l'essai par la base | elle passe AVANT l'interface (`ecranErgebnis`) |
| `herkunft: { kopf, schmutzig, gitStumm, ausfuehrer, paket, maschine, zeit }` | d'où vient cette preuve | une ligne se lit seule |

**Le lien entre une valeur attendue et la lecture qui la mesure est DÉCLARÉ, jamais devin** : le lecteur porte `was`, du même mot que `erwartet.werte[].was`. Le Drehbuch le fait déjà : `2026-12-03|mitarbeiter|feierabend|M01#v3` attend « présence M01 » et son lecteur porte `was: "présence M01"` sur l'ancre `ze-chip-praesenz` du Zeiterfassung. **Mesuré sur le train 24 : 227 lecteurs portent déjà `was`, et 80 valeurs attendues sont donc chiffrables aujourd'hui, sur 5 129** que 3 307 gestes déclarent.

**`herkunft` suit la règle de K2** : quand git est muet, le champ le DIT (`gitStumm`) au lieu de mentir. `ausfuehrer` est le sha256 des modules de ce lot, donc une preuve rendue par un exécuteur antérieur se reconnaît. Et `paket` est l'identité de ce qui a été **servi** : le NOM du morceau d'entrée et le sha256 de son contenu tel qu'il a été lu, parce que sur un dist les littéraux ne prouvent que la lignée (doctrine P5, sections A à G). Sans lui, la preuve ne dit pas quelle app elle a lue ; il vaut `null` dans une répétition sans copie figée, et le dit.

## Le contrat n'est pas décrit, il est FAIT LIRE

Le banc `ecran-vergleich` importe le **vrai** comparateur du socle et lui donne ma ligne. Six épreuves, et deux ont trouvé une faute de ma part avant qu'elle coûte un jour :

1. **`fuerEcran` du côté écran fabrique un faux rouge.** Mon premier essai écrivait `{ was, fuerEcran: true }` pour une valeur sans lecteur. Le comparateur rend alors `gefunden: true` avec `wert: undefined` (`vergleich.mjs:177-185`), compare `undefined` à la valeur du banc, et classe **B** : « l'écran lit autre chose ». Sur une valeur que l'écran n'a jamais prétendu mesurer. `fuerEcran` est un marqueur du BANC ; ce qui n'est pas mesuré est donc **absent** de `werte`.
2. **Les deux côtés n'ont pas la même forme pour l'issue.** Au banc elle est imbriquée (`banc.ergebnis.erhalten`, l. 224), à l'écran c'est une chaîne nue (`ecran.ergebnis`, l. 189). Ma ligne écrit la chaîne nue, et le banc tient les deux formes.

Les quatre autres épreuves tiennent : la valeur relue arrive sous son `was` et le comparateur rend PASS ; une valeur lue AUTREMENT rend B avec les deux chiffres ; une lecture ÉCHOUÉE n'écrit aucune valeur (on ne compare pas ce qu'on n'a pas lu) et rend I avec la cause nommée ; une fuite où la base accepte ce que le banc refuse rend C.

## Éprouvé sur un jour entier, et ce que ça donne

`probeTag` accepte désormais un `zeilenSenke` : un jour entier de répétition rend ses lignes sans qu'aucune entre dans un BEWEIS. Sur le **2026-12-03**, 444 gestes :

```
répétition : ANKER_OK 219, ANKER_FEHLT 39, BLOCKED 177, SKIP 9
lignes portant au moins une VALEUR relue : 12
lignes portant au moins une valeur NON mesurée : 164
herkunft : kopf cb9901ea5…, schmutzig true, ausfuehrer 2c031d5c49cd5907, paket null
comparateur, colonne banc vide       : OFFEN 444
comparateur, colonne banc d'accord   : I 432, B 12
```

**La chaîne fonctionne de bout en bout : douze valeurs relues sont arrivées jusqu'au comparateur, qui les a chiffrées.** C'est la première fois que la colonne écran reçoit une valeur.

**Et le premier PASS ne peut pas naître ici, par construction, ce qui est voulu.** Les douze classes B disent « banc "feierabend", écran "" » : la scène de la doublure est construite depuis le geste, et ces lecteurs ne déclarent aucune valeur attendue, donc l'écran factice ne montre rien. Faire servir la valeur attendue par la scène rendrait un PASS fabriqué, et c'est exactement ce que K2 a refusé d'inventer. Un vert de la doublure ne dit rien de l'app : il naîtra sur le PC, où l'écran réel porte la valeur.

## Ce qu'il faut de quelqu'un d'autre, chiffré

**5 049 valeurs attendues sur 5 129 n'ont pas de lecteur qui les nomme.** Le mécanisme existe et 227 lecteurs l'emploient ; les autres doivent recevoir `was` sur le lecteur qui mesure chaque valeur. Sans cela, ces valeurs sortiront en `werteOffen: sans-lecteur`, le comparateur ne les chiffrera pas, et le geste restera OFFEN quoi qu'on joue. Ce sont des fichiers du Drehbuch, donc pas les miens : c'est une ligne par valeur, et le compte est ci-dessus.

## Sur l'ordre, et je donne mon motif puisqu'il m'est demandé

**Je ne vois aucune raison technique de faire l'inverse : ce lot passe bien devant, et il est fait.** Il ne touche que mes fichiers, il ne bloque personne derrière lui, et il débloque la colonne dont dépendent les 2 589 OFFEN. Le correctif d'interpolation et les trois attributs d'ancre étaient déjà poussés avant ce message et n'attendent qu'un train commun avec K12 : rien n'a été retardé.

**Et je n'ai rien touché de ce qui est interdit** : aucune ancre-panneau, aucun des dix-huit verbes, aucune commande à `braucht` nul. La preuve ne coûte pas une écriture dans le monde : elle lit ce que les lecteurs lisent déjà et l'écrit sous la bonne clef.
