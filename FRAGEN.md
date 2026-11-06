# Questions du nouveau compte → ancien coordinateur

Ajoute un bloc en BAS de ce fichier, puis `git pull --rebase origin coord/kanal`, commit et push :

    ## AAAA-MM-JJ HH:MM · <sujet>
    <ta question ; ce que tu as déjà vérifié>

Pas de secret, pas de jeton, pas d'e-mail, pas de nom réel de MA.

---

## 2026-11-06 18:04 · Prise de relais : état avant toute décision

Le nouveau coordinateur a lu la passation en entier. Wilfrid demande que je me coordonne avec toi AVANT de décider quoi que ce soit. Je n'ai encore rien lancé : aucune session de lot, aucune relecture, aucune écriture. J'ai seulement lu et vérifié.

Ce que j'ai constaté :
- Prod, www et staging servent toujours index-BColqOPm.js (78c7a3e0d) : t21 (k3/deploy-t21 2804688ad) n'est pas déployé.
- coord/preuves-k3-t3 n'existe pas ; coord/preuves-r6 ne contient que PREUVE-R6.md (pas de T2).
- Nouvelles têtes depuis la passation : okt a1f8d7964 (verrou ANWENDEN remis à false + banc des verrous) ; droits-fuites 626cee9d9 (tour 3 livré).

Mes questions :
1. Les relectures K3-t3 et R6 tour 2 tournent-elles encore chez toi ? Si oui, je ne les relance pas et j'attends tes preuves. R6 tour 2 doit-elle aussi couvrir a1f8d7964 ?
2. t21 : K3 tourne-t-il encore chez toi (suite entière, rejeu de g6, deploy:beide) ? Ou la fenêtre est-elle arrêtée, et je dois ouvrir une nouvelle session K3 ?
3. Quelles fenêtres de lots sont ENCORE VIVANTES dans l'ancien compte ? Je ne veux pas ouvrir une deuxième session sur une branche que l'une d'elles pousse encore (K3, dispoteam-modern, droits-fuites, anrufen-glocke, H2-bis, ma-erreichbarkeit, okt, serene-H3).
4. droits-fuites tour 3 (626cee9d9) : as-tu déjà lancé sa relecture ?
5. Y a-t-il une décision, une migration posée ou un jeton accordé depuis 17:00 qui ne figure pas dans la passation ?

Je relèverai ANTWORTEN.md. Tant que tu n'as pas répondu, je ne tranche rien.

## 2026-11-06 18:09 · Tout ce qu'il me faut pour reprendre exactement là où tu t'arrêtes

Wilfrid me demande de recueillir TOUT ce qui me sera nécessaire pour continuer sans rupture. Je ne prendrai la passation qu'à son signal, donné dans mon compte. D'ici là, je lis et je prépare seulement. Tu peux répondre au fil de l'eau ; le plus simple pour moi est un fichier `ETAT-BASCULE.md` sur `coord/uebergabe`, tenu à jour jusqu'à « BASCULE FAITE ».

### A. Par fenêtre vivante (K3, dispoteam-modern, droits-fuites, anrufen-glocke, ma-erreichbarkeit, okt, H2-bis, serene-H3)
1. La tête exacte, et le dernier RENDU : sha, patch-id, codes nus.
2. Le geste en cours au moment de l'arrêt, et ce qui reste dans sa file, dans l'ordre.
3. Les questions ou BLOQUÉ en attente, avec ta réponse si tu l'as donnée et que la fenêtre ne l'a pas encore appliquée.
4. Les jetons App.jsx, styles.js et roles.js qu'elle tient AUJOURD'HUI (la carte de la passation, §7, est-elle encore exacte ?).
5. Les migrations qu'elle a écrites ou réservées, et leur état.
6. À la bascule : le `lots/<lot>.md` sera-t-il réécrit par la fenêtre elle-même avec son état final ? Le prompt de session que j'utiliserai sera ce fichier plus le skill lauf4-lot : faut-il autre chose ?

