# Z5 : un Mitarbeiter qui part (sans la paie)

**Pour la production, le plan seul :** `c4/fix-abgang-plan-1223` @ **7bf530fc44f**, un commit sur h97a (029389d24a4, en ligne depuis 16:28).
**Pour l'app réunie :** `c4/ma-geht-suite-1223` @ **983aae57d0f**, un commit sur `c4/app-gesamt-1223` @ 935d8598485. Z2 y a déjà fd09ca11cf9 ; il manque ce commit : la liste des Schichten et « Ersatz suchen ».
Lot complet sur h97 : `c4/ma-geht-1223` @ c018a0539c3. Aucune migration, aucun droit changé.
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

4. « Ersatz suchen » refusait toujours une personne partie (« Vorbedingung nicht erfüllt ») : la chaîne exigeait une absence déclarée. Un départ avant ce jour suffit maintenant.

La branche de production porte 1 et 4, et la clé. 2 et 3 sont d'autres sujets : ils viennent avec l'app réunie.

## Clé `stammdaten:austritt_schichten_1223` (éteinte, Empfehlung an)
- Cloche à l'Einsatzleitung : « 12 Schichten neu besetzen », le nom, les premiers jours ; critique à trois jours ou moins ; elle ouvre la Baustelle.
- Wochenplan, bande : « … steht noch in 12 Schichten ». Elle s'ouvre sur la liste : jour, heure, Baustelle, Funktion, et **« Ersatz suchen » pour chaque Schicht**. Remplacée, la Schicht quitte la liste.
- « Alle aus dem Plan nehmen » : seulement si l'Einsatzleitung le demande. **Rien ne part tout seul.**
Vu au bureau (1440) : une Schicht remplacée par la chaîne, 12 → 11, puis les autres libérées ; les jours déjà travaillés gardés. Au téléphone (390) : vu avant l'ajout de la liste, pas après.

## Ce qui marchait déjà
Compte fermé (« Dieses Konto wurde deaktiviert » au chargement suivant), lit libéré à la date, trajets à venir, Dokumente et Nachweise archivés, cloche à la Lohnbuchhaltung.

## Au Chef
**On ne peut pas saisir un départ à l'avance.** « Entfernen » vaut toujours le jour même : quelqu'un qui part le 31.01. reste planifiable jusqu'au clic, puis tout tombe d'un coup. Proposition : un champ « Austritt » à côté de « Eintritt » ; le plan refuse les Schichten après cette date. Pas fait : cette date entre aussi dans la paie.

## À d'autres
- **A3** : la boîte dit que les « Nachweise » restent ; ils sont archivés depuis septembre. Phrase gardée par un banc, pas touchée.
- **A1** : « Mitarbeiter nicht mehr vorhanden » compte aussi les jours déjà travaillés de la semaine, sans nom.

## Essais
- Branche de production (h97a) : 81 fichiers voisins, 9 299 verts, 15 rouges : 12 sont ceux de h97a, 3 étaient des délais dépassés, verts rejoués seuls. Banc du lot 6/6 en UTC et à Berlin.
- App réunie : Stammdaten, chaînes, gardes : 3 rouges, les mêmes sans ce commit. La suite entière n'est pas jouée.
- Lot complet sur h97 : banc 7/7 en UTC et à Berlin. Stammdaten, Fahrgemeinschaft, Verwaltung : verts en UTC et à Berlin.
- Voisins (1 521 fichiers) : aucun rouge de plus que la base. Quatre bancs jouaient des trajets d'août comme « à venir » : leur horloge est posée au jour du départ.
Pas essayé : vraie base, retrait dans un mois clos, une personne avec véhicule ou Material sorti.
