# fix:krise_finanzende_gutschrift_1222 — Krise › fin financière : la Gutschrift rattachée à sa Rechnung (recette 60 : R25)

**Clé** : `read_from["fix:krise_finanzende_gutschrift_1222"] = "an"` — **livrée AUS** (absente). Lue par le client : `src/modules/planspiel1215/host/kriseFinanzende1222.js` (`finanzendeGutschriftAn`).

**Base** : h93 9be12620e6b, empilée sur `c2/ville-machbarkeit-1222`.

**Retour / Rückweg** : « aus » ou absente → les quatre pas d'hier. Aucune donnée à reprendre.

**Pourquoi** : R25 « facture puis avoir » n'était pas jouable dans la ville.

## Ce que fait la clé AN
- La Rechnung montre son Leistungszeitraum.
- Un pas de plus : « Gutschrift ihrer Rechnung zuordnen », seulement lu. Le lien et le « une seule fois » viennent de la règle de l'app (`lib/geld.js` `gutschriftenMindern`).
- Une Rechnung entièrement gutgeschrieben n'attend plus d'argent.
- Lien inconnu : rien n'est attribué. Aucun montant à l'écran.

Agit avec `planspiel:krise_finanzende_1222` AN.

Rien n'est écrit, rien n'est envoyé.

**Bancs** : `src/modules/planspiel1215/host/__tests__/recette60-ende-1222.test.jsx` (UTC et Europe/Berlin).

**Empfehlung: an**
