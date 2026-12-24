# lohn:azk_abbau_monatsende_1224 — l'AZK-Abbau se propose quand le mois est fini

**Clé** : `read_from["lohn:azk_abbau_monatsende_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration. L'edge `lohnkosten-rechnen` lit la même règle : redéployer son paquet.

**Profil** : Lohnbuchhaltung, Geschäftsführung. Aucun droit changé.

**Le défaut** (Z4, recette du changement d'année) : tant qu'un mois court, il est toujours sous le Soll. Dès le 2 janvier, l'app proposait de vider le compte AZK des personnes en Urlaub ou malades (+240 € chacune).

**Ce que fait la clé** : pour un mois qui court ou qui vient, aucun Abbau n'est proposé. Le compte garde ses heures et l'écran dit « Der Monat läuft noch. Der Vorschlag kommt am Monatsende. » Le 1er du mois suivant, à minuit de Berlin, la proposition arrive avec toutes les absences comptées.

**Ce qui ne change pas** : une décision prise à la main vaut tout de suite. La sortie d'une personne paie son compte comme avant. Un mois fini se calcule comme avant.

**Rückweg** : « aus » ou absente → comme avant.

**Empfehlung : an** (décidé par COORD le 24.12.2026).

**Banc** : `src/modules/lohn/__tests__/azk-abbau-monatsende-1224.test.js` (montants à la main).
