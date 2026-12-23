# A4-RESSOURCEN · Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material, Unterkunft

**EN COURS · lot 1** · `c4/app-a4-ressourcen-1223` @ 33218e07f61 · base 630a1ddafe2 (h96e) · aucune clé, aucune migration. **À réunir avec `c4/app-projekte-1223`** : la Kaution (« 1.250 » lu 1,25) est corrigée là-bas, pas ici.

17 défauts trouvés et corrigés. Tableau, preuves et images : `inventaire/A4-RESSOURCEN.md`.

**Ce que les gens voient de nouveau**
- Kraftstoff, « Belege & Geld » : la section « Tatsächlicher Verbrauch — von Tank zu Tank » apparaît pour la première fois, dès qu'un véhicule a deux pleins avec le km-Stand. Elle existait dans le code mais restait toujours vide. Elle montre un véhicule qui consomme trop, avec sa fiche. C'est la réparation d'un écran voulu, donc sans clé ; si le Chef préfère une clé, le dire.
- Material : une Rückgabe se laisse freigeben quand la sortie ne porte que le nom. Avant, l'app répondait « bereits zurückgebucht ».
- Les panneaux du Zwilling de ces cinq modules restent vides tant que leurs données ne sont pas lues.

**Tests**
- Kraftstoff, Fuhrpark, Fahrgemeinschaft : 3 413 verts sur 362 fichiers, au commit e20bc3eb44f. Les deux commits suivants ne touchent que Material et sa carte.
- **En cours :** Material et Unterkunft, puis zwillingRegler et v2, entiers. Le résultat suit.
- Pas joué : la suite entière du dépôt, la vraie base, les autres profils.
- Deux textes attendus par des tests ont changé, un mot chacun : « 0 Anfragen warten » (`mehrere-belege-aus.fixture.json`) et la même phrase dans `lexoffice-tab-1212`.

**À trancher :** « zuweisen » dans l'Unterkunft un mercredi inscrit la personne depuis lundi, donc des nuits passées. Commencer à aujourd'hui ?
