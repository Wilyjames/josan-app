# zwilling:leitstand_reste_1214

**Clé** : `read_from["zwilling:leitstand_reste_1214"]` = "an" (AUS par défaut), client seulement, **en plus** de `zwilling:concept_reste_1213`.
Rückweg : clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; rendu comparé à l'octet avant / après).

**Pourquoi** (audit Konzept A, 14.12, n° 15, 23, 46) : la tendance de l'écart, le temps mort par boucle et « Wer holt die Stunden
zurück » ne vivaient que dans la chaîne d'heures (StundenKette → KettePremium → PremiumReste). Avec `zwilling:leitstand_voll_1213`
allumée, la Lage montre le Leitstand à la place de cette chaîne (Lage.jsx:432) : les trois éléments n'étaient plus visibles.

**Ce que fait la clé** : elle réutilise les composants d'hier, sans composant neuf.
- `PremiumSeite` (conceptReste/PremiumReste.jsx) en bas du Leitstand premium : « Tendenz der Lücke » et « Totzeit je Regelkreis ».
- `PremiumDrill` dans le détail d'un maillon ouvert qui perd des heures : « Wer holt die Stunden zurück ».

Fichiers : `src/modules/zwillingRegler/leitstandPremium/resteSchalter.js` (la clé) ; `LeitstandPremium.jsx` (deux lignes
complétées et un import ajouté en fin de fichier : aucun numéro de ligne existant ne bouge).
Banc : `src/modules/zwillingRegler/__tests__/leitstand-reste-1214.test.jsx` (UTC et Europe/Berlin). Aucune donnée de paie.
