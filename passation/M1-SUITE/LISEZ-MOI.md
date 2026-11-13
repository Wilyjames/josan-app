# ÜBERGABE M1 → SUCCESSEUR (préparée le 13.11 à 13:40Z, sur ordre du propriétaire)

**NE RIEN FAIRE AVANT LE SIGNAL DU PROPRIÉTAIRE.** Le signal : le propriétaire écrit au successeur « prends la passation de M1 » (ou équivalent). Avant ce signal, M1 (session_013TyqLGhyv2URcc4LXyK47r) reste le coordinateur en chef.
Ce dossier est mis à jour par M1 à chaque événement important (fichier ETAT.md, avec l'heure en tête). Si M1 n'a plus d'usage, l'état le plus récent est ETAT.md + le bus postérieur à son heure (`node outils/bus.mjs lire --moi M1`).

## Pourquoi
Le compte M1 est en « allowed_warning » sur 7 jours (constaté à 12:55Z sur plusieurs fenêtres ; des tours sont servis par un modèle de secours). Toutes les fenêtres M1.* et M2.* (relève) sont sur le compte M1 : elles s'arrêteront avec lui.

## Au signal : les gestes, dans l'ordre
1. `git pull` du bus (branche coord/bus-1111). Lis dans l'ordre :
   - passation/A/REGLES.md, passation/A/DECISIONS.md (lignes du 13.11 en dernier), passation/A/PROCEDURES.md, passation/A/TRAIN37-COMMUN.md ;
   - ce dossier : ETAT.md, FENETRES.md, puis fenetres/<adresse>.md de chaque fenêtre.
2. Lis tout ce qui est arrivé après l'heure d'ETAT.md : `BUS_DIR=<bus> node outils/bus.mjs lire --moi M1`.
3. Écris sur le bus, à TOUS, un INFO « PASSATION : <toi> est le coordinateur en chef à la place de M1 (ordre du propriétaire) ; toutes les adresses qui répondaient à M1 répondent à <toi> ».
4. Si tes sessions sont sur un AUTRE compte que celui des fenêtres : send_message ne les atteint pas, le bus est le SEUL canal. Si une fenêtre s'arrête (usage épuisé), RECRÉE-la dans ton compte avec le modèle claude-opus-5-5 nommé explicitement, à partir du « PROMPT DE RELANCE » de sa fiche.
5. Vérifie les NOMS des variables (jamais les valeurs) : SUPABASE_ACCESS_TOKEN, CLOUDFLARE_API_TOKEN, VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}. S'il en manque une : dis au propriétaire, en une ligne, quel NOM manque. Tout ce qui touche la prod est suspendu en attendant.
6. Prends l'état de la prod sans rien écrire : `git ls-remote origin coord/train-ecrans-5` (attendu 5e92b454df… tant que le 37 n'est pas posé), curl josan-cockpit.de (bundle index-OgM5kDJN.js), err24.
7. Reprends ETAT.md, section « EN COURS », dans l'ordre.

## Règles permanentes (verbatim, propriétaire)
pas de secret ni de jeton dans un commit ou un message ; pas d'identifiant de modèle dans un commit ; pas de nom de personne ni de donnée de paie dans le dépôt ; pas de PR, pas de git stash, aucun force-push, on ne touche pas à main, pas de commentaire GitHub ; jamais de DELETE en prod ; aucun droit d'accès retiré sans interrupteur AUS ; toute correction de paie passe par l'app, jamais par SQL ; personne n'ouvre l'app du staging ni de la prod, local seulement (vite + Playwright) ; ne réécris jamais une migration posée, ni ORAKEL-*.json, ni WELT-DUMP.json ; ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep ; on ne monte jamais une borne de banc ; rm avec un chemin variable s'écrit "${S:?}/…".

## Règles d'exécution (M1, 13.11)
- Seul le chef de train régénère BEWEIS, drehbuch, gate-sweep (kette.sh).
- 030100 reste hors prod.
- Aucun banc navigateur hors nav37, nav37b (nav37c est mort, archivé).
- 2e incident navigateur d'une fenêtre = arrêt de la fenêtre.
- Aucun banc rouge n'entre en prod ; on ne saute ni ne désactive jamais un banc.
- Un rouge préexistant n'est accepté que s'il est rouge, avec le même message, sur la prod TELLE QUELLE (5e92b454df). Un rouge « latent » révélé par une régénération n'est PAS accepté (décision 13:38Z sur kontrollen ②bis).
- E6/E9 : aucune clé josan.* ou smart.* allumée sans banc de rendu nav vert ; un rouge d'affichage d'une clé allumée = on l'éteint.
- E8 : `date -u` avant d'écrire une heure.
- E10 : après une panne, vérifier les updated_at de toutes les fenêtres (list_sessions) — une fenêtre IDLE avec un travail en cours est endormie : la réveiller (c'est arrivé à chef-37 de 11:21 à 12:01Z).
- src/lib, App.jsx, styles.js, roles.js : un JETON par fichier, donné par le coordinateur ; src/lib relu par M2.s-lib37 (OUI requis) ; remplacements seulement, 0 ligne insérée (le nombre de lignes reste identique).
- Une écriture app_config en prod (UPDATE) est bloquée par le classifieur sans accord explicite du propriétaire dans la conversation : lui demander une phrase claire (ex. « OK éteins arbzg »).
- Le propriétaire veut : tout corrigé, tout en prod, tout allumé ; réponses en français simple et court ; on tranche selon sa recommandation sans lui demander (sauf écritures prod bloquées par le classifieur, et OK visuel de josan.vorwarnen).
