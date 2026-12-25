# ULTRA PREMIUM · la part de MAQUETTE (25.12.2026)

Ordre : `compte4/reprise-1224/ULTRA-PREMIUM-1225.md`. Images du monde inventé du banc, à gauche AVANT, à droite APRÈS.

| Quoi | Où |
|---|---|
| La police et les variables | app, `public/fonts/josan-1.css` + `josan-1.woff2` (branche `c4/maquette-smart-wily-1224`) |
| Smart, onglet de l'app : **dans le code** | `src/modules/wilyPlattform1224/stil/smart-fein.css`, `teile/Vorschlag.jsx`, `SmartReiter.jsx` |
| Fenêtre de cause de la ville : feuille à poser | `stil-zz9-zzz-fenster-fein.css` (JUMEAU-1) |
| Panneau Smart + Wily de la ville : feuille à poser | `stil-zz9-zzz-smart-maquette.css` (LOTS-VILLE) |

## Images
`0` les quatre écritures côte à côte (en haut Inter, Geist ; en bas Instrument Sans, Hanken Grotesk : la choisie) · `1` `2` Smart à 1440 et 390 · `3` `4` « Wartet auf ein Ja » · `5` `6` le panneau de la ville · `7` Smart en sombre.

## Poser les deux feuilles de la ville
1. `<html lang="de" data-jo="stadt">` : sans cela les couleurs de la ville manquent.
2. `josan-1.css` avant les autres styles ; `josan-1.woff2` à la place de `inter-latin.woff2`, sous le même nom « Inter », avec `size-adjust:102%`.
3. Les deux feuilles après toutes les autres. Elles ne changent aucun nom de classe et aucun geste.

## Ce que le style ne peut pas faire (JUMEAU-1, `c7-zahlen.js`, `zeileU`)
Dans la fenêtre, « Dran: Material » est déjà dit une fois en haut, puis répété à chaque ligne. L'image APRÈS le montre **retiré des lignes par la scène du banc**, pas par le code : un morceau identique dans toutes les lignes disparaît des lignes.

## Vu et pas vu
Vu : 1440 et 390, rien ne sort du cadre. Le panneau de la ville a reçu une liste inventée par la scène ; ses boutons « lösen » viennent de l'app.
Pas vu : 360, 1920, un vrai téléphone, la page de la ville bâtie avec ces feuilles, la fenêtre avec plusieurs causes, une fenêtre après la réponse (« Rückgängig »).
