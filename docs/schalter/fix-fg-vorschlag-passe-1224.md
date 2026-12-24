# fix:fg_vorschlag_passe_1224 — « nichts mehr offen » : une cloche par personne et par passe (24.12.2026)

**Clé** : `read_from["fix:fg_vorschlag_passe_1224"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration.

**Profil** : Fahrgemeinschaft et Einsatzleitung (`FG_VORSCHLAG_EMPFAENGER`), les deux qui reçoivent déjà cette cloche.

**Le défaut** : un recalcul qui vide dix Baustellen sonne dix fois « Fahrgemeinschaft: … — nichts mehr offen » chez chacun.

**Clé allumée** : la cloche « Fahrgemeinschaft möglich » de chaque Baustelle vidée part tout de suite. Les fins de la même passe s'assemblent ; quatre secondes après la dernière, une seule cloche les nomme toutes avec leurs jours. Une Baustelle qui retrouve une proposition pendant la passe n'est pas nommée.

**Limite** : l'app fermée pendant ces quatre secondes n'envoie pas cet avis (« info »). La liste des Vorschläge est déjà écrite.

**Rückweg** : « aus » ou absente → une cloche par Baustelle et par jour, comme hier.

**Empfehlung: an**

**Bancs** : `src/modules/fahrgemeinschaft/__tests__/vorschlag-passe-1224.test.js`.
