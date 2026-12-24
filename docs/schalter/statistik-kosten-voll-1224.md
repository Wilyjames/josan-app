# statistik:kosten_voll_1224 : tous les coûts de Fuhrpark, Material et Kraftstoff arrivent, une seule fois

**Clé** : `read_from["statistik:kosten_voll_1224"] = "an"`. Absente ou « aus » : les chiffres d'hier.

**Écrans** : Statistik (Rentabilität, Kosten), Finanzen, Cockpit de la Geschäftsführung, Überwachung (Kosten je Abteilung). Aucun droit changé, aucune paie touchée, aucune donnée écrite.

**Mesuré avant** (un coût connu par champ, posé par la vraie porte) :

| Coût | Avant | Avec la clé |
|---|---|---|
| Material-Verlust constaté après coup, 100 € | 0 € | 100 € |
| Pièce cassée puis réparée, 100 € | 100 € pour toujours | 100 € le jour de la casse, −100 € le jour de la réparation |
| Pièce cassée déplacée vers une autre Baustelle, 100 € | 200 € | 100 € |
| Kfz-Versicherung sans date, 120 € | 120 € dans chaque mois | 120 € dans le mois de la saisie |
| Überwachung, ligne Fuhrpark | Kfz-Kosten seulement | avec Pannen, Ereignisse, Versicherungen |
| Überwachung, ligne Material | Mietmaterial seulement | avec verbraucht, verloren, defekt |

Sans clé, toujours actif : le prix d'un Verlust constaté après coup est figé quand le prix de l'article change, comme pour les Ausgaben (K05).

**Rückweg** : « aus ».

**Empfehlung: an**

**Banc** : `src/__tests__/kosten-voll-1224/kosten-voll-1224.test.js`, app montée : `scripts/josan-handeln-1223/kosten-voll.mjs`.
