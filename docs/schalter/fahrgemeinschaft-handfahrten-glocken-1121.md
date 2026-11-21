# fahrgemeinschaft:handfahrten_glocken_1121

- **Clé** : `app_config.read_from["fahrgemeinschaft:handfahrten_glocken_1121"]`. Allumée par `"an"` (`schalterAn(K) === true`, lu dans un try). Absente ou toute autre valeur : AUS.
- **Lecteur** : `src/modules/fahrgemeinschaft/handfahrtGlocken1121.js`, appelé par `repository.js` à la fin de `anlegen`, `aendern`, `loeschen`, `wiederherstellen`, `_roh.fahrerAusgefallen` et `fahrerZurueck`.
- **État à la livraison** : AUS. Clé neuve de la nuit du 21.11.2026, lot `m8/nuit-fg-handfahrten-glocken-1121`, n°188 D = constat Projektierung n°1, 2, 3, 4. Aucune migration.
- **Indépendante de `fahrgemeinschaft:handfahrten_ma`** (« an » en prod, cloches einsteigen / aussteigen et carte du MA). Décision F3 : un comportement neuf ne s'accroche pas à une clé déjà allumée. Cette clé seule n'allume rien de ce lot.

## AUS (défaut)
Aujourd'hui, octet pour octet : aucune de ces cloches, aucun retrait.

## AN
- n°2 — Fahrt angelegt : le conducteur désigné reçoit « Fahrt: du fährst ».
- n°3 — si le jour, l'heure de départ, le Treffpunkt, la destination, la Baustelle, le véhicule ou le conducteur changent, l'équipage reçoit « Fahrt geändert ».
  - Au changement de conducteur, l'ancien reçoit « … du fährst nicht mehr », le nouveau « Fahrt: du fährst ».
  - Un patch qui ne change rien ne sonne pas.
- n°4 — à la suppression, l'équipage reçoit « Fahrt abgesagt », avec le motif ; à la restauration, « Fahrt wieder aktiv ».
- n°1 — conducteur d'une Fahrt saisie (sans FG ce jour-là) constaté absent : la Dispo reçoit `fahrt-fahrer-fehlt:<ma>:<jour>`, la Dispo seule, comme la FG.
  - La cloche tombe quand le constat est démenti.
  - Elle tombe aussi quand un nouveau conducteur est posé, ou que la Fahrt est retirée, dès qu'aucune Fahrt du jour ne l'attend plus.

Une cloche par geste (suffixe). Elle part en tâche de fond via `melde` : le geste ne l'attend pas.

## Ce qui ne change pas
Les gestes, leurs refus, les écritures, le Verlauf, les droits, les cloches einsteigen / aussteigen.

## Preuve
`src/__tests__/m8-nuit-1121/fg-handfahrten-glocken.test.js` contient :
- AN : n°1 à 4, un contre-cas et une porte muette ;
- 6 témoins AUS ;
- un témoin « prod d'aujourd'hui » : `handfahrten_ma` à « an », clé neuve absente ;
- la morsure, via `BANC_MORSURE=1`.

## Retour arrière
Retirer la valeur. Les cloches déjà envoyées restent ; aucune nouvelle ne part.
