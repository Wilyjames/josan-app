# statistik:lohn_auf_cent_1224 — la colonne Lohn de la Rentabilität égale la paie au centime

**Clé** : `read_from["statistik:lohn_auf_cent_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration. Agit seulement avec `lohn:rentabilitaet_wie_paie` (allumée).

**Profil** : Geschäftsführung, Statistiker. Aucun droit changé.

**Le défaut** (Z4, recette des cas mêlés) : une personne travaille sur deux Baustellen. Son supplément de 56,25 € se partage en deux fois 28,125 €, et chaque Baustelle arrondit à 28,13 €. Le mois disait 20.537,26 € ; la paie : 20.537,25 €. L'écart grandit avec le nombre de personnes et de mois.

**Ce que fait la clé** : pour chaque mois et chaque Lohnart, le total est celui que la paie verse, arrondi par personne. Les centimes qui restent vont aux Baustellen dont la part est la plus proche du centime suivant. La somme des jours suit.

**Ce qui ne change pas** : un chantier seul, une personne sur un seul chantier : le même chiffre. Aucune part ne bouge de plus de quelques centimes.

**Rückweg** : « aus » ou absente → comme avant.

**Empfehlung : an**.

**Banc** : `src/modules/statistik/__tests__/lohn-auf-cent-1224.test.js`.
