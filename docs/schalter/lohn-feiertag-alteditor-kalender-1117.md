# Interrupteur `lohn:feiertag_alteditor_kalender_1117` — A1, correctif de fond, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:feiertag_alteditor_kalender_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `altEditorFeiertagDazu` (src/modules/lohn/feiertagAltEditor.js), appelé par « + Feiertag » de l'ancien éditeur (src/legacy/App.jsx, `ZuschlagConfig#addF`). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| L'ancien éditeur (Stammdaten › Zuschläge) ajoute la date seule à `zuschlaege.feiertage`. Si l'année n'était pas encore écrite, elle ne contient plus que cette date : tous les fériés du calendrier de cette année s'éteignent (FZ = 0). | L'ancien éditeur écrit d'abord le calendrier de l'année (si elle n'est pas encore écrite), puis le jour — la même liste que la porte neuve (Lohn › Konditionen › Feiertage). Une année déjà écrite par la maison ne reçoit que le jour ajouté. | écriture (Stammdaten, partie Lohn) et, par elle, calcul du FZ | `src/__tests__/lohn-1117/a1-alteditor-feiertag-kalender.test.js` |

Va de pair avec `lohn:feiertag_zusatz_behaelt_kalender_1117` (lecture) : celle-ci protège une année déjà abîmée, celle-là empêche de l'abîmer. La production n'a aucune année abîmée au 17.11.2026 (lecture seule : 9 dates, toutes de 2026, toutes au calendrier).
Retour en arrière : supprimer l'entrée. Les années déjà écrites avec leur calendrier restent telles quelles (c'est l'état sain).
