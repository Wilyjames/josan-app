# business:fz_panne_werkstatt_1213 — une panne met le véhicule hors « verfügbar » (Z1, lot N3, 13.12.2026)

**Constat (banc du circuit f)** : `panneMelden` laissait le véhicule `verfuegbar`. Il restait proposé au plan (`planBedarf`), attribuable et repris par QR, sans aucun signal.

- **AN** :
  - la déclaration d'une panne passe un véhicule `verfuegbar` ou `unterwegs` en `werkstatt`, et note la panne (`panneWerkstatt: {panneId, vorher}`) ;
  - `werkstatt` est le statut que la maison traite déjà : chip orange « Werkstatt » sur l'écran Fuhrpark, exclu du besoin du plan, Übernahme bloquée ;
  - quand **cette** panne passe `erledigt`, le véhicule redevient `verfuegbar`, seulement s'il est encore en `werkstatt` pour elle. Un statut changé à la main entre-temps, ou un véhicule `stillgelegt`, n'est jamais écrasé.
- **AUS** : rien ne bouge (le comportement d'hier).
- **Écran** : aucun nouvel élément. Le chip de statut existant affiche « Werkstatt » dès l'écriture.
- **Retour** : la clé ≠ « an ». Sans migration ; les véhicules déjà en `werkstatt` y restent jusqu'à un changement à la main ou à la clôture de leur panne.

Fichiers : `src/modules/fuhrpark/panneWerkstatt1213.js`, `src/modules/fuhrpark/repository.js` (`panneMelden`, `panneStatusSetzen`).
Banc : `src/__tests__/n3-circuits-1213/f-fuhrpark-n3-pglite.test.js`.
