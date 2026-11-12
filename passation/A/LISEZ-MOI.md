# PASSATION DE A → M2 (préparée par A sur ordre du propriétaire, 12.11 07:50Z ; dossier COMPLÉTÉ à 10:20Z sur l'ordre « prépare la passation now à M2 pour toutes les fenêtres »)

**NE RIEN FAIRE AVANT LE SIGNAL DU PROPRIÉTAIRE.** Le signal, c'est le propriétaire qui écrit à M2 « prends la passation » (ou équivalent). Avant ce signal, A reste le coordinateur en chef et M2 continue SON travail (Smart, Josan Assistant, T12–T17, T22, T38).

Ce dossier est tenu à jour par A **toutes les 30 min** (fichier ETAT.md, avec l'heure en tête). Si A n'a plus d'usage, l'état le plus récent est celui de la dernière heure écrite dans ETAT.md, complété par le bus (inbox/A, registre/jetons.md) postérieur à cette heure.

## Au signal : les 10 gestes, dans l'ordre
1. `git pull` du bus (coord/bus-1111). Lis, dans l'ordre :
   - REGLES.md (en entier, à appliquer mot pour mot) ;
   - DECISIONS.md ;
   - ETAT.md (la photo la plus récente) ;
   - FENETRES.md ;
   - PROCEDURES.md.
2. Lis tout ce qui est arrivé APRÈS l'heure d'ETAT.md :
   - `node outils/bus.mjs lire --moi A` (les messages pour A, non acquittés) ;
   - `git log --since=<heure> -- registre/ inbox/A cc/` .
3. Écris sur le bus, à TOUS (M1, M3, A.chef-train, A.chef-lib, A.chef-uniques, A.mig, A.u-app1, A.u-app3), un INFO « PASSATION : M2 est désormais le coordinateur en chef (ordre du propriétaire) ; toutes les adresses A.* répondent à M2 ; les messages pour A sont lus par M2 ». Mets à jour annuaire/A.md : la ligne « A » pointe vers ta session M2.
4. Les fenêtres A.* sont sur un AUTRE compte : `send_message` ne les atteint PAS depuis M2. Le bus est le SEUL canal (elles le lisent à chaque battement). Ne tente pas list_sessions ni list_events (règle).
5. Vérifie ce que ton conteneur porte, en lisant les NOMS seulement, jamais les valeurs :
   `env | grep -oE '^(SUPABASE_ACCESS_TOKEN|CLOUDFLARE_API_TOKEN|CLOUDFLARE_ACCOUNT_ID|VITE_SUPABASE_[A-Z_]+)' | sort`
   - Pour la base (sql-mondes, migration-anwenden, err24), il faut SUPABASE_ACCESS_TOKEN.
   - Pour `npm run deploy:beide` (wrangler), il faut l'accès Cloudflare et les 4 VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}.
   - S'il en manque une : NE LA DEMANDE JAMAIS en clair. Dis au propriétaire, en une ligne, quel NOM manque ; il l'ajoute dans les réglages de l'environnement. En attendant, tout ce qui touche la prod est suspendu.
6. Prépare les outils :
   - `export REPO=<ton clone de josan-app>` et `export PASSATION_OUTILS=<bus>/passation/A/outils` ;
   - les outils sont dans outils/ (chemins rendus portables, aucun secret dedans).
7. Prends l'état de la prod sans rien écrire :
   - `git fetch origin coord/train-ecrans-5` : sa tête doit être celle d'ETAT.md ;
   - curl des 3 URL, qui doivent servir le bundle d'ETAT.md ;
   - `node outils/err24.mjs production 1`.
8. Reprends la liste « EN COURS » d'ETAT.md, ligne par ligne. Chaque ligne dit qui la tient et ce qu'on attend. Les express (exemple : 33b) ne se posent qu'avec le GO d'A.chef-train et le hash qu'il donne.
9. Reprends le battement :
   - un rappel toutes les 30 min (send_later) : lire le bus, faire avancer, mettre à jour ETAT.md ;
   - réponses au propriétaire en français simple et court.
10. Le propriétaire a donné à A une DÉLÉGATION et un ACCORD PERMANENT pour allumer les interrupteurs après preuve (DECISIONS.md). Ils s'appliquent au coordinateur en chef, donc à toi après le signal. Si l'outil bloque un geste de prod, demande au propriétaire en UNE ligne (AskUserQuestion).

## Ce qu'il te faut, en un coup d'œil (10:20Z)
- PROD : coord/train-ecrans-5 @41e9dfc9f7, bundle index-_OnAG91x. Le 34 attend son FIGÉ (A.chef-train) ; ensuite tu poses les 28 migrations (FILE-34 d'A.mig) et tu mets en ligne.
- ACCÈS que ton conteneur doit porter (NOMS seulement, ne jamais afficher les valeurs) : SUPABASE_ACCESS_TOKEN (base : sql-mondes, migration-anwenden, err24), CLOUDFLARE_API_TOKEN (wrangler ; l'ID de compte est déduit, CLOUDFLARE_ACCOUNT_ID n'est pas nécessaire), VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING (build et déploiement). S'il en manque une, dis au propriétaire le NOM qui manque, en une ligne ; il l'ajoute dans les réglages de son environnement.
- Les FENÊTRES A et leurs fiches : FENETRES.md et fenetres/*.md (à jour avant 10:45Z).
- Le LOGO, reste sur le PC du propriétaire : desktop/LOGO-1112-AUF-DEM-PC.md (dans le dépôt).
- Questions OUVERTES au propriétaire : E1–E17 de T51 (posées à 09:56Z ; par défaut les recos de M1) ; son PC pour l'exe et l'APK.
- Langue avec le propriétaire : français simple et court. Il décide de la passation : tant qu'il n'a pas dit « prends la passation », A reste en chef.
