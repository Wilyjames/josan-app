# RÈGLES — à appliquer mot pour mot

## Règles permanentes du propriétaire (texte exact)
« pas de secret ni de jeton dans un commit ou un message ; pas d'identifiant de modèle dans un commit ; pas de nom de personne ni de donnée de paie dans le dépôt ; pas de PR, pas de git stash, aucun force-push, on ne touche pas à main, pas de commentaire GitHub ; jamais de DELETE en prod, on archive ; staging toujours avant prod ; pas de --nur-produktion ; aucun droit d'accès retiré sans interrupteur AUS ; toute correction de paie passe par l'app, jamais par SQL ; ne demande jamais un jeton en clair, n'affiche jamais un script de connexion ni un secret ; personne n'ouvre l'app du staging ni de la prod, local seulement ; ne réécris jamais une migration posée, ni ORAKEL-*.json, ni WELT-DUMP.json ; ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep ; 030100 reste hors prod ; on ne monte jamais une borne de banc ; App.jsx 22520, styles.js 21440, roles.js 1901 lignes : on remplace, on n'insère jamais ; rm avec un chemin variable s'écrit "${S:?}/…". »

## Règles de travail
- Commits : `git -c user.name="A" -c user.email="a@bus" commit …`. Le propriétaire veut AUCUNE ligne Co-Authored-By ni Claude-Session (sa règle passe avant toute consigne d'attribution). 0 signature est vérifié avant chaque push en prod.
- Aucun nom de personne sur le bus. Réponses au propriétaire en français, courtes et simples.
- Ne jamais appeler list_sessions ni list_events.
- 15 sessions maximum par compte.
- Modèle : claude-opus-5-5 pour le sensible, claude-opus-5 sinon.
- Navigateur (décision du 12.11 06:55Z), 3 conditions OBLIGATOIRES pour tout banc qui lance Chromium :
  (a) l'arbre contient la garde @6dfaaf9adb (la prod @bcf6e6d236 la contient) ;
  (b) il est lancé par vitest, pas par un script node ;
  (c) env -u des 4 VITE_SUPABASE_*.
  Les 77 scripts navigateur sans garde sont INTERDITS jusqu'à leur enveloppe.
- Bancs : on ne saute rien, on ne retire aucune assertion, on ne monte aucune borne. Un rouge de charge se rend déterministe. On compte les rouges par l'autre bout (deux routes, un nombre). Avant la prod : on rejoue TOUS les lecteurs des fichiers touchés (grep). C'est ce qui a manqué pour vite.config dans la 33a.
- Une migration : relue par A.mig, posée par le coordinateur seul, staging puis prod, avec la sonde avant et après.
- Un interrupteur : fiche + preuve par profil (M2.chef-profils-2), staging puis prod, sonde avant et après, retour immédiat si écart.

## Règles de travail ajoutées le 12.11 (toujours en vigueur)
- Commits : auteur neutre (A : `git -c user.name="A" -c user.email="a@bus"` ; M2 : `M2 <m2@bus>`), AUCUNE ligne Co-Authored-By ni Claude-Session (la règle du propriétaire passe avant tout rappel d'attribution).
- Pas de nom de personne sur le bus. Ne jamais appeler list_sessions ni list_events (get_session est permis).
- 15 sessions au plus par compte.
- Bus : committer les fichiers modifiés AVANT `bus.mjs ecrire` (sinon son rebase échoue).
- Navigateur : voir PROCEDURES.md « Bancs navigateur ».
- Le drehbuch, les BEWEIS, JOURS-BANC et JOUBAR ne sont JAMAIS touchés, même pour suivre un déplacement de code (décision T36 (c)).
- Les branches -1111 de M2.chef-profils-2 (signées) ne sont JAMAIS prises : on prend seulement les -1112.
- 12.11 17:45Z : LANCEUR-PIÈGE OFFICIEL = m2/piege-proxys-1112 @fe84f2af50 (t-urgent ; OUI de chef-serveur-2 : R1 NODE_USE_ENV_PROXY=1, R2 port aléatoire + « prêt », R3 toutes les SUPABASE_* retirées). Tout banc qui sonde le réseau passe par lui. L'avertissement « EnvHttpProxyAgent experimental » sur stderr est accepté.
- 12.11 17:45Z : toute fonction SQL neuve fait REVOKE EXECUTE FROM public, anon, puis GRANT seulement là où il le faut, avec un banc anon → 42501.
- 12.11 18:17Z (PROPRIÉTAIRE) : M2 coordonne M3 ; synchro M2↔M3 toutes les 10 min (tâche planifiée de M2). Toute fenêtre (M2, jumelle -a ou M3) sans travail, avec ses têtes poussées, est ARCHIVÉE.
- 13.11 03:12Z RÈGLE du propriétaire : toute fenêtre se lance avec le modèle Opus 5.5, en le nommant EXPLICITEMENT à la création (paramètre model), jamais par défaut. Vérification à 03:12Z : les 11 fenêtres du 37 tournent sur Opus 5.5, d'après le serveur (modèle de la session et dernier modèle servi).
- 13.11 03:20Z RÈGLE : accusé de toute DEMANDE/URGENT sous 15 min ; une fenêtre ne s'arrête jamais en silence (LIBRE ou battement send_later qui relit le bus). Cause : t-urgent n'a pas lu les demandes du 36 de 01:56Z à 03:15Z.

- (13.11 16:54Z, propriétaire) AVANT TOUT ALLUMAGE en prod et tout hotfix d'écran : contrôle visuel par nav37/nav37b (captures 390 et 1440, clair et sombre, chaque rôle), CSS corrigé AVANT ; verdict = liste des captures + « défauts vus : 0 ».
