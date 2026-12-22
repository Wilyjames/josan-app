# fix:zielsuche_satz_1222 — « Ziel suchen » et « Krise » : une phrase sans identifiant technique (recette 60 : D16)

**Clé** : `read_from["fix:zielsuche_satz_1222"] = "an"` — **livrée AUS** (absente). Lue par le client : `src/modules/v2/ansicht/inverse/satz1222.js` (`zielSatzAn`).

**Base** : h93 9be12620e6b, empilée sur `c2/ville-machbarkeit-1222`.

**Retour / Rückweg** : « aus » ou absente → la phrase d'hier. Aucune donnée à reprendre.

**Pourquoi** : la phrase montrait « KW51-2026|0|0 … bleiben geschützt » et parlait d'un « neuer Auftrag » qui n'existe pas.

## Ce que fait la clé AN
- La même conclusion, dite avec le nombre de Schichten et leurs Baustellen : « 1 Schicht voll besetzt, bleibt wie geplant (Nord). 1 Schicht mit offenen Posten (Süd): … ».
- Une recherche coupée n'est jamais dite « unmöglich ».
- Le calcul et les trois plans ne changent pas. Agit dans la ville et dans V2 › Vergleich.

Rien n'est écrit, rien n'est envoyé.

**Bancs** : `src/modules/planspiel1215/host/__tests__/recette60-werte-1222.test.js` (UTC et Europe/Berlin).

**Empfehlung: an**
