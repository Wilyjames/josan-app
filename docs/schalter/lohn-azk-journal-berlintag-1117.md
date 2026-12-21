# Interrupteur `lohn:azk_journal_berlintag_1117` — D7, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:azk_journal_berlintag_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `azkKorrekturTag` (src/modules/lohn/azkJournalTag.js), appelé par `azkJournalFuer` (src/modules/lohn/nachweis.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Une correction AZK faite à la main est datée par les dix premiers caractères de son horodatage, c'est-à-dire le jour UTC. Saisie juste après minuit à Berlin, elle apparaît à la veille : une ligne du mois de novembre datée du 31.10. | La ligne porte le jour de Berlin (`berlinTag`), comme le reste du Lohn. | affichage du journal AZK (date d'une ligne ; ni heures, ni soldes, ni ordre) | `src/__tests__/lohn-1117/d7-azk-journal-berlintag.test.js` |

Ne change aucun montant ni aucun solde AZK. Horodatage absent ou illisible : comme avant.
Retour en arrière : supprimer l'entrée.
