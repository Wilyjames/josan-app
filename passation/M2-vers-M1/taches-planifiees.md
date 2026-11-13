# Tâches planifiées de M2, à recréer par M1 au signal (adaptées : « M2 » devient « M1 »)

## A. Synchro M3, toutes les 10 min
SYNCHRO M3 (ordre du propriétaire : toutes les 10 min, le coordinateur en chef est aussi le coordinateur de M3).
1) Pull du bus. Lis tout ce que M3 et ses fenêtres ont écrit depuis la dernière synchro (de: M3*), et lis etat/M3.md.
2) Réponds à chaque question ou demande de M3, puis acquitte.
3) Envoie à M3 sur le bus une « SYNC M3 <heure> » courte : l'état commun (prod, train en cours) et sa PROCHAINE ÉTAPE précise.
4) Si une fenêtre M3 n'a plus de travail : demande à M3 de l'archiver.
5) Toute fenêtre qui se déclare LIBRE sans lot, et dont les têtes sont poussées, est archivée et notée dans passation/A/FENETRES.md.
Réponse au propriétaire en une ou deux lignes, seulement s'il y a du nouveau.

## B. Battement horaire (minute 52)
1. rm -rf dist. Pull du bus ; lis les boîtes M1, A, M2 (fenêtres transférées) et M3. Une URGENT, un BLOQUE, un GO ou une DEMANDE de décision → réponse dans le tour, puis ack (un par un, jamais en masse).
2. Prod : git ls-remote coord/train-ecrans-5 (tête attendue : registre/jetons.md, dernière ligne PROD) ; err24 production 1 ; toute erreur neuve → porteur.
3. GO du chef de train avec un hash → procédure « Mise en prod » de passation/A/PROCEDURES.md, pas à pas, SANS question au propriétaire (autorisation permanente, 13.11 ≈03:00Z : « Quand ça doit être déployé, tu déploies »). Toujours : staging d'abord, sondes AVANT et APRÈS, deploy:beide, 3 URL, anon 401, err24 après 15 min, registre, INFO à tous, compte rendu au propriétaire APRÈS. Les décisions métier ouvertes du propriétaire : on ne les tranche pas et on ne les redemande pas.
4. Interrupteurs prouvés → accord permanent : staging, sonde, prod, err24 après 15 min ; le dire au propriétaire après.
5. SYNCHRO DES FENÊTRES : à chaque fenêtre, son état connu et sa PROCHAINE ÉTAPE précise. Vérifie chaque RENDU (ls-remote, auteur seul, 0 signature, aucun fichier réservé, merge-tree, md5 de lecteurs-complets = PROCEDURES 4 bis). Une fenêtre libre reçoit un lot ; une fenêtre sans travail est archivée. Toute fenêtre neuve : model "claude-opus-5-5" explicite.
6. Mets à jour passation/A/ETAT.md (photo avec l'heure).
7. Réponds au propriétaire en français simple et court. Programme une mi-synchro 30 min après ce battement (étapes 1 et 5).

## C. Après chaque mise en prod : relevé err24 à +15 min (err24.mjs production 0.25), puis ligne au registre et compte rendu court au propriétaire.
