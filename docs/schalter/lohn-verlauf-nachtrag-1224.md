# lohn:verlauf_nachtrag_1224 — le Verlauf compte une Nachtrag une seule fois

**Clé** : `read_from["lohn:verlauf_nachtrag_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration.

**Profil** : Lohnbuchhaltung, Geschäftsführung (Lohn › Mitarbeiter-Verlauf, son CSV, son PDF « Übersicht »). Aucun droit changé.

**Le défaut** (Z4, recette du changement d'année) : décembre est fermé et payé 120 €, puis une Nachtrag ajoute 37,50 €. Le Verlauf montrait décembre avec le nouveau montant (157,50 €) **et** janvier avec le même écart (« Ausgleich Vormonat » 37,50 €). La somme disait 315,00 € ; payé : 277,50 €. Le CSV et le PDF pour le Steuerberater portaient la même somme.

**Ce que fait la clé** : le mois dont l'écart passe au mois suivant montre ce qui a été payé à la clôture. La Nachtrag reste dans le mois où elle est payée. Une phrase sous la table, et dans le PDF, le dit. La vue « Jahr » suit : 2026 dit ce qui est payé pour 2026.

**Ce qui ne change pas** : sans Nachtrag, rien. Les vues Tag et Woche ne portent pas l'Ausgleich. Le Lohn-Monat, la DATEV et la clôture ne lisent pas cette clé.

**Rückweg** : « aus » ou absente → comme avant.

**Empfehlung : an**, avec `lohn:nachtrag_ausgleich_1224` et `lohn:nachtrag_vma_1224`.

**Banc** : `src/modules/lohn/__tests__/verlauf-nachtrag-1224.test.js` (montants à la main).
