# lohn:azk_abbau_monatsende_1224 — le Lohnmanager règle quand l'AZK-Abbau est proposé

**Clé** : `read_from["lohn:azk_abbau_monatsende_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration. L'edge `lohnkosten-rechnen` lit la même règle : redéployer son paquet.

**Profil** : qui peut écrire dans la paie règle (Lohnbuchhaltung) ; les autres profils de la paie lisent. Aucun droit changé.

**La parole du Chef** (24.12.2026) : « non l azk c est le lohnmanager qui le einstellen ». L'app n'attend donc pas d'elle-même.

**Ce que fait la clé** : l'écran « AZK-Einstellungen » reçoit « Vorschlag AZK-Abbau », pour tous ou par personne, à partir d'un mois :
- « sofort, auch im laufenden Monat » : comme avant, et c'est aussi la règle sans réglage ;
- « erst am Monatsende » : un mois qui court ne propose rien, la proposition arrive le 1er du mois suivant ;
- « kein Vorschlag, nur von Hand » : l'app ne propose jamais rien.

**Ce qui ne change pas** : une décision prise à la main vaut tout de suite. La sortie d'une personne paie son compte comme avant. Un mois clos refuse un réglage.

**Rückweg** : « aus » ou absente → comme avant, le champ disparaît.

**Empfehlung : an.**

**Banc** : `src/modules/lohn/__tests__/azk-abbau-monatsende-1224.test.js` (montants à la main).
