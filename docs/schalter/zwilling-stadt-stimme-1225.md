# `zwilling:stadt_stimme_1225` — Digitaler Zwilling : parler à Wily, et il répond à voix haute

**Clé** : `read_from["zwilling:stadt_stimme_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.

**Pourquoi** : ordre du Chef, 25.12. : dans la ville, parler à Wily, voir le texte arriver, lire et entendre la réponse. 26.12. : la même oreille que Wily dans l'app, sans rien télécharger avant d'écouter.

| Avant | AN |
|---|---|
| le micro de la ville écoute avec le navigateur : le son part chez Google ou Microsoft, et rien ne marche sur l'iPhone installé ni dans Firefox | la même oreille que Wily : notre serveur d'abord (`josan:ohr_server_1225`, avec l'accord de la personne), l'appareil ensuite |
| un micro au téléphone et dans la recherche seulement | un micro dans chaque champ de Wily, au bureau et au téléphone |
| la réponse est seulement écrite | demandée à la voix, la réponse est aussi dite ; un bouton la lit ou l'arrête, pour toute réponse |
| une question que la ville ne connaît pas ouvre l'écran « Wily » ; elle y attend dans le champ, pas envoyée | la fenêtre « Wily » s'ouvre par-dessus la ville, pose la question et répond (écrit, et dit si la question a été dite) ; la ville reste là |
| « Zeig mir den Fuhrpark » dans le champ de Wily ouvre l'app | la ville va elle-même au bâtiment |
| un mot douteux part tel quel | deux lectures possibles : « Meinst du …? », deux phrases à toucher |

Un deuxième appui sur le micro : « fini de parler ». Fermer la fenêtre, quitter la ville ou reprendre la parole coupe la voix. Appareil trop ancien : pas de micro, la lecture reste. La ville sans la page du 25.12. : rien ne change.

Première fois : l'app pose la même question que le micro de Wily (« Erlauben », « Nur auf diesem Gerät », « Nicht jetzt ») ; répondue une fois, dans la ville ou chez Wily, elle vaut aux deux endroits. Avec « Erlauben », **rien ne se charge avant d'écouter**. Le modèle allemand (52 Mo, une fois) ne se charge que si la personne choisit « Nur auf diesem Gerät », s'il n'y a pas de réseau, ou si `josan:ohr_server_1225` est éteinte. Déjà sur l'appareil, il écoute avec le serveur, comme chez Wily. Si le serveur refuse ou tombe deux fois de suite, l'appareil prend la suite pendant 1 à 10 minutes, comme chez Wily. Le navigateur demande le micro, comme avant.

La fenêtre « Wily » par-dessus la ville demande aussi `josan:wily_plattform_1224` et le droit à l'écran « Wily » ; sinon : l'écran « Wily », comme avant.

Fichiers : `src/modules/wilyPlattform1224/stadtFrage.js`, `src/modules/planspielFassung/stadtStimme/`, `src/modules/planspielFassung/host/Host.jsx` ; dans la page : `seite/stimme.js`, `seite/stil-zze-stimme.css`, `seite/ruhe-telefon.js`, `seite/dossier-telefon.js`.

**Rückweg** : `update public.app_config set value = value - 'zwilling:stadt_stimme_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/stadt-stimme.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
