# fahrgemeinschaft:vorschlag_korb_1224 — ein Vorschlag, den der Zwilling entfernt, kommt zurück (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["fahrgemeinschaft:vorschlag_korb_1224"] = "an"`. Aucune migration.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → le retrait d'hier, sans corbeille, plafond 3 ; ce qui est déjà rangé reste dans la corbeille et n'est pas montré.

## Ce qui change, clé allumée

Un Vorschlag part de trois façons : confirmé, refusé (ces deux décisions ont leur propre retour), ou retiré par le Zwilling. Ce troisième cas passe par la corbeille du module (`state:fahrgemeinschaft_papierkorb`, marqué `art: "vorschlag"`). Sous « Papierkorb — gelöschte Fahrten » : « Papierkorb — entfernte Vorschläge », avec Wiederherstellen (Grund obligatoire). Le Zwilling a « Rückgängig », son plafond passe de 3 à 4 ; le niveau RÉGLÉ ne change pas.
Refus dits en clair : Vorschlag recalculé entre-temps, déjà décidé, mois clos, pas de droit.

## Essais

`src/modules/fahrgemeinschaft/__tests__/vorschlag-korb-1224.test.jsx`.
