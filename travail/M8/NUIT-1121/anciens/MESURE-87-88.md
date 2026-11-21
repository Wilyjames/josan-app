# Lignes 87 et 88 (migrations paie absentes de la prod) — mesure F3, 09:31Z, lecture seule (structure ; aucun nom, aucune donnée)

- 87 coord/lohn-mineurs : 20261107155100_lohn_mineurs_lohnfreigabe_ohne_brutto.sql
- 88 coord/lohn-ouverts : 20261107190100_lohn_ouverts_ld7_freigabe_ohne_betrag.sql
Les deux font LE MÊME geste (L-D7) : state:lohnfreigabe → app_state_lesematrix (permission lohn.betraege_lesen, scharf) + app_state_eigen_spec (lohn.select lit sans `*.brutto`, recht lohn.betraege_lesen).

Prod (et staging, identiques), 09:30Z :
- app_state_lesematrix['state:lohnfreigabe'] = permission **lohn.freigabe_brutto_lesen**, scharf true
- app_state_eigen_spec['state:lohnfreigabe'] = lesen_mit lohn.select, ohne [*.brutto] recht **lohn.freigabe_brutto_lesen**, schreiben nein
- posé par 20261113433000_ld7_lohnfreigabe_brutto_recht.sql (dans 2fa30c8c64) : L-D7 v2, même effet avec un droit dédié ; src/lib/kvEigen.js l.26 nomme déjà la clé.

VERDICT F3 : 87 et 88 = **ABSORBÉS (remplacés par L-D7 v2 20261113433000)**. NE JAMAIS LES POSER : leur `on conflict do update` remettrait permission = lohn.betraege_lesen et défairait le droit dédié de la v2 (régression du droit de lecture du Brutto). À marquer REFUSÉ-POUR-POSE / ABSORBÉ par M3.
