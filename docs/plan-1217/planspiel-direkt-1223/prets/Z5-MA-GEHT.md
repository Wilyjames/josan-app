# Z5 : un Mitarbeiter qui part (sans la paie)

`c4/ma-geht-1223` @ fd09ca11cf9 · base `reprise/c2-h97-tete-1223` @ 85c0725c714 · aucune migration · aucun droit changé.
Joué dans l'app montée, base inventée : la Verwaltung retire une personne qui a 12 Schichten à venir, un lit, des trajets et un compte ouvert sur son téléphone.

## Le défaut, en production aujourd'hui
La Verwaltung a le droit de retirer une personne, pas celui d'écrire le plan. Le plan refusait l'écriture :
- les 12 Schichten restaient à son nom, « bestätigt », dès le lendemain matin ;
- le Verlauf disait douze fois « entfernt », ce qui était faux ;
- l'Einsatzleitung n'apprenait rien. Seule trace : une pastille grise, sans nom, « 5 × Mitarbeiter nicht mehr vorhanden ».

## Réparé, sans clé
1. Plus de fausse ligne au Verlauf ; la boîte et le message disent à la Verwaltung que les Schichten restent au plan et qui doit le savoir.
2. Les trajets **déjà faits** ne sont plus réécrits (« Fahrer fehlt », passager effacé). Aujourd'hui et la suite : comme avant.
3. Le journal du départ notait « [object Object] » à la place de l'auteur : il note son nom.

## Clé `stammdaten:austritt_schichten_1223` (éteinte, Empfehlung an)
- Cloche à l'Einsatzleitung : « 12 Schichten neu besetzen », le nom, les premiers jours ; critique à trois jours ou moins ; elle ouvre la Baustelle.
- Wochenplan, bande : « … steht noch in 12 Schichten », bouton « Aus dem Plan nehmen ». Le nom part, le poste reste ouvert, une ligne de Verlauf par Schicht, la cloche se retire.
Vu au bureau (1440) et au téléphone (390) : 12 Schichten libérées en un clic, les trois jours déjà travaillés gardés.

## Ce qui marchait déjà
Compte fermé (« Dieses Konto wurde deaktiviert » au chargement suivant), lit libéré à la date, trajets à venir, Dokumente et Nachweise archivés, cloche à la Lohnbuchhaltung.

## Au Chef
**On ne peut pas saisir un départ à l'avance.** « Entfernen » vaut toujours le jour même : quelqu'un qui part le 31.01. reste planifiable jusqu'au clic, puis tout tombe d'un coup. Proposition : un champ « Austritt » à côté de « Eintritt » ; le plan refuse les Schichten après cette date. Pas fait : cette date entre aussi dans la paie.

## À d'autres
- **A3** : la boîte dit que les « Nachweise » restent ; ils sont archivés depuis septembre. Phrase gardée par un banc, pas touchée.
- **A1** : « Mitarbeiter nicht mehr vorhanden » compte aussi les jours déjà travaillés de la semaine, sans nom.

## Essais
- Banc `austritt-plan-1223` : 6/6 en UTC et à Berlin. Stammdaten, Fahrgemeinschaft, Verwaltung : verts en UTC et à Berlin.
- Voisins (1 521 fichiers) : aucun rouge de plus que la base. Quatre bancs jouaient des trajets d'août comme « à venir » : leur horloge est posée au jour du départ.
Pas essayé : vraie base, retrait dans un mois clos, une personne avec véhicule ou Material sorti.
