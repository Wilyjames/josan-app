# zwilling:fenster_server_1223 (AUS)

**Ce que ça change.** Quatre gestes que l'app ne savait faire qu'avec une fenêtre ouverte passent au serveur. Il regarde toutes les 15 minutes, de 5 h à 22 h.

| Geste | Quand | Qui décide |
|---|---|---|
| Archiver un fil de messages d'une Abteilung | le bureau a répondu en dernier, il y a plus de 30 jours | personne : 24 h pour s'opposer. Rien n'est effacé, un nouveau message rouvre le fil |
| Archiver des Baustellen finies | aucun jour planifié depuis 60 jours, aucun à venir | une personne : une seule question pour toutes (25 au plus). Un Nein vaut 180 jours |
| Relancer une Tankanfrage sans réponse | 48 heures ouvrées sans réponse | personne, comme au lot 1. Il faut aussi `zwilling:plafonds_1223` |
| Une Baustelle touche deux Akten | dans le plan de la semaine passée, en cours ou à venir | la Projektleitung reçoit une cloche et choisit. Choisie, la cloche part |

**Sécurité.** Juste avant d'écrire, le serveur relit le fait, ligne verrouillée. S'il a changé, il n'écrit rien et ferme l'ordre en disant pourquoi. Une source illisible : il ne juge rien et la nomme.
**Droits.** Archiver une Baustelle demande le droit d'écrire le Plan ou la Verwaltung. Aucun droit ne change.
**Migrations.** `20261223158300`, puis `20261223158400`. Inverses dans l'ordre contraire.
**Allumer.** Poser les deux, puis mettre la clé sur `an`. Contrôle : `select public.zwilling_fenster_lauf(now());` rend `{"lauf":"aus"}` tant que la clé est éteinte.
**Éteindre.** La clé sur `aus` : plus rien de neuf, les cloches des Akten partent. Les ordres en cours restent à décider à la main.
**Au premier passage.** Au plus 50 fils par quart d'heure, et une seule question pour les Baustellen.
**Banc.** `npx vitest run --config src/__tests__/c2-plafonds-1223/epreuve.config.js fenster-server`
**Pas essayé.** pg_cron, la vraie base, l'écran dans un navigateur.
