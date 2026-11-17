# Interrupteur `lohn:verlauf_jahr_monatssumme_1117` — D6, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:verlauf_jahr_monatssumme_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `verlaufJahrSummeAn` (src/modules/lohn/verlaufJahrSumme.js), appelé par `maVerlauf` (src/modules/lohn/logic.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| La rangée « Jahr » du Verlauf d'un Mitarbeiter arrondit une seule fois sur toute l'année (Grundlohn, chaque ligne de Zuschlag, Mindestlohn, catégories payées). La paie, elle, arrondit mois par mois : l'année affichée peut différer de la somme des mois payés d'un centime ou plus (écran, CSV du Verlauf). | L'argent de la rangée « Jahr » est la somme des rangées « Monat » du même Verlauf — celles qui égalent le Lohn-Monat au centime. Heures, nombre d'Einsätze, Abzüge, AZK-Geld, VMA, Ausgleich : inchangés. Vues Monat, Woche, Tag : inchangées. | calcul affiché et exporté (Verlauf Jahr) — aucun Lohn-Monat ne change | `src/__tests__/lohn-1117/d6-verlauf-jahr-monatssumme.test.js` |

Retour en arrière : supprimer l'entrée.
