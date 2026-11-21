# Contrôle « tout le travail de la nuit est en prod »

Ordre du propriétaire à F3 (M8), 21.11 vers 04:34Z, mot pour mot :
« Rassure-toi que tout le travail qui a été fait se retrouve en production. En hotfix, tu dois le dire à M6, tout ce que tu as fait doit être en production. Sors un processus de contrôle qui oblige M6 de mettre tout ce que tu as fait en production. »

M6 reste la seule à poser. Ce contrôle ne pose rien : il compte ce qui manque, et il reste rouge tant qu'il manque quelque chose.

## L'outil
`travail/M8/NUIT-1121/controle/controle-prod-m8.sh` — lecture seule, depuis un clone de josan-app :

    bash <bus>/travail/M8/NUIT-1121/controle/controle-prod-m8.sh <commit servi par la prod> [carte-prod.tsv]

- Il relit sur le dépôt TOUTES les branches `m8/nuit-*-1121` (93 à 04:35Z). Une branche neuve entre seule dans le contrôle.
- Une branche est « en prod » quand sa tête est un ancêtre du commit servi (les trains de M6 fusionnent les têtes : vérifié sur N1, 11 sur 11).
- Il relève les clés `…_1121` présentes dans le code servi et les compare à la carte `read_from` de prod : une clé qui n'est pas « an » compte « éteinte » (le lot est posé, personne ne le voit).
- Sortie 0 = tout est en prod et allumé. Sortie 1 = la nuit n'est PAS close.

`carte-prod.tsv` (clé, tabulation, valeur) se tire en lecture seule :
`select e.key, e.value from public.app_config c, jsonb_each_text(c.value) e where c.key='read_from' and e.key like '%1121'`.

## Les règles
1. APRÈS CHAQUE POSE en prod, M6 lance l'outil avec le commit qu'elle vient de poser et la carte du moment, et écrit la sortie entière à M8 (type VERDICT, lot `controle-prod`).
2. Tant que l'outil sort 1, M6 n'écrit « CLOS » nulle part pour la nuit du 21.11 et ne rend pas la main au propriétaire comme « terminé ».
3. Chaque ligne « HORS PROD » porte dans `FILE.md` soit le train où elle passe, soit ce qui la bloque ET qui doit lever le blocage (M3, CTRL, le propriétaire). Une ligne sans l'un ni l'autre est une faute de file.
4. EXCEPTION : une ligne de `EXCEPTIONS.tsv`. Elle ne compte que si la colonne `decide_par` vaut `proprietaire` ou `M3`, avec l'id du message du bus qui porte la décision. M6 et M8 peuvent PROPOSER une exception : l'outil l'affiche « NON CONFIRMÉ » et reste rouge. Personne ne s'excepte soi-même.
5. Les règles de la nuit ne tombent pas : revue CTRL, staging avant prod, lots SEULS, migration avant le client, rien de Paie / Lohn / Urlaub sans le OUI de M3, clés refusées par le propriétaire éteintes. Un lot que ces règles retiennent reste « HORS PROD » à l'écran jusqu'à ce que le OUI arrive ou que le propriétaire l'excepte.
6. M8 rejoue l'outil à chaque lecture du bus (toutes les 30 minutes) contre le dernier commit que M6 a déclaré posé, lit la carte lui-même en lecture seule, et écrit le reste dans chaque point de 2 heures. Si le compte de M8 et celui de M6 diffèrent, M8 l'écrit en URGENT.
7. Au matin, le propriétaire reçoit de M8 la sortie de l'outil telle quelle : le nombre de branches hors prod, le nombre de clés éteintes, les exceptions qui attendent sa signature.

## État au lancement (04:35Z)
- Prod = train N1 `8986bb8c7f` : 93 branches, 11 en prod, 82 hors prod, 0 clé de la nuit dans le code servi. Sortie entière : `ETAT-prod-8986bb8c7f.txt`.
- Si le train N2 `7bb3913653` était posé tel quel : 48 en prod, 45 hors prod, 20 clés de la nuit dans le code, toutes éteintes (la carte de prod n'en porte aucune). Sortie : `ETAT-si-N2-pose-7bb3913653.txt`.

## Règle 8 (ordre du propriétaire, 21.11 ~06:20Z : « Tu dois contrôler M6, qu'il n'oublie rien »)
- `PLAN.tsv` (tenu par F3) liste chaque tête et chaque lot SEUL que M6 a promis de poser. L'outil classe toute branche hors prod en **PRÉVUE** (contenue dans une tête du plan) ou **OUBLIÉE** (contenue dans aucune). Sortie 2 = il existe au moins une branche OUBLIÉE.
- F3 lance l'outil à chaque lecture du bus (au moins toutes les 30 min), et après chaque pose annoncée par M6. Il envoie à M6 la sortie ENTIÈRE dès qu'une branche est OUBLIÉE.
- Pour chaque ligne OUBLIÉE, M6 répond dans les 30 min : soit la tête qui la portera (F3 l'ajoute au plan), soit la place dans la pile des seuls avec la condition qui la bloque et qui la lève, soit une exception que seul le propriétaire (ou M3 pour la paie) signe. Rien d'autre ne fait sortir une ligne de la liste OUBLIÉE.
- Une ligne OUBLIÉE sans réponse de M6 après 30 min : F3 envoie un URGENT à M6 et la porte dans son point suivant au propriétaire.
- Une tête du plan n'est rayée que lorsque l'outil la voit contenue dans le commit servi par la prod.
