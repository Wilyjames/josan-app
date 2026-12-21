# PLANSPIEL VISUEL 390 — les chiffres clés (résumé des relevés)

Les relevés complets (`befunde.json`, 4,4 Mo) et les captures (`captures/*.jpg`, ~25 Mo) ne sont PAS dans le dépôt
(ordre COORD 19.12 07:07 et 07:14) : ils restent chez PLANSPIEL-3. `node scripts/planspiel-1219/visuel-390.mjs` les refait.

Méthode : `scripts/planspiel-1219/visuel-390.mjs`, scène du banc navigateur de l'hôte avec la carte read_from de PROD.
5 profils (chefin, master, teamleiter, einsatzleiter, verwaltung) × 360 / 390 / 414 / 1280 × clair / sombre = 40 états,
320 vues (4 onglets + 4 fiches). 0 erreur de page, 0 hôte étranger dans les deux relevés.

| relevé | base | débordement | chevauchement | texte < 12 px | contraste < 4,5 | texte interne |
|---|---|---|---|---|---|---|
| AVANT (`PLANSPIEL-VISUEL-390.md`) | prod cff1236f3d | 2 116 | 78 | 826 | 19 000 | 288 |
| APRÈS (`PLANSPIEL-VISUEL-390-NACH.md`, `--fix`) | 14a187a933 | 256 | 158 | 0 | 0 | 40 |

- Cibles tactiles < 2,75rem (≤ 414) : 0 après.
- Clé `fix:planspiel_texte_1219` AUS : texte des 96 vues comparées identique à la prod.
- A62 (clics de la ville, `klick-1219.mjs`) : maisons au clic volé 44 / 837 (390) et 50 / 1 777 (1280) en prod → 0 ; points peints qui touchent un voisin → 0.
- Le chevauchement monte de 78 à 158 parce que l'APRÈS mesure plus de choses (zones de toucher ::after, étiquettes du canvas). Ce qui reste : les étiquettes de la ville en vue zoomée (bord de la ville, « Lohn · außen » sur g6), ce sont des familles connues, pas des défauts nouveaux.
