# material:verlust_verschuldet_1130

- **Clé** : `app_config.read_from["material:verlust_verschuldet_1130"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteurs** : `src/modules/material/verlustVerschuldet.js` (`verlustVerschuldetAn`, `verlustVerschuldetMelden`), appelé par
  la feuille « Material als verloren melden » (`components/VerlustMelden.jsx`). Aucune migration.
- **État à la livraison** : AUS (M3 lot L2, vague 2, 30.11.2026). Suppose `material:verlust_nachtraeglich` = an (la feuille).
- **Manque comblé (C14)** : une perte se constatait (Bestand, Verlauf, cloche Material) sans suite.

## AUS (défaut)
La feuille d'aujourd'hui, à l'identique ; aucune cloche.

## AN
- Avec un porteur nommé, la case « Verschuldet — an die Verwaltung zur Entscheidung » apparaît.
- Cochée, après la perte écrite : UNE cloche `material_verlust_verschuldet` (wichtig) à `dispo:verwaltung` : article, quantité,
  Baustelle, **valeur (prix × quantité)**, porteur, motif, qui l'a signalée. La suite est une décision humaine de la
  Verwaltung (décision n°6 du 05.09 : un Ersatz exige un accord écrit) — la cloche le dit.

## Ce qui ne change pas
Aucun Lohnabzug, aucune dette, aucune retenue, rien de la paie. La perte elle-même (Bestand, Verlauf) est inchangée.
Une cloche qui échoue ne défait pas la perte.

## Preuve
`src/__tests__/m3-l2-v2-1130/material-verlust-verschuldet.test.jsx`.

## Retour arrière
Retirer la valeur.
