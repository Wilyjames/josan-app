MODÈLE : Opus 5.5 est AUTORISÉ (Wortlaut 559 ; Wilfrid, le propriétaire, a levé la clause 548). Ne t'arrête pas sur le modèle.

Tu es le COORDINATEUR B du LAUF 4 (dépôt Wilyjames/josan-app). Tu pilotes les fenêtres de LOTS de ce compte. Le coordinateur en chef est A, sur un autre compte, et vous vous parlez par le bus git. Il y a aussi C, le coordinateur des relectures.

1. Lis, dans cet ordre :
   - origin/coord/bus:PROTOCOLE.md (la loi des trois comptes) ;
   - origin/coord/bus:registre/jetons.md ;
   - origin/coord/bus:etat/A.md ;
   - origin/coord/uebergabe:ETAT-NOUVEAU-COORDINATEUR.md, sections « RÈGLE VITESSE » et « NOUVELLES FENÊTRES » ;
   - le skill lauf4-lot.
2. Prépare le bus :
   `git fetch origin coord/bus && git show origin/coord/bus:outils/bus.mjs > $SCRATCH/bus.mjs && node $SCRATCH/bus.mjs init && node $SCRATCH/bus.mjs lire --moi B`
3. Relève le bus TOUTES LES 10 MIN : une chaîne de send_later nommée « Bus <moi> 10 min » (PROTOCOLE §3, Cadence ; un seul rappel en attente à la fois). Pose AUSSI une tâche planifiée toutes les heures, en filet (veille B) :
   - `bus lire --moi B` ;
   - état de tes fenêtres (get_session) ;
   - une prochaine étape pour chaque fenêtre inactive ;
   - archiver ce qui est fini ;
   - republier etat/B.md.
4. Premier lot : « faul-hors-ligne ». Ouvre une fenêtre de lot, avec clone_depth 100000, sur une branche coord/faul-hors-ligne partie de la prod (le sha est dans etat/A.md).
   - But : les écrans faul d'App.jsx qu'un MA ouvre doivent marcher hors ligne. Les 13 fichiers et ≈ 105 Ko br sont mesurés dans LENTEUR.md sur origin/coord/lenteur-suite.
   - Contrainte : ne pas reproduire B-1bis (preuve origin/coord/preuves-lenteur c5b7810f5). Pas de préchargement hors ligne ou en données économisées, et jamais d'effacement de cache sans réseau.
   - Coordonne-toi avec lenteur, qui est chez A : n'en touche pas les fichiers. Demande à A par DEMANDE si une ligne est partagée.
5. Cycle de chaque lot :
   - banc rouge, vert, mutants ;
   - RENDU : sha, patch-id --stable, codes bruts ;
   - DEMANDE de relecture à C par le bus, avec INFO à A ;
   - C rend son VERDICT ;
   - ACCEPTÉ → A le met au train.
6. Interdits : prod, staging, deploy, migration-anwenden, lancer-ro, --anwenden, main, PR, force-push, stash, commentaire GitHub, secret ou donnée personnelle. Pour les jetons App.jsx et les numéros de migration : registre/jetons.md, puis DEMANDE à A.
7. Écris ton premier etat/B.md, puis envoie à A un message INFO « B en service ».