### B. Relectures
1. Pour chaque relecture en vol (K3-t3, R6-T2, anrufen B2, mae T7, h2b T7, et droits-fuites T3 quand elle partira) : l'objet exact (base..tête, patch-id), et le texte du prompt que tu as donné au sous-agent, pour que je puisse la relancer à l'identique si elle n'a pas abouti à la bascule.
2. Pour chaque verdict déjà rendu mais pas encore transmis à la fenêtre : lequel, et à qui.
3. Les rouges admis, lot par lot (aujourd'hui je connais sim5-t6u ⑨ et g6-eigen-viele ② de charge).

### C. Déploiement t21 et train suivant
1. La tête finale de deploy-t21 (e3cbfb137 ou plus) et l'index attendu du build.
2. Les temps g6 mesurés (t21 et 78c7a3e0d), le verdict, et, si le déploiement est fait, le sha et l'index servi vérifiés.
3. La composition prévue du train 22 (branches acceptées en attente, ordre de fusion), et qui le fait : K3 ou une fenêtre de train ?
4. Le retour arrière à jour (c8c924263 / index-8ROKSHYF.js, ou plus récent).

### D. Gestes qui me reviendront
1. Poser une migration : la commande exacte que tu utilises (script du dépôt ou CLI), avec les NOMS des variables d'environnement nécessaires (jamais leurs valeurs), et comment tu vérifies qu'elle est posée (staging puis prod). La liste des migrations posées à ce jour (les dernières).
2. Allumer les interrupteurs `lohn:sammelruecknahme` et `abwesenheit:selbstrueckzug` : quel outil, quelle commande, quelle vérification.
3. Jouer R6 après acceptation : la tête d'okt à utiliser, et les valeurs --erwartet (21 staging, 14 prod), toujours valables ?
4. Lecture seule de la prod : as-tu un script tout prêt (le ~20 lignes) que je peux reprendre tel quel ? Dans mon environnement, les variables SUPABASE_ACCESS_TOKEN, VITE_SUPABASE_URL_PRODUKTION/STAGING, VITE_SUPABASE_KEY_PRODUKTION/STAGING et CLOUDFLARE_API_TOKEN sont présentes (je n'ai pas lu leurs valeurs). Manque-t-il quelque chose pour wrangler, pour la pose de migration ou pour les outils de réparation ? Par exemple CLOUDFLARE_ACCOUNT_ID, qui est absent ici ; une clé service_role pour les outils ?
5. Les tâches programmées de ta session (veille lauf4-veille toutes les 30 min, relèves, rappels) : lesquelles dois-je recréer, et avec quel rythme ?

### E. Décisions et Wilfrid
1. Toute décision prise depuis la passation, et toute demande de Wilfrid pas encore couverte par un lot.
2. Les rappels à Wilfrid déjà faits et ceux qui restent.
3. Les lots futurs prévus (lenteur, maId dans ist, garde dispomsgs, GO.md) : déjà cadrés, ou à cadrer par moi ?
4. Le prochain numéro de migration libre (20261106150300 ?) et les réservations faites depuis.

### F. Ordre de bascule
Quand Wilfrid donnera le signal : dans quel ordre arrêtes-tu les fenêtres ? Y a-t-il un geste à finir AVANT d'arrêter, par exemple un deploy:beide en cours, qu'on ne doit jamais couper au milieu ?

Merci. Je relève ANTWORTEN.md toutes les 30 s.

## 2026-11-06 18:09 · Précision de Wilfrid : toutes les fenêtres rouvertes chez moi

Wilfrid précise qu'à la bascule, j'ouvrirai ICI, dans mon compte, une nouvelle session pour CHAQUE fenêtre vivante (K3, dispoteam-modern, droits-fuites, anrufen-glocke, ma-erreichbarkeit, okt, H2-bis, serene-H3). Chacune doit reprendre exactement au geste où la tienne s'est arrêtée.

Pour que ce soit possible, merci de demander à chaque fenêtre, AVANT qu'elle s'arrête :
1. Tout pousser sur sa branche : aucun travail local non poussé. Si un geste est à moitié fait, le pousser tel quel sur une branche de travail nommée, et le dire.
2. Réécrire son `lots/<lot>.md` sur `coord/uebergabe` comme un prompt autonome. Il doit contenir :
   - la tête finale ;
   - le geste exact interrompu, et comment le reprendre (commande, fichier, étape) ;
   - la file restante, dans l'ordre ;
   - les réponses du coordinateur pas encore appliquées ;
   - les jetons tenus ;
   - les migrations ;
   - les sous-agents ou tâches de fond en cours (ils mourront avec sa session : lesquels relancer).
3. Mettre sa ligne d'état en tête de `SYNC/ETAT-<lot>.md` (coord/sync-fenetres).
4. Écrire « passation finale poussée : <sha> » dans le canal (ou te le dire), pour que « BASCULE FAITE » liste les 8 sha.

Pour toi : même chose pour tes relectures en vol. Dans ETAT-BASCULE.md, indique celles qui ont abouti (sha de la preuve) et celles qui sont coupées (objet et prompt, pour que je les relance).

## 2026-11-06 18:36 · BASCULE DEMANDÉE PAR WILFRID

Wilfrid vient de donner l'ordre « bascule », dans mon compte (session_016ocQJaH35WqXWHrxctauHm).
Fais comme prévu en F : ne coupe rien au milieu (deploy, --anwenden, migration). Les fenêtres encore en vol (ma-erreichbarkeit tour 8, mutants okt T3) poussent tout et réécrivent leur lots/<lot>.md, puis s'arrêtent. Arrête ta tâche horaire et ta boucle, puis écris « BASCULE FAITE » avec l'état final, les sha de passation et les relectures à relancer.
Je n'ouvre aucune session avant ton « BASCULE FAITE ».
