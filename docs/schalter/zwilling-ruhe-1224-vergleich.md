# zwilling:ruhe_1224 — part de l'onglet « Vergleich » : Strategie et Zielsuche (JUMEAU-3, 24.12.2026)

**Clé commune** : `read_from["zwilling:ruhe_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Module : `src/modules/v2/ansicht/inverse/VergleichRuhe1224.jsx` ; raccord : une ligne existante de `zwillingRegler/etape7/ReglerSeite.jsx`.

**Retour / Rückweg** : « aus » ou absente → l'onglet d'hier, à l'octet (toutes les cartes l'une sous l'autre).

## Ordre du Chef, 24.12., 14:32

« Là maintenant, il montre trop d'informations en einmal. Et c'est difficile de pouvoir s'orienter. » Direction commune (`prets/ZWILLING-RUHE-1224.md`) : « Strategie / Zielsuche : l'objectif, l'écart, le meilleur pas ; les modèles derrière « Alle » ».
Mesuré avant (Geschäftsführung, 1440, données inventées) : l'onglet fait 3803 px de haut, 49 boutons, 744 mots.

## Ce qui change, clé allumée

- Une seule carte en haut : « Ziel » (chaque Schicht des 7 jours est tenue, avec le nombre), « Abstand » (combien de Schichten ont des postes ouverts, combien de postes), « Bester Schritt » (la variante que la phrase du moteur nomme, ses heures, son état). Pour la Geschäftsführung, une ligne « Strategie · 30 Tage » : la première option si elle gagne des heures, sinon « Keine der Optionen bringt … mehr Dienst ». La nuit la plus tendue, en petit.
- Ce sont les mêmes calculs que les cartes (`zielEcht`, `strategieReal`) : aucun nombre nouveau.
- Toutes les cartes d'hier sont dessous, entières, derrière « Alle Modelle und Rechnungen » : un clic. Elles ne sont montées qu'à l'ouverture.
- Mesuré après : l'onglet fait 492 px de haut, 12 boutons. Ouvert : tout est là (variantes, Langzeitmiete, Szenarien A und B).

## Quand la carte calme n'apparaît pas

Plan non chargé, clé de la Zielsuche (`concept:v2_inverse_reel_1219`) éteinte, ou profil sans le droit « plan » : l'onglet d'hier, tel quel. On ne ferme pas ce qu'on ne sait pas résumer.

## Essais

`src/modules/v2/ansicht/inverse/__tests__/vergleich-ruhe-1224.test.jsx` (6).
