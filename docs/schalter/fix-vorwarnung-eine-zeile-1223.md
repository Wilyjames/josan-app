# fix:vorwarnung_eine_zeile_1223 — un cas et son préavis ne comptent plus pour deux

**Clé** : `read_from["fix:vorwarnung_eine_zeile_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : tous ceux qui voient la file du Zwilling. Aucun droit changé.

**Le défaut** (trouvé par Z4) : pour un manque dont la Frist tombe aujourd'hui ou demain, le serveur pose un préavis à côté du cas. Les deux comptaient. Et les préavis partaient sans attendre que les cas soient publiés : partis avant, ils n'en trouvaient aucun. Le nombre dépendait du réseau.
Enregistré dans l'app montée : direction, préavis à 1,94 s, cas à 1,98 s ; Einsatzleitung, cas à 1,76 s, préavis à 1,81 s.

**Ce que fait la clé**
- Les préavis partent après la première publication réussie des cas. L'écran ne les attend pas. Une publication tombée est refaite après une minute. Si personne ne publie, ils partent après 30 s.
- Dans la file, le cas garde seul sa ligne, avec « Frist heute » ou « Frist morgen » et la date, au moins orange. Un préavis dont le cas n'est pas visible pour ce profil garde sa ligne.
- Le serveur garde ses préavis ; aucune cloche n'est touchée.

- Le menu recompte quand la file du serveur change (`zustandVersionMenue`). Cette part demande une ligne dans `App.jsx`, livrée à part (`Z5-menu-z4.diff`) ; sans elle, les nombres du menu peuvent rester en retard.

**Mesuré** (app montée avec la ligne du menu, base inventée, 15 profils du bureau, les deux ordres forcés, `scripts/c2-vitesse/vorwarnung-zaehlen.mjs`)
- AUS : 11 profils sur 15 voient un nombre qui dépend de l'ordre ; Einsatzleitung, « Offene Aufgaben » 7 ou 9.
- AN : même nombre dans les deux ordres pour les 15 ; Einsatzleitung 7. Au serveur, tous les préavis existent dans les deux ordres (6 ; AUS, 4 ou 6).
- L'écran « Entscheidungen » n'a pas été ouvert : il lit la même file (`entscheidungenFuer`).

**Pas essayé** : vraie base, vrai canal en direct.

**Rückweg** : « aus » ou absente → l'app d'hier au chargement suivant.

**Empfehlung: an**

**Bancs** : `src/modules/zwillingZustand/__tests__/vorwarnung-eine-zeile-1223.test.js`.
