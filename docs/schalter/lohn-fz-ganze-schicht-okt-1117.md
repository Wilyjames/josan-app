# Interrupteur `lohn:fz_ganze_schicht_okt_1117` — FZ sur toute la Schicht du férié, dès octobre (17.11.2026)

Décision du propriétaire (QCM du 17.11.2026, d'après les Nachweise) : « Toute la Schicht qui commence le férié », « Dès le 01.10.2026 ». Elle remplace sa décision du 12.11 (« stundengenau », clé `lohn:feiertag_stundengenau`).

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:fz_ganze_schicht_okt_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `fzGanzeSchichtOktGilt()` (src/lib/lnOptimierung.js), qui passe par `lohnEntscheidAn`. Ne vaut que pour les Schichten à partir du 01.10.2026 et pour une règle Feiertag sans fenêtre horaire. Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Avant le 01.12.2026 : FZ au prorata des heures tombant le jour férié. À partir du 01.12.2026 : « stundengenau » (heures du férié coupées à minuit) si sa clé est allumée, sinon toute la Schicht du jour férié. | Dès le 01.10.2026 : toutes les heures nettes de la Schicht qui COMMENCE un jour férié portent le FZ ; la Schicht qui commence la veille n'en porte aucune. Cette règle passe devant « stundengenau », qu'il n'est pas nécessaire d'éteindre. | **Montant de paie** | `src/__tests__/lohn-1117/fz-ganze-schicht-okt` (AN, AUS, devant stundengenau) |

Effet à l'allumage : les Schichten du 03.10.2026 et de sa veille se recalculent, puis tous les fériés suivants.

Retour en arrière : supprimer l'entrée (ou la mettre à autre chose que `"an"`). L'effet est immédiat, sans aucune donnée à reprendre.
