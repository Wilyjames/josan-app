# fix:szenarien_ausfall_fahrt_1222 — « Jemand fällt aus » : le véhicule et le reste de l'équipe (recette 60 : D12, R09)

**Clé** : `read_from["fix:szenarien_ausfall_fahrt_1222"] = "an"` — **livrée AUS** (absente). Lue par le client : `src/modules/v2/ansicht/szenarienEcht/schalter.js` (`ausfallFahrtAn`).

**Base** : h93 9be12620e6b, empilée sur `c2/ville-machbarkeit-1222`.

**Retour / Rückweg** : « aus » ou absente → aucune ligne sur le véhicule, comme hier. Aucune donnée à reprendre.

**Pourquoi** : quand la personne qui tombe conduit, la réponse ne disait rien du véhicule.

## Ce que fait la clé AN
- Pour chaque Schicht touchée : le véhicule affecté à la personne ce jour-là, « es braucht einen neuen Fahrer », et qui reste dans la Schicht.
- Permis : « Führerschein gültig: … » si la carte est lue (`fix:v2_fahrer_echt_1219`), sinon « nicht gelesen ». Jamais de numéro, de classe ni de date.
- Le plan ne dit pas qui monte dans la voiture : l'écran ne l'affirme pas.
- Noms selon la règle des noms. Fuhrpark absent : « Fahrzeug: nicht gelesen ».

Demande `fix:szenarien_ausfall_fenster_1222` AN pour que « Jemand fällt aus » calcule avec la semaine d'avant.

Rien n'est écrit, rien n'est envoyé.

**Bancs** : `src/modules/planspiel1215/host/__tests__/recette60-werte-1222.test.js` (UTC et Europe/Berlin).

**Empfehlung: an**
