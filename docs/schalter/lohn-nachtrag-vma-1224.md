# lohn:nachtrag_vma_1224 — un Nachtrag après la clôture verse aussi le VMA

**Clé** : `read_from["lohn:nachtrag_vma_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration.

**Profil** : Lohnbuchhaltung, Geschäftsführung. Aucun droit changé.

**Le défaut** (Z4, recette du changement d'année) : le mois suivant compense le Brutto d'un Nachtrag, pas le VMA, parce que le VMA n'est pas dans le Brutto. Exemple inventé : décembre est fermé, puis la nuit du 31.12. passe de 7,5 à 8 heures. La journée gagne 8 € de VMA. Personne ne les versait, et janvier retenait même 7,50 € (la demi-heure va au compte d'heures).

**Ce que fait la clé** : l'écart entre le VMA d'aujourd'hui et celui de la clôture va dans la ligne VMA du mois suivant (Lohnart 1005, exonérée, jamais dans le Brutto), en plus ou en moins. L’écran le dit sous l’Auszahlung : « davon VMA 168,00 € (20 Tage) », puis « Vormonat +8,00 € ».

**Ce qui ne change pas** : si rien n'a changé après la clôture, rien ne bouge. Un mois fermé avant la clé porte son VMA dans son Auszahlung ; il est relu de là. Si l'Auszahlung est arrondie (Konditionen), ou si la photo n'a pas d'Auszahlung, rien n'est deviné. Un mois « alte Regel » ne change pas.

**Rückweg** : « aus » ou absente → seul le Brutto est compensé, comme avant.

**Empfehlung : an**, avec `lohn:nachtrag_ausgleich_1224`.

**Banc** : `src/modules/lohn/__tests__/nachtrag-vma-1224.test.js` (montants à la main).
