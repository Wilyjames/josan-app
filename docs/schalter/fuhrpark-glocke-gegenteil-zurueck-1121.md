# fuhrpark:glocke_gegenteil_zurueck_1121

- **Clé** : `app_config.read_from["fuhrpark:glocke_gegenteil_zurueck_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `fzGlockeGegenteilAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS. (Nom donné au lot : `fuhrpark:glocke_gegenteil_zurueck` ; suffixe `_1121` ajouté selon la règle des clés neuves de la nuit.)
- **Lecteur** : `src/modules/fuhrpark/repository.js` (`fzGegenteilWeg`), appelé en tête de `meldeZuordnung` (Zuordnung immédiate `zuordnen`, période `zuordnungPeriodeSpeichern`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-fz-gegenteil-glocke-1121`, n°142, empilé sur le n°160 `m8/nuit-fz-anfrage-glocke-weg-1121` : même fichier). Aucune migration.

## AUS (défaut)
La prod : après M1 → M2, M1 garde « Fahrzeug zugeordnet » (`fz-zuordnung:<F>:M1`) à côté de « Fahrzeug nicht mehr zugeordnet » (`fz-entzug:<F>:M1`) ; rendue à M1, il garde « entzogen ».

## AN
- Le nouveau conducteur d'une Zuordnung EN COURS : sa cloche `fz-entzug:<F>:<MA>` se retire.
- L'ancien conducteur prévenu : sa cloche `fz-zuordnung:<F>:<MA>` se retire.
- Une période BORNÉE (historique) ne retire rien : elle ne change pas le conducteur courant.
- En tâche de fond : le geste ne l'attend pas ; un retrait en échec est seulement noté à la console. Ids par paire véhicule/MA : un retrait ne touche personne d'autre.

## Ce qui ne change pas
Les cloches envoyées (texte, priorité, ids), la Zuordnung, le Verlauf, les droits.

## Preuve
`src/__tests__/m8-nuit-1121/fz-gegenteil-glocke.test.js` (M1 → M2 → M1, période bornée, retrait qui pend, témoin des cartes, témoin AUS appel pour appel).

## Retour arrière
Retirer la valeur.
