# fix:rundgang_prueflauf_1222 — Rundgang › « 60 Fälle » : le contrôle du 22.12, avec ses échecs (recette 60 : D17)

**Clé** : `read_from["fix:rundgang_prueflauf_1222"] = "an"` — **livrée AUS** (absente). Lue par le client : `src/modules/planspiel1215/host/pupitre/rundgang/recette1222.js` (`rundgangLaufAn`).

**Base** : h93 9be12620e6b, empilée sur `c2/ville-machbarkeit-1222`.

**Retour / Rückweg** : « aus » ou absente → le Prüflauf du 18.12, comme hier. Aucune donnée à reprendre.

**Pourquoi** : le lauf du 18.12 ne juge que les moteurs V2 : R04, R07, R11, R40, R41 et R49 y étaient verts alors que l'app se trompait.

## Ce que fait la clé AN
- Chaque cas R01–R60 montre le lauf du 22.12 : l'app (grün, rot, nur die Regel, nicht geprüft), la ville (spielbar, falsches Ergebnis, nicht spielbar) et la raison.
- En tête : les nombres du lauf. « Nachweise je Lieferung » compte avec le même lauf.
- Le lauf est daté : un défaut corrigé depuis reste rouge jusqu'au prochain lauf, et l'écran le dit.

Agit avec `planspiel:rundgang_recette_1221` AN. Source : `docs/v2-1216/RECETTE-60-1222.md` (branche `c2/recette-60-1222`).

Rien n'est écrit, rien n'est envoyé.

**Bancs** : `src/modules/planspiel1215/host/__tests__/recette60-ende-1222.test.jsx` (UTC et Europe/Berlin).

**Empfehlung: an**
