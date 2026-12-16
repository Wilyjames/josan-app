# concept:ablaeufe_v2_1216

**Clé** : `read_from["concept:ablaeufe_v2_1216"]` = "an". La clé est AUS par défaut, et elle n'existe que côté client.
Retour en arrière : clé absente ou différente de "an" → le Planspiel lit la v2 d'aujourd'hui (`profilVerteilungV2.json`) à l'octet. Le banc ③ compare la sortie complète de `quellenFuer` avec et sans la clé.
La clé n'a d'effet que là où `concept:planspiel_1215` est « an », puisque sans Planspiel aucun lecteur ne tourne.

**Pourquoi** : la Chefin a constaté le 16.12.2026 que les Abläufe et les signaux posent problème. Il en faut plus, mieux découpés, mieux partagés par profil. Toute l'app doit s'y retrouver, et rien de ce qui se fait hors de l'app. Audit et proposition : `docs/ablaeufe-1216/AUDIT.md`, `docs/ablaeufe-1216/PROPOSITION.md`.

**Ce que fait la clé** : `quellenFuer` (`src/modules/planspiel1215/host/quellenLeser.js`) donne aux lecteurs du Planspiel le catalogue v2-1216 (`src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json`) à la place de la v2. Les lecteurs concernés sont Abläufe, Signale, Läuft, Geschichten et Fiche. Les écrans restent ceux du Planspiel, sans aucun écran nouveau.
- Les 58 Abläufe et leurs 182 pas : seulement des gestes de l'app, un responsable qui a le droit d'écrire le geste (vérifié), ses comptes titulaires ou « kein Verantwortlicher », un suppléant qui a le même droit, une Frist (en Std. pour l'urgent) et un déclencheur.
- Signale : le plan des 60 signaux (qui, canal, quand, quel pas) remplace la file d'aujourd'hui. Les événements ne changent pas.
- Lohn : titre seul, gris, jamais joué. Aucun nom, aucun montant.

**Ce que la clé ne fait PAS** : elle n'écrit rien au serveur et ne change ni les Glocken réelles, ni les tâches planifiées, ni le moteur. Ces changements demandent des migrations avec REPRISE (`PROPOSITION.md` §5). Elle n'ajoute aucune lecture : le catalogue est un fichier statique, sans requête, sans intervalle et sans RPC (banc ④).

**Fichiers générés** (on ne les modifie jamais à la main) : `node scripts/ablaeufe-1216/katalog-bauen.mjs`, à partir de `scripts/ablaeufe-1216/spec.mjs` et `signale-spec.mjs`. `--check` vérifie qu'ils sont à jour.

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/ablaeufe-v2-1216.test.js`, en `TZ=UTC` et en `TZ=Europe/Berlin`.

**Une lecture de plus, seulement clé « an »** : les Träger des profils (`zwilling_traeger_lesen`, la lecture de l'écran Verteilung du Regler, garde `fix:nur_hauptprofil_1213`). C'est nécessaire pour dire quel compte porte chaque Schritt. Elle est faite une fois par ouverture du Planspiel. L'hôte retire les noms : seuls des identifiants entrent dans le calcul, et seuls des comptes sont affichés. Clé AUS : la lecture rend `null` sans aucune requête (banc ④).
