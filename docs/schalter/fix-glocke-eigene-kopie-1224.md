# fix:glocke_eigene_kopie_1224 — un avis envoyé à plusieurs services ne disparaît plus de la cloche de l'Administrator

**Clé** : `read_from["fix:glocke_eigene_kopie_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : Administrator, Geschäftsführung, Teamleitung. Aucun droit changé, aucun calcul de paie touché, aucune migration.

**Le défaut** : `glocke:noetig_1208` cache à ces trois profils les avis adressés à d'autres services. Mais les copies d'un même avis sont réunies avant ce tri. Quand la copie d'un autre service arrivait en premier, elle seule restait, puis le tri la cachait : l'avis entier manquait, même critique. L'ordre des copies envoyées ensemble dépend d'un numéro tiré au hasard. Même défaut dans `netz:signal_einmal_1204`.

**Ce que fait la clé** : quand des copies sont réunies, celle que la personne peut voir reste.

**Ce qui ne change pas** : les avis qui n'ont aucune copie pour cette personne restent cachés ; les autres profils ; tout, si `glocke:noetig_1208` est éteinte.

**Rückweg** : « aus » ou absente → la cloche d'avant.

**Empfehlung: an**

**Banc** : `src/modules/notifications/__tests__/glocke-eigene-kopie-1224.test.js`.
