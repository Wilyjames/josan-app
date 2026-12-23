# fix:haus_finanzen_zahlung_1223 — une facture payée est payée aussi dans la maison Finanzen (K2, 23.12.2026)

**Clé** : `read_from["fix:haus_finanzen_zahlung_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Module : `src/modules/planspiel1215/host/rechnregZahlung1223.js`.

**Retour / Rückweg** : « aus » ou absente → la maison lit l'Excel importé seul, comme hier.

## Le défaut

Le geste « Zahlungseingang » de l'écran LN écrit dans la Zuordnung. La Statistik et le LV-Tracker le comptent. La maison Finanzen de la ville lisait le seul Rechnungsausgang importé : la facture payée y restait « offen » ou « überfällig » jusqu'au prochain import.

## La règle, clé AN

- La même que la Statistik (`rechnregMitZahlung`), et seulement si ses deux clés sont AN : `rechnung:bezahlt_1130`, `fix:rechnung_bezahlt_eine_quelle_1213`.
- Le reste dû d'une facture payée ainsi vaut 0 : la maison la range à la « Kasse ». Une facture stornée ne devient jamais payée.
- Une lecture de plus : la Zuordnung. Tombée : « nicht gelesen », jamais une facture dite impayée au hasard.

## Ce que la clé ne change pas

La paie, les écrans Statistik et LN, l'import de l'Excel.
