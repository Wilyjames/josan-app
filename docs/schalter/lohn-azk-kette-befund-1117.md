# Interrupteur `lohn:azk_kette_befund_1117` — D1, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:azk_kette_befund_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `azkKetteBefundAn()` (src/lib/lohnSchalter1117.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| La chaîne AZK (`azkVormonatAuto`, `azkJournalFuer`) rejoue les mois précédents sans le décompte du Lohn-Manager. Le « AZK Vormonat », le journal AZK et l'AZK-Geld versé le mois suivant ignorent donc une Schicht décomptée, alors que le Nachweis du mois lui-même la compte. | La chaîne lit le même décompte (`befund`) que le Nachweis du mois : AZK Vormonat = AZK NEU du mois d'avant, et les heures retenues sont toutes versées. Sans aucun décompte, rien ne change. | **Montant de paie** | `src/__tests__/lohn-1117/d1-azk-kette-befund` (AN et AUS) |

Effet à l'allumage : pour chaque personne ayant une Schicht décomptée dans un mois passé de la chaîne, le solde AZK et l'AZK-Geld se recalculent avec le décompte. À vérifier au R9 avant d'allumer : l'effet sur un mois déjà clos et payé (photo de l'Abschluss, Ausgleich).

Retour en arrière : supprimer l'entrée (ou la mettre à autre chose que `"an"`). L'effet est immédiat, sans aucune donnée à reprendre.
