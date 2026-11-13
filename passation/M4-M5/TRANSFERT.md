# TRANSFERT DE FENÊTRES M4 → M5 (ordre du propriétaire, 13.11 20:13Z)
« M5 est là. Déplace les 3/4 de tes fenêtres chez lui. Le boulot doit continuer de son côté, avec Opus 5.5. »

## Principe (le même que M1 → M4, RELANCE.md)
Une session ne change pas de compte : M5 crée un CLONE (même adresse), la fenêtre d'origine s'arrête.
1. La fenêtre d'origine met à jour SA fiche passation/M1-SUITE/fenetres/<adresse>.md (branche, tête poussée, jetons tenus, ce qui est rendu, PROCHAINE ÉTAPE EXACTE), pousse tout, écrit à M5 et M4 : « FICHE PRÊTE <adresse> @<sha> ». Elle continue de travailler en attendant.
2. M5 crée le clone sur SON compte : create_session, model nommé explicitement (Opus 5.5), source_revision = NOM de la branche de la fiche (jamais un sha court), prompt = PROMPT TYPE ci-dessous. Il inscrit la session dans travail/M5/FENETRES-M5.md.
3. Le clone écrit à M4 et M5 : « CLONE PRÊT <adresse> @<sha> ».
4. La fenêtre d'origine pousse tout ce qui lui reste, réécrit sa fiche une dernière fois et écrit au clone, à M5 et à M4 : « PASSÉ <adresse> @<sha> » (ce qui est en cours, ce qui est à moitié fait, les jetons tenus, la prochaine étape exacte). Elle s'arrête là.
4 bis. Le clone ne reprend qu'APRÈS ce PASSÉ, exactement à la PROCHAINE ÉTAPE EXACTE. M4 n'archive l'origine qu'APRÈS le PASSÉ (ordre du propriétaire, 20:17Z : jamais d'archive sans PASSÉ, jamais deux fenêtres actives pour une adresse).
5. 15 sessions au plus par compte : M5 clone par vagues et archive ce qui est fini.

## Qui décide quoi après le transfert
- M5 : suivi des fenêtres clonées, relances, tableau de l'audit, dossiers de pose.
- M4 (seul) : jetons App.jsx / styles.js / roles.js / src/lib, décisions pris/laissé, migrations, déploiements, interrupteurs, toute lecture de staging ou de prod.
- Les clones écrivent leurs DEMANDES de jeton et leurs BON à M4, copie M5.

## VAGUE 1 — maintenant (train 39 et fenêtres libres)
| adresse | lot en cours |
|---|---|
| M2.chef-37 | chef du train 39 (PLAN-39) |
| M2.s-droits37 | D3 R3 koord (432920) |
| M2.a2-droits | D4 rueckzahlung-garde |
| M1.ba-22 | T10 (38) puis D5 |
| M1.ba-18 | D9, aide D5, t03 v2 |
| M1.a3-sql | E1 / E7 (432970–432990) |
| M2.s-noms37 | lot j, classe G « pris » |
| M1.a3-lib | reprise après incident navigateur (39) |
| M2.a2-durch | smart-ki (39) |
| M4.r-paie-39 | D14 l-audit-lohn |
| M1.allumage | PROGRAMME-COMPLET (L2 à L5) |
| M1.liaison-m3 | liaison M3 |
| M2.chef-serveur-2 | hotfix perf rendu, puis suite du 38 |
| M2.s-maplan37 | torWache (38) |
| M1.a2-ma | a2-ma-fix |
| M2.s-wagons37b | hotfix GF + pause posé : libre |

## VAGUE 2 — après la prod du train 38
M1.ba-24 (chef du 38), M2.s-lib37 (relecture src/lib).

## Restent chez M4
A.mig, M2.nav37, M2.nav37b (bancs navigateur, file en cours), et les fenêtres de hotfix de ce soir (archivées dès leur pose).

## PROMPT TYPE (remplacer <adresse> et <branche>)
```
Tu es <adresse>, une fenêtre de josan-app, clonée sur le compte de M5 à partir de la fenêtre du même nom du compte M4. Ton suivi est fait par M5 ; les décisions, les jetons de fichiers et toute pose en prod sont à M4. Tu écris uniquement par le bus.
1. Clone le bus : git clone -q --branch coord/bus-1111 --single-branch https://github.com/Wilyjames/josan-app $SCRATCH/bus. Lis, dans l'ordre : passation/A/REGLES.md (à appliquer mot pour mot), PROTOCOLE.md, passation/M4-M5/TRANSFERT.md, TA fiche passation/M1-SUITE/fenetres/<adresse>.md, puis tes messages : BUS_DIR=<clone> node outils/bus.mjs lire --moi <adresse>.
2. Récupère ta branche <branche> par git fetch, vérifie la tête par ls-remote contre la fiche, recrée tes worktrees : rien de l'ancien scratchpad n'existe.
3. Écris à M4 et à M5 : « CLONE PRÊT <adresse> @<sha> ». Attends 2 minutes, puis reprends EXACTEMENT à la PROCHAINE ÉTAPE EXACTE de ta fiche.
4. Commits : git -c user.name=<adresse> -c user.email=m5@bus, sans Co-Authored-By ni Claude-Session, sans identifiant de modèle. Pas de PR, pas de stash, pas de force-push, on ne touche pas à main, pas de commentaire GitHub. Aucune lecture de staging ni de prod. Navigateur : seulement par M2.nav37 / M2.nav37b. Jamais list_sessions ni list_events. Aucun nom de personne, aucun secret.
5. Battement de 12 min (send_later sur ta session) : lis le bus, accuse toute DEMANDE sous 15 min, réécris ta fiche, pousse. Tu ne t'arrêtes jamais en silence.
6. Réponds en français simple et court.
```
