# Interrupteur `lohn:fz_beginn_plantag_1117` — A4, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:fz_beginn_plantag_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `fzBeginnTag(ctx, base)` (src/lib/lnOptimierung.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Règle « toute la Schicht qui commence le férié » (⑤ dès le 01.12.2026, et `lohn:fz_ganze_schicht_okt_1117` dès le 01.10.2026) : le jour de début est le jour de la **première minute pointée**. Plan férié 00:00–08:00, pointé 23:50 la veille → FZ 0 ; plan de la veille 23:30, pointé en retard à 00:05 → FZ sur toute la Schicht. | Le jour de début est le **jour du plan** (la date de la Schicht). 10 min d'avance ne font plus perdre le FZ ; un retard après minuit ne le donne plus. Sans pointage décalé d'un jour : aucun changement. | calcul de paie | `src/__tests__/lohn-1117/a4-fz-beginn-plantag.test.js` |

Ne touche que les règles Feiertag sans fenêtre horaire sous « ganze Schicht ». Le calcul « stundengenau » (au prorata des heures du férié) ne lit pas ce jour.
Retour en arrière : supprimer l'entrée. L'effet est immédiat ; un mois clos garde ses valeurs.
