# C4 · Rentabilität : une source pas lue n'est plus un 0 (24.12.)
Branche `c4/h98-rentab-gelesen-1224` @ 2d0b4152b45, base `c4/h98-essai-1224` @ 9ed1a0987f6. Aucune clé, aucune migration, aucun droit, aucun montant changé.

- **Cause** : le serveur ne donne pas `state:fuelwk` (l'estimation de carburant par semaine) au Projektmanager. Le refus arrive sans erreur, la page comptait le vide comme 0.
- **Colonne** : « nicht gelesen », ou le montant connu avec « nicht alles gelesen » quand des pleins réels existent.
- **« ohne Kraftstoff »** : sous Kosten, Gewinn, Marge, Prognose ; aussi au titre des alarmes, au Pilotage, au Zwilling, par Kunde, dans la recherche, PDF, Excel et CSV.
- **Status** : sans la source, jamais vert ni orange (« Unvollständig »). Rot reste Rot : il manque un coût, la marge ne peut qu'être pire.
- **Cloches** : ce calcul incomplet n'envoie plus d'alarme aux autres profils.
- **Alarmes** : 15 chez le Projektmanager comme chez la Geschäftsführung (avant : 13 contre 15, mesure d'ABNAHME-3).
- **Autres coûts**, mesurés dans une base d'essai avec les droits de la production : Material, Unterkunft, Fuhrpark, Verwaltung et la somme du Lohn arrivent au Projektmanager ET au Statistiker. Seul `state:fuelwk` est refusé, et au Projektmanager seulement.
- **Lecture tombée** (tous profils) : même règle pour Kraftstoff, Material, Unterkunft, Sonstige. Essayé chez le Statistiker avec l'Unterkunft coupée.

Images : `inventaire/rentab-1224/` (données inventées).
Tests : statistik 1810 verts avec les gardes ; 193 fichiers qui citent ces pages : 2 rouges, réparés et rejoués verts. La série de tout src/__tests__ a été coupée à 40 min : ses rouges sont ceux de la base, sauf 4 qui étaient à moi, réparés.
Pas fait : vrai téléphone ; Zahlen-Cockpit de la Geschäftsführung en cas de lecture tombée (autre page, pas touchée).
