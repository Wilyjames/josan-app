# zwilling:neue_baustelle_termin_1224 — « Neue Baustelle: ab wann geht ein ganzes Team? » (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:neue_baustelle_termin_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Modules : `src/modules/v2/ansicht/inverse/neueBaustelleTermin1224.js`, `NeueBaustelleTermin1224.jsx` ; moteur `src/modules/v2/ziel/termin.js`.

**Retour / Rückweg** : « aus » ou absente → la carte ne rend rien, rien n'est calculé ; l'écran « Ziel suchen » d'hier, à l'octet.

## Le défaut

Le moteur `terminSuche` (concept 7.7 : un nouveau chantier dont la date se discute ; chaque départ est essayé avec l'équipe ENTIÈRE le même jour) existait depuis le 16.12 et n'était appelé par aucun écran. La seule question « Neue Baustelle » de l'app (Regler, comparaison A/B) ne regarde que la semaine affichée et la fonction principale de chacun.

## Ce qui change, clé allumée

Sous « Ziel suchen · echter Plan » (onglet « Vergleich » des réglages du Zwilling), une carte :

- une phrase : « Frühester Beginn: … Ein ganzes Team (…) ist an N von 14 Tagen möglich, wenn bestätigt. » ou « An keinem der 14 Tage ist ein ganzes Team frei. » ;
- les trois premiers jours possibles ; tous les jours essayés dans « Alle geprüften Tage » (replié) ;
- l'équipe demandée, par fonction, avec « eine weniger », « eine mehr » ; le nombre de Schichten de suite (une par jour).

Le calcul : le plan déjà chargé, les mêmes sources et le même juge du personnel que « Ziel suchen » (plan tenu, 11 Std. de repos, absences, titres). La Schicht posée à chaque date est celle que le plan porte le plus souvent (heures et équipe) : rien d'inventé.

Un jour dont la semaine n'est pas chargée n'est pas essayé : « nicht gelesen: Wochen ab … ». Sans plan, tout le monde paraîtrait libre.

Corrigé dans le moteur : « X von Y Posten einzeln besetzbar » compte maintenant les postes tenables (couplage postes ↔ personnes). Avant : trois personnes de la même fonction donnaient « 3 von 3 » pour une équipe de trois fonctions.

## Ce qui ne change pas, et ce que la carte ne dit pas

Rien n'est écrit, le Wochenplan reste tel quel. Véhicule, lit et matériel du nouveau chantier ne sont pas jugés ici : la carte l'écrit. Aucun nom, aucun montant.

## Essais

`src/modules/v2/ansicht/inverse/__tests__/neue-baustelle-termin-1224.test.jsx` ; la garde « clé éteinte = hier à l'octet » : `entlastung-belegt-1219.test.jsx`, deux compléments nommés.
