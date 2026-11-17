# Interrupteur `lohn:krank_kette_feiertag_1117` — B4, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:krank_kette_feiertag_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `krankKetteFrei` (src/modules/lohn/abwesenheitHinweise.js), appelé par `krankAbSiebterWoche` ; l'écran `AbwesenheitHinweise.jsx` lui passe les Stammdaten par `mitKrankKetteSd`. Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Deux arrêts maladie ne forment une seule chaîne que s'ils se suivent au jour près, week-end excepté. Un férié collé au week-end (arrêt jusqu'au jeudi 24.12, suite le lundi 28.12) coupe la chaîne : le compteur des 42 jours repart de zéro et l'alerte « 7e semaine — Krankengeld » ne sort jamais. | Les fériés du Land (les mêmes que ceux de la paie, `feiertageFuerJahr`) ne coupent plus la chaîne, comme le week-end. Un vrai jour ouvré de reprise la coupe toujours. | alerte du Lohn (aucun montant ne change ; l'alerte ne fait qu'avertir) | `src/__tests__/lohn-1117/b4-krank-kette-feiertag.test.js` |

Ne change aucun calcul de paie : seule la liste d'alertes du Lohn-Monat s'allonge.
Retour en arrière : supprimer l'entrée.
