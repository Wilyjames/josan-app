# Interrupteur `lohn:urlaub_mois_clos_fige_1128` — le congé d'un mois clos ne bouge plus (28.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:urlaub_mois_clos_fige_1128"`. Seule la valeur `"an"` allume ; absente ou autre = AUS. Client seulement, sans migration.
Lu par `urlaubMonatZuFestAn` (src/modules/verwaltung/urlaubMonatZu.js), appelé par `verdraengteUrlaubstage` → `urlaubGenommenEffektiv` (verwaltung/logic.js, fin de fichier). Le registre des mois clos est posé par `abschlussRepository.list()` (fin de abschluss/repository.js) et, sous AN, par une lecture de fond.
Décision (M3 sur délégation de la propriétaire, 28.11). **Seul le coordinateur allume.**

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Un férié ajouté après la réservation dans les réglages fait baisser le « pris effectif » affiché, même pour un mois clos. | Mois clos (`state:monatsabschluss`, `status = "geschlossen"`) : un férié ne reprend plus un jour réservé — l'affichage garde `genommen` / `tageListe`. Mois ouvert, verrou pas encore lu, réservations d'avant le 27.10.2026 (R3.2, qui portaient encore leurs fériés) : comme AUS. Krank, Büro, UP cèdent toujours le jour. | `src/__tests__/urlaub-mois-clos-1128/mois-clos-fige.test.js` |

Aucun montant de paie ne change : seul l'affichage du solde (Verwaltung, Urlaubskonto, Stunden du MA). Le passage d'année (`jahresUebergang`, report ÉCRIT sous `urlaub:jahreswechsel_18h`) passe par `ohneMonatZuFest` : calculé comme aujourd'hui, clé AN comme AUS.
Verrou : trois états (clos, ouvert, inconnu). Une lecture pas sûre (repli `{}`, erreur) laisse « inconnu » = l'affichage d'aujourd'hui, et une nouvelle lecture est tentée au plus une fois par minute.
Retour en arrière : supprimer l'entrée.
