# fix:planspiel_seit_blick_echt_1221

**Clé** : `read_from["fix:planspiel_seit_blick_echt_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture en base, aucune lecture de plus.
**Profil** : tout profil qui ouvre le Planspiel avec le journal « Seit deinem letzten Blick » (planspiel:seit_blick_1218 AN) — Geschäftsführung, Administrator, Büro. Lohn : rien ne change (lesen/fil.js retire toujours la paie).
**Rückweg** : clé absente, illisible ou ≠ "an" → `filLesen` réécrit « zuletzt gesehen » à chaque relecture comme hier ; refermer le journal ne retient rien de plus. SQL : `update public.app_config set value = value - 'fix:planspiel_seit_blick_echt_1221' where key = 'read_from';`

**Pourquoi** : capture du Chef (21.12) « Seit deinem letzten Blick : 0 Ereignisse » ; diagnostic C2-SINN, base prod lue : la lecture du journal marche, mais `host/seitHost.jsx` réécrivait « zuletzt gesehen » (localStorage de ce poste) à CHAQUE relecture du pouls tant que la ville était à l'écran. Le « dernier regard » datait donc de quelques secondes : le compte était presque toujours 0, même avec des dizaines d'entrées par jour (835 entrées métier sur 7 jours en prod).

**Ce que la clé fait** (`host/seitHost.jsx`) :
- le pouls ne réécrit plus « zuletzt gesehen » : le compte monte avec ce qui arrive depuis le dernier VRAI regard, et un rechargement de la page repart de ce regard ;
- le vrai regard = refermer le journal après l'avoir ouvert (ou quitter la page journal ouvert) : tout ce qui était lu devient « vu » (ids gardés, la marge de relecture de 2 min ne les ramène pas), « zuletzt gesehen » = l'heure de la dernière lecture réussie, le compte affiché repart à 0 aussitôt ;
- hors « Jetzt » (Zeitregler) : rien n'est « vu », comme avant ; la première fois sur un poste : le fil commence à minuit (Berlin), comme avant ; au plus 200 entrées (« nur die neuesten »), comme avant.
Rien n'est envoyé : tout reste sur ce poste.

**Fichiers** : `src/modules/planspiel1215/host/seitHost.jsx`. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/planspiel1215/host/__tests__/seit-blick-echt-1221.test.jsx` (UTC et Europe/Berlin) : AUS = le pouls réécrit (le 0 du Chef reproduit) ; AN = le pouls n'écrit rien, le compte monte (2 puis 3), rechargement → même départ ; ouvrir puis refermer le journal → compte 0, puis remonte (marge sans doublon) ; hors « Jetzt » rien.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an.**
