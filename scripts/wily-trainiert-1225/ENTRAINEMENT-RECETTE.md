# Refaire l'entraînement du lecteur de Wily (MA-1 → COORD, 25.12.2026)

Tout est inventé : aucune phrase ne vient d'un vrai client ni d'une vraie personne. Rien de ceci ne tourne dans l'app ; l'app ne reçoit que `src/lib/assistent/trainiert/gewichte1225.js` (3,85 Mo).

## Ce qu'il faut
- Machine : 4 processeurs, 15 Go de mémoire, pas de carte graphique. Une seule étape à la fois : chacune prend toute la machine. Environ 3 Go de disque.
- Python 3 : torch, transformers, wordfreq, numpy (versions sous le tableau des étapes). Node 22.
- Un dossier de travail, `WERK` :
  - `WERK/e` : cet arbre (lien ou copie) ; le professeur y lit `gleich1225.js`.
  - `WERK/hf/e5b` : le modèle libre `intfloat/multilingual-e5-base` (licence MIT) de Hugging Face : `config.json`, `model.safetensors`, `tokenizer.json`.
  - `WERK/ml` : y copier `lehrer/halt/*.json`.

## Les données
| fichier | rôle |
|---|---|
| `saetze.tsv` | 65 731 lignes aujourd'hui : classe, source, phrase. C'est ce qu'on apprend. Les poids livrés viennent de 63 470 phrases différentes ; cette liste diffère d'environ 1 090 lignes de celle qui a servi. |
| `klassen.json`, `src/lib/assistent/trainiert/gleich1225.js` | le nom des classes ; les classes qui veulent dire la même chose. |
| `lehrer/halt/fremd.json`, `z0-halt.json` | phrases cachées au professeur (`lehrer.py` les retire) pour le mesurer pendant qu'il apprend. |
| `lehrer/halt/kontrolle.json` | les 2 030 phrases de contrôle. Elles ne sont jamais apprises : `viel.py` les refuse aussi. Règle : md5("w95" + phrase) divisible par 5, dans `src/__tests__/wily-1224/redeweisen1225/*.tsv`. |

Pour ajouter des phrases (par exemple celles de S5, `c4/s5-coupe-1225` @ 8c2304047a1, 11 163 phrases, 5 classes) : les mettre dans `saetze.tsv` et `klassen.json`, ne jamais prendre `pruefung-1225/`, puis tout refaire depuis l'étape 1.

## Les étapes, dans l'ordre
Dans `scripts/wily-trainiert-1225/lehrer`, avec `export WERK=… GROSS=e5b ROH=$PWD/../saetze.tsv`.

| n° | commande | durée mesurée ici | graine |
|---|---|---|---|
| 1 | `python lehrer.py $ROH $WERK/ml/lehrerB.pt 4` : le professeur apprend, 4 tours | 68 min pour 50 780 phrases | 5 |
| 2 | `python lehrer.py $ROH $WERK/ml/lehrerW.pt 2 $WERK/ml/lehrerB.pt` : 2 tours de plus à partir du premier | 36 min pour 60 890 phrases | 5 |
| 3 | `python lesen.py $WERK/ml/lesenW.tsv 2 $WERK/ml/lehrerW.pt:e5b` : il lit chaque phrase et deux versions abîmées (141 556 lignes) | 13 min | 11 |
| 4 | `python viel.py $WERK/ml/viel.tsv 9` : neuf versions neuves par phrase, avec des mots voisins (521 539 lignes) | 28 min | 23 |
| 5 | `cat $WERK/ml/lesenW.tsv $WERK/ml/viel.tsv > $WERK/ml/alles.tsv` | – | – |
| 6 | `node ../ueben.mjs --lehrer $WERK/ml/alles.tsv --dim 84 --eimer 32768` : le petit lecteur apprend du professeur, 9 tours, et écrit `gewichte1225.js` | au plus 20 min, avec un autre entraînement à côté | 7 (`kern.mjs`) |
| 7 | `node ../kontrolle.mjs` : la mesure sur les 2 030 | quelques secondes | – |

L'étape 1 a servi avec 50 780 phrases et l'étape 2 avec 60 890, parce que la liste a grandi entre les deux. Avec la liste d'aujourd'hui, un seul professeur sur 5 ou 6 tours doit revenir au même ; je ne l'ai pas essayé.

Taille : `eimer × dim × 4/3` octets. Un chiffre plus grand (`--dim 112`, 3,89 Mo avec moins de cases) n'a pas mieux lu.

Versions : Python 3.13.18, torch 2.16.0 (cpu), transformers 5.27.1, tokenizers 0.23.3, numpy 2.5.5, wordfreq 3.1.1.

## Ce qu'on doit retrouver
| lecteur seul, 2 030 phrases | premier choix | dans les trois premiers |
|---|---|---|
| le petit, livré | 79,6 % | 92,7 % |
| le professeur | 87,2 % | 96,4 % |

Pendant l'étape 2, le professeur doit afficher « Runde 2 fremd eins 82.7 drei 93.6 ».

## Après chaque entraînement
1. `npx vitest run src/__tests__/wily-trainiert-1225`.
2. Le chemin entier de Wily, clé allumée, avec `src/__tests__/wily-1224/redeweisen-1225.test.js` (`WILY_REDEWEISEN=an LESER=an`) : compter les cartes dangereuses. Aujourd'hui 62 sur 2 030.
3. `node scripts/smart-assistent-1223/komplemente.mjs`, en dernier, puis le commit.
4. Le jugement de Z0 sur des phrases neuves.

## Le professeur lui-même
Il n'est pas dans le dépôt : 347 Mo, et chaque fenêtre le téléchargerait. Il se refait avec les étapes 1 et 2. S'il est voulu quand même, MA-1 l'a encore dans son dossier de travail et peut le pousser en morceaux sur une branche à part.
