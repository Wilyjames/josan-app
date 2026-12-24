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

Avec la même clé (Z2, 24.12.2026) :

- **Arbeitgeberanteile** : sans taux saisi dans Lohn › Konditionen, le Lohn de la Statistik porte la part légale de l'employeur (2026 et 2027 : 21,15 % ; Umlagen et Berufsgenossenschaft non comprises, VMA sans part). Un taux saisi la remplace ; 0 : « nicht enthalten ». Aucun salaire, aucun Nachweis, aucun DATEV ne change. L'écran le dit en haut.
- **Bußgeld et Selbstbeteiligung** : ce que le Lohn a retenu se déduit, au jour de la décision (porte serveur `fuhrpark_abzuege_bestaetigt`, migration 20261224009300). Sans la migration : le coût entier, et l'écran dit « nicht gelesen ».
- **Somme du Lohn** : un écran ne dépose plus la sienne par-dessus celle du serveur, tant que celle-ci a moins de 26 heures.
- **Mietmaterial** : une semaine ou un jour montre la Miete de ses jours, plus tout le mois dans la semaine du Beginn. Le mois ne change pas.
- **Deux écritures** : « bau nord » compte avec « Bau Nord », l'écriture du plan.
- **Saisi à la main et déjà donné par une Abteilung**, l'un des deux sans Baustelle : un avis « doppelt? » dans Wirtschaft et son Cockpit, rien n'est effacé.
- **Personnes sans Lohnsatz** : le Statistiker voit le même nombre que la Geschäftsführung (`lohnkosten_stand`, 009300), jamais un nom.
- **Kraftstoff, payé sinon estimation, par semaine** : une semaine sans carte garde son estimation même si une autre semaine du mois est payée ; une semaine payée vaut pour toutes les Baustellen de ce véhicule cette semaine-là.
- **Coût annuel ou trimestriel** (firme) : un douzième ou un tiers par mois ; DATEV et les listes gardent l'échéance.
- **« pro Kopf & Tag »** : compte les personnes de chaque jour (dix personnes et une personne : 10 pour 1), plus les Baustellen-jours.
- **Changé après l'Abschluss** : le coût garde son jour ; l'écran dit « Seit dem Abschluss geändert: 10/2026 (2 Kostenpositionen) ». Aucune somme ne bouge.

Sans clé, toujours actif : le prix d'un Verlust constaté après coup est figé quand le prix de l'article change, comme pour les Ausgaben (K05).

**Rückweg** : « aus ».

**Empfehlung: an**

**Banc** : `src/__tests__/kosten-voll-1224/kosten-voll-1224.test.js`, app montée : `scripts/josan-handeln-1223/kosten-voll.mjs`.
