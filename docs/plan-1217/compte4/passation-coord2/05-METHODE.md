# 05 · Comment je mets en ligne — État du 24.12.2026, 07:42

`S` = votre dossier de travail. Mes outils ont `S=/tmp/claude-0/s/431028195639/scratchpad` écrit dedans : **remplacer partout d'un coup** après la copie :
`grep -rl '/tmp/claude-0/s/431028195639/scratchpad' outils | xargs sed -i "s#/tmp/claude-0/s/431028195639/scratchpad#$S#g"`

## 0. Installer la même chose chez vous (dix minutes)
```
cd /home/user/josan-app && git fetch -q origin && npm ci        # si node_modules manque
git worktree add $S/bus reprise/plan-1217                        # le bus
git worktree add $S/wt-h94   -b pose/a origin/c2/h108-1224       # deux dossiers de pose, pour la chaîne
git worktree add $S/wt-hotma -b pose/b origin/c2/h108-1224
ln -s /home/user/josan-app/node_modules $S/wt-h94/node_modules;  ln -s /home/user/josan-app/node_modules $S/wt-hotma/node_modules
O=$S/bus/docs/plan-1217/compte4/passation-coord2/outils; mkdir -p $S/prod $S/sinn $S/blick $S/liste-1224/bau
cp -r $O/prod/. $S/prod/; for d in srv handy edge inventar clefs kopf; do cp -r $O/$d $S/prod/; done   # chaque dossier à sa place d'avant
cp -r $O/logs $S/prod/srv/logs; cp -r $O/sinn/. $S/sinn/; cp -r $O/blick/. $S/blick/; cp -r $O/liste-excel/. $S/liste-1224/bau/; cp $O/tmp/* /tmp/   # puis le sed ci-dessus
mkdir -p $S/prod/lots && touch $S/prod/lots/reihe.txt $S/prod/lots/fertig.txt
```
Le disque est petit : pour gagner de la place, les gros `docs/` d'un worktree de pose peuvent être laissés de côté (`git sparse-checkout`). Les copies de données ne sont pas nécessaires pour poser.
Le code du dépôt dit : « La production ne part que sur l'ordre de Proprietaire donné DANS la fenêtre qui exécute » (`scripts/pose/pose-cloud.sh`). Il faut donc une fois l'ordre du Chef dans la nouvelle fenêtre.

## 1. Un lot = une mise en ligne (la chaîne)
1. Le lot est sur sa branche, poussé, et contient la production du moment.
2. Une ligne dans `$S/prod/lots/reihe.txt` : `sha|h109-1224|phrase allemande pour le commit`. Le deuxième champ donne la branche `c2/h109-1224`. Elle ne doit pas exister déjà sur le serveur (sinon « HALT … Hochladen » : prendre un autre nom).
3. Migrations du lot : à la main AVANT (§ 4).
4. Lancer en arrière-plan : `bash $S/prod/lots-band.sh <sha en production> <0|1>` ; 0 = commence dans wt-h94, 1 = dans wt-hotma. La dernière pose était dans wt-hotma, donc la suivante : `lots-band.sh b57acb64781 0`.
5. Pour chaque lot elle fait : réunion avec la version d'avant, contrôle des conflits, contrôle « rien de neuf », contrôle lookbehind, commit, push, staging, contrôles, production, contrôles. Le lot suivant entre en staging dès que l'app précédente est posée en production (« ⑤ » dans `/tmp/pose-prod.log`).
6. Durée mesurée : **3 min 30 par pose**, donc environ 7 minutes du début du staging à la fin de la production, et un lot de plus toutes les 3 min 30.
7. Journal : `$S/prod/lots/band.txt`. « IN PRODUKTION <lot> <sha> » = fini. « STOPP » = ce lot est sauté (conflit, rien de neuf). « HALT » = tout s'arrête : lire `<lot>-staging.txt` ou `<lot>-prod.txt`.

## 2. À la main
```
bash $S/prod/pose-los.sh staging <worktree>      # 3 min 30
bash $S/prod/pose-los.sh prod    <worktree>      # dans les 30 minutes, même paquet
bash $S/bus/docs/plan-1217/outils/pose/pose.sh nach <worktree> 'h108: phrase allemande'   # 4 min 30 : PROD-SHA, état relu, registre
echo c2/h108-1224 > docs/plan-1217/registre/TETE ; git add docs/plan-1217/PROD-SHA docs/plan-1217/registre ; commit ; bus-schieben.sh
```
Bon seulement si les trois phrases sont là : **« ALLES DA »** (la page est complète), **« smoke 4 + 4 »** (les fonctions du serveur répondent), **« STARTET SAUBER »** (l'app s'ouvre dans un vrai navigateur, sans erreur).
La production est refusée si le même paquet n'est pas passé en staging dans les 30 minutes : le témoin est `.deploy-zeuge.json` dans le worktree. Ce n'est pas une règle à nous, c'est le garde-fou du dépôt.
`pose-los.sh` nomme les migrations laissées dehors (`DEHORS`, ligne 5). Une migration du lot qui n'est ni posée ni nommée arrête la pose.

## 3. Revenir en arrière (moins d'une minute)
```
npx wrangler deployments list --name josan-app                    # prendre l'identifiant d'avant
npx wrangler rollback <identifiant> --name josan-app --message "pourquoi" --yes
```
Ne jamais revenir à `ad019fdc-7a81-4e73-8183-7b3f79b45ee7` (version cassée). Une migration ne revient pas avec l'app : jouer son inverse si besoin.

