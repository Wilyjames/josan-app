# perf:nav_sofort_1223 — un clic dans la navigation répond tout de suite

**Clé** : `read_from["perf:nav_sofort_1223"] = "an"` — **livrée AUS** (absente). Aucune migration, rien d'écrit.

**Pourquoi** (le Chef, 23.12.2026) : « quand on clique sur la nav c'est ultra lent, ça ne répond pas ». Mesuré, processeur ×4 : l'entrée touchée n'était marquée
qu'après le calcul et le dessin de tout l'écran suivant, de 0,1 à 4 s sans un signe.

**Ce que fait la clé**
1. `src/lib/navSofort1223.js` : l'entrée touchée (menu de gauche, barre du bas et ☰, modules d'un Ressort, app du Mitarbeiter) prend tout de suite l'état « ouvert » de la maison,
   une fine ligne court en haut si l'écran tarde plus de 0,12 s, le navigateur peint, puis le même clic part vers l'app. Deux touches rapides : la dernière gagne.
   Les droits sont jugés par l'app comme hier : un refus rend l'ancienne entrée ouverte.
2. `GfAbteilungLeiste.jsx` : la leiste STEUERUNG de la Geschäftsführung, tout en bas, se calcule quand on y arrive (ou à l'impression), plus pendant le clic. D'ici là : son titre et « Wird geladen … », jamais un nombre. Seulement avec `gf:abteilung_steuerung_unten_1122`.

**Rückweg** : « aus » ou absente → le clic va droit à l'app, la leiste se calcule avec l'écran, comme hier.

**Empfehlung: an** — après un essai sur un vrai téléphone.

**Banc** : `src/lib/__tests__/nav-sofort-1223.test.js` ; mesure : `scripts/app-start-1223/nav-klick.mjs`.
