# Comparer deux périodes de coûts — ce que le lecteur en service permet

Lot K, verbe « vergleichen ». Fenêtre 3, branche `redesign-311`, 02.10.2026.
Le lecteur en service est `src/modules/statistik/logic.js`, porte
`rentabilitaetJeBaustelle` (ligne 1090).

## La réponse courte

La forme **convient**, et il n'y a pas à écrire un second lecteur : la porte
prend `periode` et `ankerIso`, donc deux appels donnent deux périodes. Mais une
soustraction brute de leurs totaux **mentirait**, pour trois raisons qui sont
toutes dans le fichier, et la porte rend elle-même ce qu'il faut pour ne pas
mentir.

## Les trois raisons, lues chez le producteur

### ① Un coût au taux est recalculé sur le volume de SA période

`positionBetragCt` (ligne 702) : quand une position porte
`satzModus: "satz"`, son montant vaut le taux multiplié par la base de la
période. Le fichier l'écrit lui-même à la ligne 701 :

> `satzBasis = { einsatztag: ΣEinsatz-Tage, einsatz: ΣEinsätze }` de la période.

Conséquence : **la même ligne de coût donne des euros différents dans deux
périodes**, sans que rien du chantier ait changé. Un écart brut se lirait
« les coûts ont augmenté » là où seul le volume a bougé.

### ② La part forfaitaire d'un chantier dépend des AUTRES chantiers

Les pools forfaitaires sont répartis sur les lignes de la période
(`verteileKostenPositionen`, et le résultat compte même
`pauschal.anzahlBaustellen` comme « celles qui reçoivent vraiment une part »).
Un chantier peut donc voir son coût bouger **parce qu'un voisin est apparu ou a
disparu** de la période.

### ③ Une période avec des positions non décidées est INCOMPLÈTE

Le résultat porte `pauschal.nichtZugeordnet` (`offenCt`), l'argent qui attend
une décision. Comparer deux périodes dont ce chiffre diffère, c'est comparer
deux totaux qui ne sont pas complets au même degré. Et il n'y a aucune excuse
pour ne pas le dire : **la porte le rend**, nommé.

## Ce que la porte rend justement pour s'en sortir

    basis: { einsatztag: basisTage, einsatz: basisEinsatz }

La base de la période sort du moteur (commentaire n°85 du fichier : « pour que
l'inventaire vaille ses positions comme lui, et pas à zéro »). C'est exactement
le **dénominateur** dont `vergleichen.js` a besoin : un taux (€ par Einsatztag,
€ par Einsatz) se compare entre deux périodes là où un euro brut ne se compare
pas.

## Ce que `vergleichen.js` doit donc faire pour la mesure des coûts

1. Lire le résultat de la porte pour chaque période, sans le recalculer.
2. Ne comparer que des **taux**, le dénominateur venant de `basis` de chaque
   période, et nommer lequel a été pris. Le choix du dénominateur n'est pas une
   finesse ici : sans lui la comparaison est fausse par construction.
3. Lire `pauschal.nichtZugeordnet` des deux côtés. S'il n'est pas nul, rendre
   le résultat **avec sa réserve** (`mit_vorbehalt`), jamais comme un chiffre
   certain.
4. Ne jamais additionner un champ `null`. La règle est la même que pour
   « simuler » : « pas calculé » et « zéro » sont deux choses.

## Ce qui n'est pas tranché, et qui ne m'appartient pas

Faut-il comparer au taux **€/Einsatztag** ou **€/Einsatz** par défaut ? Les deux
sortent de la porte, et le choix change le verdict quand la taille des Einsätze
diffère entre les deux périodes. C'est une décision de conception : elle revient
à le propriétaire, et le module la portera comme un paramètre dont la réponse nomme la
valeur retenue, jamais comme une valeur par défaut muette.
