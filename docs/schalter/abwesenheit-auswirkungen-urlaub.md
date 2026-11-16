# Interrupteur `abwesenheit:auswirkungen_urlaub` (T44, reprise du lot 42 P103)

Accorder un congé déplace les mêmes choses qu'une Krankmeldung — des Schichten, un covoiturage, un véhicule, du matériel, un logement. Depuis AUD-D06-G2-009 (04.11), la boîte de la maladie les NOMME ; celle du congé ne disait que le compte de congés, donc qui accordait ne voyait pas qu'il vidait un chantier. Cette clé allume le panneau « Auswirkungen » sur le congé.

- Où : `app_config.read_from["abwesenheit:auswirkungen_urlaub"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucun droit, aucune écriture.
- Porte unique : `genehmigungDetailsMitImpakt` (`src/modules/abwesenheit/urlaubGenehmigung.js`). L'écran (`src/legacy/App.jsx`, le bouton « Genehmigen ») lui passe TOUJOURS les conséquences ; c'est la fonction qui décide d'en faire quelque chose. Un seul endroit à allumer.

## AUS (défaut, livré ainsi)
`genehmigungDetailsMitImpakt` rend exactement `genehmigungDetails(a, v)` — le texte d'avant, mot pour mot. Le calcul des conséquences a lieu côté écran mais ne se voit pas ; il ne touche rien et n'écrit rien.

Si le lecteur de la carte jette, on reste AUS : la boîte ne tombe jamais à cause de l'interrupteur.

## AN
Les conséquences passent EN TÊTE, le compte reste dessous, avec le même mot et le même séparateur que la maladie :
`⚠ Auswirkungen: 2 Schicht(en) · 1 Fahrgemeinschaft` puis une ligne vide puis le texte d'avant. Sans conséquence, le texte est celui d'avant : la boîte ne grossit que lorsqu'il y a quelque chose à dire.

## Allumage
`read_from["abwesenheit:auswirkungen_urlaub"] = "an"` — staging d'abord. Rien d'autre, aucun ordre à respecter.

## Retour arrière
Immédiat : retirer la clé de `read_from`.

## Banc
`src/modules/abwesenheit/__tests__/p103-auswirkungen-urlaub.test.js` — il tient les deux positions ; et `audit1011-genehmigen-fragt-mit-rest.test.js` tient la ligne de l'écran (la question reste avant la décision, le Rest reste dans le texte).
