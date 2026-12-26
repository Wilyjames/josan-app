# Outils de MA-3

Tous les fichiers portent `__S__` à la place du dossier de travail. Installer une fois :

```
export S=/chemin/du/dossier; mkdir -p $S && cp -r docs/plan-1217/compte5/reprise-1226/outils/MA-3/. $S/
grep -rl __S__ $S --include=*.sh --include=*.mjs --include=*.js --include=*.py | xargs sed -i "s#__S__#$S#g"
mkdir -p $S/gef && cp $S/gefahr/* $S/gef/ && cp $S/listes/* $S/ && mkdir -p $S/geheim && cp $S/listes/blind50* $S/geheim/
mkdir -p $S/pr3-aus && cp $S/schluessel.tsv $S/pr3-aus/
git worktree add --detach $S/wt6 <sha> ; git worktree add --detach $S/wt5 <sha>   # puis node_modules (npm ci, ou un lien vers celui du dépôt)
```

wt6 est l'arbre où l'on écrit ; wt5 est l'arbre figé des grandes séries et de la construction de l'app.

| Fichier | À quoi il sert | Commande |
|---|---|---|
| pkw.sh, pk.js | joue une liste « ma\|phrase » ou « teamleiter\|phrase » dans le vrai lecteur, avec la carte et la garde (WACHE = l'app retient la carte, HALT = la carte s'arrête) | `W=wt6 bash $S/pkw.sh $S/liste.txt </dev/null` |
| gz.mjs | montre seulement ce que lit ganzeSache | depuis wt6 : `node $S/gz.mjs $S/liste.txt` |
| gz2.mjs | cherche les reconnaissances de trop dans environ 305 000 textes du dépôt | depuis wt6 : `node $S/gz2.mjs 200` |
| mfn2.mjs | la même chose pour maFrageNeu | depuis wt6 : `node $S/mfn2.mjs 100` |
| spur.mjs | les étapes du dialecte | depuis wt6 : `node $S/spur.mjs "phrase"` |
| gef.sh, gefahr/ | dangers ratés et fausses alertes, listes y, z, c | `W=wt6 bash $S/gef.sh y nom` |
| ueb.sh | réentraîne l'oreille de danger (écrit dans scripts/wily-gefahr-1226) | `bash $S/ueb.sh` |
| fh.mjs, fremd.mjs, teststr.mjs | dangers en langues étrangères et phrases ordinaires étrangères | `node $S/fh.mjs $S/fh.txt` |
| rot.sh, serie4.sh, b.sh | série courte ; grande série dans wt5 (environ 15 min seule) ; banc MA-3b (560 phrases) | `W=wt6 bash $S/rot.sh` ; `bash $S/serie4.sh` |
| spiel2.py, bank.sh, zeig.py, pbma.out.js, pbtl.out.js | joue des phrases dans l'app montée, avec « Ja » et retour | `python3 $S/spiel2.py nom fahrer 390 $S/mt.txt ; bash $S/bank.sh nom ; python3 $S/zeig.py $S/nom` (profil bureau : `teamleiter`) |
| bus.sh | commit et push du bus, sans force ; à adapter : il n'ajoute que des fichiers nommés | `bash $S/bus.sh "message"` |
| schluessel.tsv | les clés de l'app pour le banc, copie du 25.12., 19:04 (2 460 lignes ; les valeurs qui ne sont pas an/aus/ein ont été retirées) | lu par bank.sh |
| listes/ | les trois listes aveugles (phrase et attendu) et les listes jouées dans l'app | |
| mesures/ | sorties avant (bd.out) et après (bd2.out) la réparation, banc MA-3b (b1.md), dernière grande série (serie.log), sorties de l'app montée | |

Construire l'app pour le banc :
`cd $S/wt5; DIST=$S/z0bank/dist node -e 'import(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs").then((m)=>{m.appBauen({dist:process.env.DIST});process.exit(0);})'`
