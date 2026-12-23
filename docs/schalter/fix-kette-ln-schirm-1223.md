# fix:kette_ln_schirm_1223 — « Nachgewiesen » dit ce que dit l'écran LN (K2, 23.12.2026)

**Clé** : `read_from["fix:kette_ln_schirm_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Module pur : `src/modules/ln/ketteLnSchirm1223.js`.

**Retour / Rückweg** : « aus » ou absente → la lecture d'hier.

## Le défaut

La chaîne de l'heure lit l'état brut du jour (`state:ln`) et la croix LN du plan. L'écran LN juge avec `lnManagementListe`. Deux réponses possibles pour la même Schicht :

- LN accepté (`geprueft`) sans croix au plan : écran « akzeptiert », chaîne « offen ». Si aucun LN de la semaine n'est reconnu, le Beobachter met son estimation à la place : 142,5 Std. « Nachgewiesen » pour 90 Std. acceptées (semaine inventée).
- Croix au plan, mais LN seulement déposé ou refusé : écran « eingereicht » ou « abgelehnt », chaîne « nachgewiesen ».
- Période couverte par un autre Nachweis, Kasten accepté, pièce signée dérivée du plan : l'écran la voit, la chaîne non.

## La règle, clé AN

- La lecture du Leitstand rend une **copie** des semaines où la croix LN de chaque jour est celle de l'écran LN. Tous ses lecteurs suivent : Lage, Leitstand, Planspiel, la page en direct.
- Un LN accepté prouve aussi la Durchführung (règle existante, qui ne reconnaissait pas `geprueft`). « Nicht durchgeführt » garde toujours la main.
- Deux lectures de plus : Stammdaten et liste des Dokumente (les mêmes que l'écran LN). L'une d'elles tombée : la règle s'applique sans elle.

## Ce que la clé ne change pas

- La Zwilling-Steuerung et « Reste du concept » lisent le plan elles-mêmes : leurs semaines ne passent pas par cette règle. Pour elles, seule la croix du plan compte en plus comme preuve de Durchführung.
- `leitstand/drill`, `ln/zeitbefundLn1214.js` : leur liste d'états reste incomplète.
- La paie : ni lue, ni changée.
