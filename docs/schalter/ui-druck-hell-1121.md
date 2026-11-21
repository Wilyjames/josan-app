# ui:druck_hell_1121

- **Clé** : `app_config.read_from["ui:druck_hell_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou toute autre valeur (`""`, `"aus"`, `"ein"`, `true`, `"AN"`) : AUS.
- **Lecteur** : `src/components/sichtbarDruck.js` (`DRUCK_HELL_SCHALTER`), l'écouteur unique de `beforeprint` / `afterprint`.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-druck-hell-1121`, FILE n°299, OUI de M3 xcf4 point 1). Aucune migration.
- **Défaut corrigé** : imprimer depuis le thème SOMBRE rend 58 à 66 vues illisibles. Le papier redevient blanc (styles.js, `@media print` remet les jetons), mais les règles `[data-theme=dark]` à couleur FIXE restent actives : encre claire sur papier blanc (constat css-desktop 1uv2).

## AUS (défaut)
Aujourd'hui, octet pour octet : à l'impression, `data-theme` ne bouge pas.

## AN
À `beforeprint`, si le thème est `dark`, l'écouteur pose `data-theme="light"`. À `afterprint`, il rend `dark`.
Le papier imprimé depuis le sombre est celui du clair. Pendant que la boîte d'impression est ouverte, la page derrière elle est au clair.

## Ce qui ne change pas
Le thème clair, l'écran hors de la boîte d'impression, les styles, les textes, les données, le réglage du thème de l'utilisateur.

## Preuve
`src/__tests__/m8-nuit-1121/druck-hell-aus-dunkel.test.js` : AN, les 67 vues de l'Administrator imprimées depuis le sombre sont aussi lisibles qu'imprimées depuis le clair, et l'écran revient au sombre ; témoins AUS (absente, "", "aus", "ein", true, "AN") : `data-theme` ne bouge pas.

## Retour arrière
Retirer la valeur.