## 4. Les migrations
1. Lire le fichier : nom `AAAAMMJJHHMMSS_nom.sql`, inverse dans `supabase/rollback/`, pas de droit élargi, `security definer` avec `search_path`, fonctions fermées à `anon`.
2. Garder d'abord le texte des fonctions qu'elle remplace (`select pg_get_functiondef(...)`).
3. Santé avant : `node outils/qfull.mjs <ref> "$(cat outils/tmp/gesund.sql)"` (verrous, tâches, connexions).
4. Staging : `bash $S/prod/srv/migs-reihe.sh sbiwnyrmfroabvnbjslj <dossier> <versions…>`. Elle s'arrête à la première erreur et inscrit la version dans `supabase_migrations.schema_migrations`.
5. Production : la même chose avec `uvtruhrykxkvjutbzkup`. Santé après.
6. Une migration posée ne se change plus en place : en écrire une nouvelle, ou rejouer les fonctions dans les deux bases.
Deux liens à connaître : toute migration qui récrit `verlauf_seite` doit finir par rejouer 20261223633000 (`outils/srv/gez/nochmal-633000.sql` s'il est là) ; si on défait 652000, rejouer 149100 après. Jamais 20261222121000 et 20261222120000 ensemble.

## 5. Les clés
Table `public.app_config`, ligne `read_from`. Allumer, et écrire d'abord le retour :
```
update public.app_config set value = value || '{"cle":"an"}'::jsonb where key='read_from';
-- retour : update public.app_config set value = value - 'cle' where key='read_from';
```
Avant : lire sa fiche `docs/schalter/<cle>.md`, regarder l'écran en staging avec la clé, vérifier qu'elle ne touche ni la navigation, ni un droit, ni un blocage, ni un effacement (08, § 4). Après : compter (`an`), noter l'heure dans `COMPTE-CLES-1224`. L'app relit les clés à l'ouverture. Le serveur les lit tout de suite.
Certains mots ne sont pas « an » : `ein`, `tables`, `kv`, `dual`, `nachzug`, `fiche`. Ne pas les remplacer.

## 6. Les fonctions Edge
`cd outils/edge && node setzen-baum.mjs <staging|prod> <nom> <worktree> trocken` (essai), puis sans « trocken ». Les secrets : noms seulement (`outils/tmp/geheim-namen.mjs <ref>`).

## 7. Regarder
- Staging : `outils/sinn/st-rundgang.mjs` (toutes les pages), `st-stadt98.mjs` (la ville), `st-kopf.mjs` + `kopf-vergleich.mjs` : **l'entête et la navigation ne doivent pas avoir bougé**, référence `outils/kopf/h102-*.json`. Toujours filtrer la sortie : `sed -E 's/^(ROT +[0-9]+) .* · ([0-9]+ Zeichen)/\1 … \2/'`, car la liste de gauche contient des personnes.
- Production, compte test, lecture seule : `outils/handy/prod-tour.mjs <dossier> 360 780 lage,planung | grep -v "^TEXT"`, `prod-stadt-zeit.mjs`. Un seul navigateur par compte. Le 403 à l'écriture dans ces outils est voulu.
- Journaux du serveur : `cd outils/logs && node spalten.mjs <ref> "select … from logs where source = 'edge_logs' …" <heures> zeilen`. Jamais d'adresse IP, d'e-mail ni de jeton à l'écran.

## 8. Les essais
`MAX=60 python3 outils/tmp/waehlen.py <avant> <après> <liste>` choisit les essais touchés. Puis `TZ=UTC nice npx vitest run --maxWorkers=3 --testTimeout=90000 <fichiers>`, par paquets de 48, une seule série à la fois. Les 1 851 bancs PGlite sont hors de la suite normale. `npx eslint --rule '{"no-undef":"error"}'` seulement sur `src/`.

## 9. L'inventaire
`cd outils/inventar ; node --max-old-space-size=8000 jemals.mjs <prochaine> <prod> <d'après>` (100 s) puis `liste.mjs` ; `fehlzeilen.py <prod> <n> <branches…>` compte les lignes d'une branche absentes de la production ; Excel pour le Chef : `outils/liste-excel/bauen.py`.

## 10. Git
Commits `git -c user.name=… -c user.email=… commit`. Jamais : `add -A` à la racine, `stash`, `--no-verify`, force-push, rebase, pull request. Le bus se pousse avec `bus-schieben.sh` (reprend tout seul si quelqu'un a poussé entre-temps).

## 11. Pièges connus et faux rouges
- Cloudflare « throttling [code: 971] » : attendre deux à trois minutes, recommencer.
- La diffusion d'une version peut prendre une à deux minutes : « ALLES DA » essaie neuf fois.
- Accent grave dans un commentaire à l'intérieur d'un texte CSS en JavaScript : l'app ne s'ouvre plus, alors que tout le reste est vert.
- Lookbehind (`(?<=`, `(?<!`) dans le code livré : l'app ne s'ouvre plus sur d'anciens iPhone. La chaîne le contrôle.
- Couleurs en clair dans `mein.css`, `lage-neu.css`, `steuerung.css`, `<select>`, pixels autres que 1px, `:has()` hors de la liste : des essais du dépôt deviennent rouges, à raison.
- Machine chargée : `prod-tour.mjs` mesure parfois une page avec la hauteur de la précédente. Rejouer seule.
- Deux séries d'essais ensemble : erreurs de mémoire et délais, pas de vrais rouges. Rejouer le fichier seul.
- Conflits dans `fichenIndex.json`, `schalterManifest.json`, `leseRufe.gen.js`, `*.gen.json` : fichiers générés, les régénérer.
- Lire l'heure avec `date`. L'environnement est à l'heure de Berlin, les journaux du serveur en UTC.
- Après une longue interruption, la première commande git peut être lente : ce n'est pas une panne.
- Messages d'échec des essais 36-innen, 40-spielen, 41-aufbau : ils contiennent des noms, ne pas les copier.
