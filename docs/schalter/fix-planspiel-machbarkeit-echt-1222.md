# fix:planspiel_machbarkeit_echt_1222 — Planspiel › Baustelle › Machbarkeit : jugée sur tout le dossier, postes manquants comptés

**Clé** : `read_from["fix:planspiel_machbarkeit_echt_1222"] = "an"` — **livrée AUS** (absente). Lue par le client :
`src/modules/planspiel1215/host/machbarkeit1221.js` (`machbarkeitEchtAn`). Agit avec `planspiel:machbarkeit_1221` AN.

**Base** : h93 9be12620e6b, empilée sur `c2/ville-d3-d9-1222`.

**Retour / Rückweg** : « aus » ou absente → le calcul et les phrases d'hier. Aucune donnée à reprendre.

**Pourquoi** : recette des 60 cas du 22.12, défauts D8 et D13 (R39, R50). La ville ne passait que les Qualifikationen au calcul :
tout poste couvrable restait « Nicht beurteilbar », alors que le Wochenplan disait « gedeckt ». Trois postes pour une personne
s'affichaient « 1 nicht gedeckt ».

## Ce que fait la clé AN
- Le calcul reçoit aussi Mitarbeiter-Dokumente, Dokumenttypen et Schulungen déjà lus par l'app : même verdict que
  Wochenplan › « Diese Woche prüfen ». Une part non lue reste non lue.
- La ville dit combien de postes manquent : « 2 Posten nicht gedeckt ».
- Une ligne que le calcul ne peut pas juger est comptée « nicht beurteilbar » ; la ville n'écrit plus « alle deckbar » à sa place.
- Une source arrivée plus tard refait le calcul.

Rien n'est écrit. Aucun nom, aucun montant.

**Empfehlung: an**
