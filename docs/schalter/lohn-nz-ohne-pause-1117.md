# Interrupteur `lohn:nz_ohne_pause_1117` — NZ sans retrait de la pause (17.11.2026)

Décision du propriétaire (QCM du 17.11.2026, d'après les Nachweise d'octobre 2026) : « Pause non retirée du NZ ».

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:nz_ohne_pause_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `nzOhnePauseGilt()` (src/lib/lnOptimierung.js), qui passe par `lohnEntscheidAn`. Ne vaut que pour les Schichten à partir du 01.10.2026. Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Le Nachtzuschlag retire la pause de la partie de nuit après minuit, puis plafonne à 6 h (clé `lohn:entscheide_1111_nz6h`). 20:00–05:00 avec 30 min de pause = 5,5 h ; 05:00–13:30 = 0,5 h. | Le Nachtzuschlag compte les heures dans la fenêtre de nuit (23:00–06:00), au plus 6 h et jamais plus que les heures nettes, sans retirer la pause. 20:00–05:00 = 6 h ; 05:00–13:30 = 1 h ; 22:00–06:30 = 6 h. | **Montant de paie** | `src/__tests__/lohn-1117/nz-ohne-pause` (AN, AUS, avant le 01.10) |

Effet à l'allumage : octobre et novembre 2026 se recalculent pour chaque Schicht de nuit ; le NZ monte au plus de la durée de la pause par Schicht. Septembre et avant ne bougent pas.

Retour en arrière : supprimer l'entrée (ou la mettre à autre chose que `"an"`). L'effet est immédiat, sans aucune donnée à reprendre.
