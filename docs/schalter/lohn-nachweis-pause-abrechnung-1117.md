# Interrupteur `lohn:nachweis_pause_abrechnung_1117` — C3, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:nachweis_pause_abrechnung_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `pauseMinBeiAbrechnung` (src/modules/lohn/nachweisPauseAbrechnung.js), appelé par `nachweisMonat` (src/modules/lohn/nachweis.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord, puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Sur le Stundenzettel, la colonne « Pause » d'une journée décomptée par le Lohn-Manager = plage − minutes décomptées : négative quand le décompte dépasse la plage (poste prolongé sur place), géante quand il est plus court (4 h de « pause »). | La pause imprimée d'une journée décomptée = la pause du plan, au plus plage − net, jamais négative. | document de paie (colonne imprimée seulement) | `src/__tests__/lohn-1117/c3-nachweis-pause-abrechnung.test.js` |

Ne change pas : les heures payées (celles du décompte), les montants, une journée sans décompte, une journée pointée.
Retour en arrière : supprimer l'entrée.
