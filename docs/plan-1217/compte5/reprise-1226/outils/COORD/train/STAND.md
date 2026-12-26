# Où en est l'entraînement (26.12.2026, 12:16)
**lehrerE est fini** (2 tours, 3 046 pas). Poids : branche `c4/wily-gewichte-1226` (4 morceaux, LISEZMOI, SHA256).

| Maître | série 1 (premier / trois premiers) | série 2 | questions | sûr mais faux, questions |
|---|---|---|---|---|
| C (l'élève en ligne vient de lui) | 93,4 / 98,0 | 93,5 / 98,7 | 71,4 / 86,9 | |
| D | 93,4 / 98,4 | 93,0 / 98,6 | 71,6 / 87,8 | 9,3 % |
| **E** (1 164 classes) | 92,5 / 98,1 | 92,8 / 98,7 | **73,9 / 89,3** | 11,3 % |

E comprend mieux les questions et connaît plus de classes ; il est un peu moins bon sur les ordres déjà vus et un peu plus souvent sûr à tort. Rien n'est prouvé sur des phrases neuves.

## La suite, pas à pas
1. Outils : Python 3.13, `torch 2.16.0+cpu`, `transformers 5.27.1`, `tokenizers 0.23.3`, `safetensors 0.8.0`, `numpy 2.5.5` dans `train/v`. Modèle de base multilingual-e5-base dans `train/hf/e5b`. `train/e` = un arbre de l'app (il faut `src/lib/assistent/trainiert/`). `ml/pruef.json` et `pruef-z0.json` : ici, séries connues.
2. Remettre les poids : `cat teil-* > ml/lehrerE.pt`. `lehrer2.py` lit la demi-précision telle quelle (non essayé).
3. `viel2.py` : le maître étiquette beaucoup de phrases (vielC.tsv chez C : 43 Mo, pas gardé, se refait).
4. L'élève : recette dans l'app, `scripts/wily-trainiert-1225/ENTRAINEMENT-RECETTE.md`, `ueben.mjs`. Résultat : `schueler-*.js`.
5. **Z0 juge** (examen 208 et 80 questions), puis A1 (40 fermées) et l'examen de Z1 (150). En ligne seulement s'il est meilleur que l'élève d'aujourd'hui sur des phrases neuves.
6. l6 : `neu5.py` avec SAETZE-TRAIN-K7, Z3, MA-1, Z2b, Z1, SAETZE-DOSSIER-Z1, KORREKTUR-Z1 et le fichier « suites » de S1. Départ lehrerE : `GROSS=e5b FAEDEN=4 v/bin/python lehrer2.py ml/l6.tsv ml/lehrerF.pt 2 ml/lehrerE.pt`. Durée : environ 1 h 30 sur une machine calme, 2 h 45 aujourd'hui. `waechter.sh` met l'entraînement en pause pendant une construction.

- 26.12. 12:20 : A4 a donné 364 phrases neuves, SAETZE-TRAIN-A4b-1226.tsv, pas encore dans l entraînement.
