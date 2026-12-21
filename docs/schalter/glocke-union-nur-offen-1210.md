# glocke:union_nur_offen_1210 (client, read_from)

**Quoi.** L'Administrator (droit `sonder.alle_postfaecher`) lisait le Postfach général (`glocke_meldungen` sans filtre,
≈ 1,5 Mo mesuré en prod le 10.12) dans l'en-tête de chaque écran, cloche fermée, à chaque relecture (20 s, temps réel).
Regroupée avec les sentinelles du même tour, cette lecture leur imposait aussi la lecture totale.
Sous la clé : l'union n'est lue qu'à l'ouverture du panneau de la cloche. Cloche fermée, rien ne change à l'écran
(`liste` = null, boîte = la sienne ; `boxen` ne sert qu'au panneau ouvert).

**Allumage.** `update app_config set value = value || jsonb_build_object('glocke:union_nur_offen_1210','an') where key='read_from';`
**Retour.** `... jsonb_build_object('glocke:union_nur_offen_1210','aus') ...`
**Paie.** Aucun calcul touché (client, lecture de la cloche seulement).
**Banc.** `src/modules/notifications/__tests__/glocke-union-nur-offen-1210.test.js` (AUS = avant ; AN fermé = pas de lecture ; AN ouvert = lecture).
