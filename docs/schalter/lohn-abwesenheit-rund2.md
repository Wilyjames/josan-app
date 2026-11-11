# Interrupteur `lohn_abwesenheit_rund2` — l'absence payée s'arrondit comme le reste de la paie (audit lib G1)

**Position par défaut : AUS.** C'est une règle de PAIE : A bascule après preuve (délégation de Wilfrid, PROTOCOLE §5).

## Ce qu'il change
- AUS (aujourd'hui) : `kategorienLohn` (src/lib/lohn.js) arrondit le montant d'une absence payée avec `Math.round(x*100)/100`.
  Sur un demi-centime que le binaire place juste dessous (14,03 €/h × 5,5 h = 77,165 €), le montant descend : 77,16 €.
- AN : le même montant passe par `rund2` (src/lib/format.js), LA règle de la maison (BLANC-O4-PAIE-04, « le demi vers le
  haut ») : 77,17 €. Les heures entières et tous les montants sans demi-centime exact ne bougent pas.

Effet maximal : + 1 centime par ligne d'absence payée à heures fractionnaires. Aucun chiffre déjà enregistré ne bouge
(clôtures et instantanés restent tels quels) ; seuls les calculs refaits après la bascule suivent la règle.

## Bascule
Variable de build `VITE_LOHN_ABWESENHEIT_RUND2=an` (Vercel → Environment Variables → redéployer). Retour : supprimer la
variable (ou `aus`) et redéployer. Dans un banc : `lohnAbwesenheitRund2Setzen(true|false)` (src/lib/lohn.js).

## Avant de basculer
Recalculer un mois ouvert dans les deux positions et comparer les lignes d'absence (Lohnnachweis, Firmenkosten, Büro-Lohn :
les trois lisent `kategorienLohn`) : seules des lignes à demi-centime exact doivent bouger, de + 0,01 €.

## Bancs
src/__tests__/l-revue-c-1111/lohn-schalter-g1-g6.test.js (AN et AUS).
