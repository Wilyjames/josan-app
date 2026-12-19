# `perf:planspiel_blatt_layout_1219` — Planspiel · Fiche ouverte sans mise en page forcée (fenêtre P, repris par A7 compte 3)

**Clé** : `read_from["perf:planspiel_blatt_layout_1219"] = "an"` — livrée AUS (absente). Lue par le lecteur commun des clés perf
(`src/lib/imLeerlauf.js` `perfSchalterAn`, posé par `data/backendFlag.js`) ; seule la valeur `"an"` allume.
Porte : `src/modules/planspiel1215/host/schalter.js` pose `window.PL_BLATT_LAYOUT_1219` (ligne existante complétée) ; la ville
(`docs/planspiel-1215/plan/p6-seite.js` → `planspiel.gen.js`, régénéré par `scripts/planspiel-1215/app-bauen.mjs`) la lit.

**Profil** : alle Büro-Profile, die den Planspiel öffnen (Geschäftsführung, Administrator, Disposition … ; der Mitarbeiter hat
keinen Planspiel). Nur Darstellung und Tempo: kein Inhalt ändert sich.

## Ce que la clé change (AN)
Quand une fiche s'ouvre, la ville ne mesure plus sa place (getBoundingClientRect) ni ne recadre la caméra à chaque ouverture :
`einsatz` et le suivi de caméra (`karteFuer`, `inSicht`) sont regroupés au prochain cadre (requestAnimationFrame). Le diagnostic
de P : 5136 ouvertures × ~25 ms de mise en page forcée dans le banc sicherheit.
Mesure du banc (160 ouvertures d'affilée, 1280 et 390) : AUS 1288 et 1381 mises en page forcées → AN 0 ; mêmes fiches, même ville.

**Rückweg** : clé absente ou ≠ "an" → `LAYOUT_1219()` faux → le code d'avant, **à l'octet** à l'écran : banc
`src/modules/planspiel1215/host/__tests__/blatt-layout-1219-browser.test.js` ① (empreinte canvas + SVG + conteneur + textes
relevée sur le `planspiel.gen.js` de l'essai 06bea5e1ad, UTC = Berlin, `fixtures/blatt-layout-1219-aus.json`).
Aucune migration, aucune écriture, aucun réseau.

**Empfehlung: an** — après la mesure combinée sur l'essai (vorladen + ouverture + blatt-layout, demandée par la COORD).

## Standardwerte
Aucune valeur : un interrupteur seul (AUS par défaut).

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — rien ici ne touche la paie ni les projets.
