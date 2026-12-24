# zwilling:ziel_mittel_suche_1224 — véhicule, lit et matériel avec l'équipe de chaque variante ; Langzeitmiete calculée (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:ziel_mittel_suche_1224"] = "an"` — **livrée AUS** (absente). Elle ne vaut qu'avec `zwilling:ziel_alle_quellen_1224` allumée. Client seulement ; aucune migration, aucune écriture.
Module : `src/modules/v2/ansicht/inverse/alleQuellen1224.js` (deuxième partie).

**Retour / Rückweg** : « aus » ou absente → les deux cartes telles qu'avec la première clé seule, à l'octet.

## Le défaut

Onglet « Vergleich » des anciens réglages du Zwilling. Avec la première clé, l'écran disait véhicule, lit et matériel « wie geplant » : une variante qui place d'autres personnes gardait le véhicule, les lits et le matériel du plan. Et la carte « Strategie » écrivait « noch nicht gerechnet: Langzeitmiete ».

## Ce qui change, clé allumée

- Pour chaque variante, le moteur (`gesamtPruefen`) refait son calcul avec l'équipe de cette variante : les personnes qu'elle place tiennent leur poste. Le conducteur, la Zuordnung du Fuhrpark et le nombre de lits sont donc ceux de cette équipe. Un renfort externe est une personne fictive, jamais sûre.
- Sous chaque variante, une ligne « Mit diesem Team: Fahrzeug: … · Unterkunft: … · Material: … », comptée sur ses Schichten seulement. Son état (« bereit », « zu bestätigen ») suit ce calcul.
- « Langzeitmiete » devient une option de la carte « Strategie », avec les mêmes boutons que les autres (7 Tage früher, später, eine mehr, weniger). Le moteur des véhicules refait tout son couplage avec ce véhicule de plus à partir de sa date. Les heures comptées sont celles des Schichten dont le véhicule était « nicht möglich » et ne l'est plus.
- Un véhicule de location n'est jamais « bereit » (le loueur n'a pas confirmé) ; ses places ne sont pas mesurées ; son coût est « nicht gemessen ». Rien n'est supposé. Le délai de départ (7 jours) est celui de l'Übung ; il se change sur la carte.
- Véhicules non lus : l'option n'apparaît pas, la carte dit « nicht gelesen: Langzeitmiete (Fahrzeuge nicht gelesen) », comme avant.

## Ce qui ne change pas

« Umorganisation » : les Standorte ne sont pas une source de l'app. Rien n'est écrit. Aucun nom, aucun montant de paie.

## Essais

`src/modules/v2/ansicht/inverse/__tests__/mittel-suche-1224.test.js` (7) ; `alle-quellen-1224.test.js` ; la garde des deux cartes (clé éteinte = hier à l'octet) : `entlastung-belegt-1219.test.jsx`, compléments nommés.
