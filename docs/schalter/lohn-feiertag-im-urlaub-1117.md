# Interrupteur `lohn:feiertag_im_urlaub_1117` — B3, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:feiertag_im_urlaub_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `feiertagImUrlaubAn()` (src/modules/lohn/feiertagImUrlaub.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Un férié de semaine dans un congé accordé : le compte de congés ne le débite pas, mais pour un contrat dont le férié chômé n'est pas écrit (chantier : tout sauf Vollzeit) la paie le garde comme jour d'**Urlaub** payé. La paie compte un jour d'Urlaub de plus que le compte. | `kategorienAusDaten` (nachweis.js) écrit ce jour comme **Feiertag** (mêmes heures) : jours d'Urlaub payés = jours débités ; le montant du mois ne change pas, seule la catégorie (Lohnart, Nachweis, Urlaubsentgelt) change. | calcul de paie | `src/__tests__/lohn-1117/b3-feiertag-im-urlaub.test.js` |

Taux du Feiertag : **Lohnausfallprinzip** (décision M6, 17.11, 15:13Z) — le jour est payé ce que la personne aurait touché ce jour-là : les heures que l'app compte pour SON jour d'absence (`stundenProTag`, son Soll/Tag) à SON taux. C'est pourquoi le montant du mois ne change pas. Vaut pour tout contrat, Minijob compris.
Ne bouge pas : un Vollzeit (son férié était déjà un Feiertag), un congé sans férié, un férié de week-end, un Teilzeit sans congé (toujours rien ce jour-là).
Retour en arrière : supprimer l'entrée. L'effet est immédiat ; un mois clos garde ses valeurs.
