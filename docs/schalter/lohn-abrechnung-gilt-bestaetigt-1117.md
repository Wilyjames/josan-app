# Interrupteur `lohn:abrechnung_gilt_bestaetigt_1117` — C1, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:abrechnung_gilt_bestaetigt_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `abrechnungGiltAn()` (src/modules/lohn/istGilt.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration, **sans aucune écriture**.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Le décompte du Lohn-Manager (« Abrechnung », `state:zeitbefunde`) commande la paie — mais sous « nur bestätigt » la porte `zaehltMit` écarte la Schicht non confirmée AVANT que le décompte soit lu : des minutes décomptées, 0 payée, sans aucun signal, alors que la Zeiterfassung affiche « maßgeblich ». | La carte des confirmations porte « bestaetigt » (`durchAbrechnung`) pour chaque case du plan qui a un décompte valide (non repris, minutes entières ≥ 0). La Schicht compte, aux minutes du décompte : Lohn-Monat, Nachweis, AZK, Dokumentation, Statistik, photo Büro, LN-Abgleich. | calcul de paie | `src/__tests__/lohn-1117/c1-abrechnung-gilt-bestaetigt.test.js` |

Même esprit que `lohn:ist_gilt_bestaetigt_1117` (décision du propriétaire du 17.11 : ce que la Lohnbuchhaltung décide sur le temps fait les étapes qui manquent) ; clé séparée pour pouvoir allumer l'une sans l'autre.
Ne change pas : un décompte repris, une simple remarque, un Zeitbefund sans case du plan, une Schicht déjà bestätigt, la paie sans « nur bestätigt ».
Rien n'est écrit : les écrans Bestätigung et Durchführung restent tels quels.
Retour en arrière : supprimer l'entrée. L'effet est immédiat, sans aucune donnée à reprendre.
