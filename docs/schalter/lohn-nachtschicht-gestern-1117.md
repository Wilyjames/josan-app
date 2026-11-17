# Interrupteur `lohn:nachtschicht_gestern_1117` — C5, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:nachtschicht_gestern_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `tagImEndeFenster` (src/modules/lohn/nachtGestern.js), appelé par `zaehltMit` (src/modules/lohn/logic.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| « Une Schicht ne compte qu'une fois finie » (audit 10.11, Lohn m6) n'est jugé que pour les Schichten datées d'aujourd'hui. Un poste de nuit commencé HIER (22:00–06:00), encore en cours à 02:00, est déjà compté par le Lohn-Monat — la vue du Mitarbeiter, elle, le tient pour « geplant ». | La même garde juge aussi les Schichten datées de la veille : le poste de nuit entre dans la paie à son heure de fin. | calcul de paie (mois en cours seulement) | `src/__tests__/lohn-1117/c5-nachtschicht-gestern.test.js` |

Ne change que le Lohn-Monat du jour même, entre minuit et la fin du poste de nuit ; un mois passé, un poste de jour, un poste d'avant-hier ne bougent pas.
Retour en arrière : supprimer l'entrée.
