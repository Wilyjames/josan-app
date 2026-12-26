# perf:buero_vorlesen_1226 — le bureau lit ses données pendant que l'app s'ouvre

**Clé** : `read_from["perf:buero_vorlesen_1226"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : tous les profils du bureau. Le téléphone du Mitarbeiter garde sa propre clé (`perf:ma_vorlesen_1223`). Aucun écran, aucun mot, aucun droit changé.

**Pourquoi** (mesuré, 400 kbit/s, 400 ms, appareil qui a déjà tout le code) : à la réouverture, 324 Ko de données seulement, mais 16,9 s jusqu'à la Lage, parce que 70 à 80 lectures se suivent en vagues.

**Ce que fait la clé** (`src/lib/vorLesen1223.js`, le mécanisme du téléphone)
- L'appareil retient les demandes de lecture du dernier démarrage de ce compte : adresse et corps, **jamais une réponse**, jamais une photo, 96 demandes au plus.
- Au démarrage suivant elles partent ensemble. Si l'app fait exactement la même demande, elle reçoit la réponse déjà partie. Sinon rien ne change.

**Ce qui protège** : une écriture, une erreur, un signal du direct, un autre canal, 15 s, une déconnexion, un autre compte → l'app redemande. Les seules écritures qui n'effacent pas tout sont celles du Zwilling que `perf:start_lesen_1223` connaît déjà (prouvées sur la base du banc). Le serveur juge les droits à chaque demande.

**Mesuré avec la clé** : pas encore

**Pas essayé** : vraie base. La toute première ouverture d'un appareil, et la deuxième, sont comme hier : il faut une ouverture pour retenir la liste.

**Rückweg** : « aus » ou absente → l'app d'hier au chargement suivant, et la liste quitte l'appareil.

**Empfehlung: an**

**Bancs** : `src/__tests__/start-ma-leicht-1223/vor-lesen.test.js`.
