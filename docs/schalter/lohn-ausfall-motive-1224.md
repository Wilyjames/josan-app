# lohn:ausfall_motive_1224 — Kurzarbeit et Schlechtwetter, des motifs d'absence

**Clé** : `read_from["lohn:ausfall_motive_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration. L'edge `lohnkosten-rechnen` lit la même règle : redéployer son paquet.

**Profil** : qui saisit une absence au bureau. Aucun droit changé.

**La décision du Chef** (24.12.2026) : pas de calcul, le Steuerberater le fait. Seulement un motif d'absence que la firme ne paie pas, compté à part, avec ses heures dans l'export.

**Ce que fait la clé** :
- « Abwesenheit erfassen » propose « Kurzarbeit » et « Schlechtwetter », avec les heures par jour (8 au départ). Wily le fait aussi : « Trag für Max Muster Kurzarbeit ein, vom 04.01. bis 08.01., 6 Stunden ».
- Le plan voit la personne absente. Le compte de congés ne bouge pas.
- Le Lohn-Monat montre les heures sur la ligne. CSV, PDF et Excel ont une colonne par motif, seulement si le mois en porte. DATEV : Lohnart 1015 (Kurzarbeit) et 1016 (Schlechtwetter), des heures à 0 €.
- Un jour où la personne a travaillé ne compte que si des heures ont été saisies.

**Ce qui ne change pas** : le Brutto, l'Auszahlung, l'Urlaub. Les heures ne vident pas le compte AZK.

**Rückweg** : « aus » ou absente → les absences déjà saisies restent, sans heures dans l'export ; elles ne sont pas payées.

**Empfehlung : an.**

**Banc** : `src/modules/lohn/__tests__/ausfall-motive-1224.test.js` (montants à la main).
