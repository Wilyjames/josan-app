# RELANCE : recréer chez A (alias M4) toutes les fenêtres du compte M1 (13.11, 14:00Z, ordre du propriétaire)

Le propriétaire veut que M4 transfère TOUTES les fenêtres de M1 sur son compte et continue exactement là où elles en sont.
Une session ne change pas de compte. On la CLONE : M4 crée une fenêtre neuve sur son compte, qui reprend depuis sa fiche, ses branches poussées et le bus. Les conversations brutes des fenêtres M1 ne sont pas copiées dans le dépôt, parce qu'elles contiennent des noms et des données de paie (règle permanente). Tout ce qui compte pour reprendre est dans le dépôt : branches poussées, bus, fiches.

## Comment cloner une fenêtre (M4)
1. `create_session` sur TON compte :
   - source_url = https://github.com/Wilyjames/josan-app
   - model = claude-opus-5-5 (toujours nommé explicitement)
   - title = « <adresse> (clone M4) · <rôle> »
   - prompt = le PROMPT TYPE ci-dessous, avec <adresse> remplacée.
2. Le clone écrit sur le bus, à M4 et à M1 : « CLONE PRÊT <adresse> @<sha de sa branche> ».
3. Dès ce message, M1 arrête et ARCHIVE la fenêtre d'origine (une seule fenêtre par adresse, jamais deux en même temps).
4. Ordre conseillé : d'abord les fenêtres qui ne travaillent pas sur le train 37 en cours ; chef-37, nav37 et A.mig EN DERNIER, après le GO et la prod du 37, pour ne pas casser la passe en cours. Si le compte M1 s'arrête avant, clone-les tout de suite : la fiche dit où reprendre.

## PROMPT TYPE (copier tel quel, remplacer <adresse>)
```
Tu es <adresse>, une fenêtre de josan-app, clonée sur le compte de M4 à partir de la fenêtre du même nom du compte M1. Ton coordinateur est A (alias M4). Tu lui écris uniquement par le bus, à l’adresse A.
1. Fais un git fetch de la branche coord/bus-1111. Lis, dans l'ordre :
   - passation/M1-SUITE/LISEZ-MOI.md (règles permanentes, à appliquer mot pour mot) ;
   - passation/M1-SUITE/ETAT.md ;
   - TA fiche : passation/M1-SUITE/fenetres/<adresse>.md ;
   - les messages qui te sont adressés : BUS_DIR=<clone du bus> node outils/bus.mjs lire --moi <adresse>.
2. Récupère ta branche et ta tête (voir la fiche) par git fetch, puis vérifie le sha avec ls-remote. Recrée tes worktrees depuis cette tête : rien de ton ancien scratchpad n'existe plus.
3. Écris sur le bus à M4 et à M1 : « CLONE PRÊT <adresse> @<sha> ». Attends 2 minutes, le temps que M1 arrête l'ancienne fenêtre, puis reprends EXACTEMENT à la « PROCHAINE ÉTAPE EXACTE » de ta fiche.
4. Commits : git -c user.name=<adresse> -c user.email=m2@bus, sans Co-Authored-By ni Claude-Session, sans identifiant de modèle. Pas de PR, pas de stash, pas de force-push, on ne touche pas à main.
5. Battement : sleep 300 en arrière-plan. À chaque battement : lis le bus, réécris ta fiche, pousse.
6. Réponds en français simple et court.
```

## Fenêtres à cloner (compte M1, vivantes à 14:00Z)
| ordre | adresse | rôle | moment |
|---|---|---|---|
| 1 | M1.a3-sql | audit SQL kvs_/uebernahme_ | tout de suite |
| 2 | M1.a3-lib | audit 41 libs | tout de suite |
| 3 | M1.a2-ma | audit écrans MA | tout de suite |
| 4 | M2.s-noms37 | passe des noms + harnais C6 | tout de suite |
| 5 | M2.s-droits37 | SICHT-02 v2 + lohn-05 v2 | tout de suite |
| 6 | M2.s-maplan37 | MaPlan / torWache (38) | tout de suite |
| 7 | M2.s-wagons37b | wagon 36 « Gemeldet als » 390 px | tout de suite |
| 8 | M2.a2-droits | A2-droits (38) | tout de suite |
| 9 | M2.a2-durch | A2-partiels 05/08/10/11 (38) | tout de suite |
| 10 | M2.s-lib37 | relecteur src/lib (jetons) | tout de suite |
| 11 | M2.chef-serveur-2 | relecture serveur, perf | tout de suite |
| 12 | M1.ba-22 | T07 + b1 ⑥ (38) | tout de suite |
| 13 | M1.allumage | lots d'allumage + bancs de rendu | tout de suite |
| 14 | M2.nav37b | bancs navigateur (renfort) | tout de suite |
| 15 | M1.ba-24 | chef du train 38 | tout de suite |
| 16 | M1.synchro | synchro (Sonnet) | facultatif : M4 lit le bus lui-même |
| 17 | M1.liaison-m3 | relais M3 (Sonnet) | facultatif : M4 peut parler à M3 par le bus |
| 18 | A.mig | numéros/OUI des migrations, pose FILE-37 v11 | APRÈS la prod du 37 |
| 19 | M2.nav37 | bancs navigateur | APRÈS la prod du 37 |
| 20 | M2.chef-37 | chef du train 37 | APRÈS la prod du 37 (ou tout de suite si M1 s'arrête) |

Fiches sans prompt de relance propre (refusé par leur session) : A.mig, M2.a2-durch, M2.chef-37. Le PROMPT TYPE ci-dessus les couvre, et leur fiche dit où reprendre.
Archivée, rien à cloner : M1.ba-18 (T03 v2 pour un train futur, fiche complète).

## Accès prod
Les écritures en prod (deploy, migrations, app_config) demandent les variables d'environnement SUPABASE_ACCESS_TOKEN, CLOUDFLARE_API_TOKEN et VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING} dans l'environnement de M4. On donne leurs NOMS, jamais leurs valeurs : c'est le propriétaire qui les règle. Tant qu'elles manquent, M1 exécute sur une demande écrite de M4.
