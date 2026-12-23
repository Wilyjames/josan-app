# standardwerte:rechnen_1223 — un prix manque, l'app calcule avec un Standardwert (compte 2, C2-EINSTELLEN W8, 23.12.2026)

**Clé** : `read_from["standardwerte:rechnen_1223"] = "an"`, **livrée AUS** (absente). Lue dans `src/modules/standardwerte/katalog.js`.
**Migration** : 20261223150400 (table des valeurs changées par la Leitung, son journal, deux portes). À poser avant la clé. Sans elle, les valeurs de l'app valent.

**AUS** : aucune lecture, aucun champ de plus, les calculs d'hier.

## Clé AN
| Il manque | Valeur | Source | Où |
|---|---|---|---|
| Prix d'une nuit | 35 € | bau.de, 15 à 35 € | Unterkunft oder Fahrt, Mehrkosten, Planspiel |
| Coût du kilomètre | 0,30 € | BRKG § 5 | Fahrtkosten sans Verbrauch ou Literpreis |
| Véhicule de remplacement | 85 € par jour | MietwagenCheck | Mehrkosten |
| Prix d'un article | Richtpreis de l'app, sinon 25 € | Schätzung | dépôt, coûts de matériel |
| Mindestbestand | 1 pièce | Schätzung | Nachbestellen |
| Prix d'une fonction | moyenne des prix du même projet | calcul | état du budget, Mehrkosten |
| Budget carburant | moyenne des trois mois précédents, plus 10 % | calcul | Kraftstoff |

- Une valeur propre passe toujours devant. Chaque montant calculé ainsi porte « Standardwert ».
- La Geschäftsführung et l'Administrator changent une valeur ; le journal garde avant, après, qui, quand.
- Jamais dans une facture, un Nachtrag, une retenue pour perte, ni la paie.
- Un prix standard n'est jamais enregistré comme le prix d'une offre : l'offre reste obligatoire pour décider.

**Limites** : un projet sans aucun prix reste « Kein Preis hinterlegt ». Une distance absente reste absente : elle ne se devine pas.

## Empfehlung
**Empfehlung: an**, après la migration. Effet visible : la liste « Nachbestellen » et l'état des budgets montrent plus de lignes qu'hier.
