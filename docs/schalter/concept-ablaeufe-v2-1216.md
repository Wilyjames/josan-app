# concept:ablaeufe_v2_1216

**Clé** : `read_from["concept:ablaeufe_v2_1216"]` = "an". La clé est AUS par défaut, et elle n'existe que côté client.
Retour en arrière : clé absente ou différente de "an" → le Planspiel lit la v2 d'aujourd'hui (`profilVerteilungV2.json`) à l'octet. Le banc ⑤ compare la sortie complète de `quellenFuer` avec et sans la clé.
La clé n'a d'effet que là où `concept:planspiel_1215` est « an », puisque sans Planspiel aucun lecteur ne tourne.

**Pourquoi** : la Chefin a constaté le 16.12.2026 que les Abläufe posent problème, puis a demandé (REPRISE, 3e message) qu'ils viennent **seulement du code réel** et que le responsable de chaque Schritt soit un **profil**, jamais une personne. Catalogue : `docs/ablaeufe-1216/CATALOGUE-CODE.md` ; audit : `docs/ablaeufe-1216/AUDIT.md`.

**Ce que fait la clé** : `quellenFuer` (`src/modules/planspiel1215/host/quellenLeser.js`) donne aux lecteurs du Planspiel le catalogue tiré du code (`src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json`) à la place de la v2. Les lecteurs concernés sont Abläufe, Läuft, Geschichten et Fiche. Les écrans restent ceux du Planspiel, sans aucun écran nouveau.
- 135 Abläufe, 455 Schritte : un Schritt = une fonction qui écrit (fichier:ligne) atteinte depuis un écran (fichier:ligne). Rien hors de l'app.
- Chaque Schritt porte un profil : celui dont le droit permet le geste dans le code (ligne du droit citée), plus « peut aussi » pour les autres profils qui ont le même droit. « jedes » = un droit que tous les profils portent (chacun pour soi, distribué à personne).
- Chaque profil reçoit ses Schritte dans son Mein Zwilling, quel que soit le compte qui le tient, sans doublon.
- Lohn : titre seul, sans geste, gris, jamais joué. Aucun nom, aucun compte.
- Les signaux ne sont pas dans ce catalogue : ils appartiennent à la session SIGNALE.

**Ce que la clé ne fait PAS** : elle n'écrit rien au serveur, ne change ni les Glocken réelles, ni les tâches planifiées, ni le moteur, et n'ajoute **aucune lecture** (fichier statique, sans requête, sans intervalle, sans RPC — banc ⑤). Aucune résolution par comptes.

**Fichiers générés** (on ne les modifie jamais à la main) : `node scripts/ablaeufe-1216/code-scannen.mjs` parcourt `src/` (jamais un fichier de paie) et `supabase/migrations` (pour savoir quelles RPC écrivent). `--check` vérifie qu'ils sont à jour.

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/ablaeufe-v2-1216.test.js`, en `TZ=UTC` et en `TZ=Europe/Berlin`.
