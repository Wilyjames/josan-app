# I157e · preuve (19.12.2026, compte 2)

Base : essai f5f6772766. Chaque fichier est joué seul, `--maxWorkers=1`, en UTC puis en Europe/Berlin.

| Banc | UTC | Berlin | Note |
|---|---|---|---|
| post-pose.chromium (modifié) | 10/11 | 10/11 | 1 rouge **préexistant** : « Disposition et GF … à l'octet » rougit aussi sans modification, sur f5f6772766. L'assertion A61 est verte. |
| sicht-ma-hors-v2.chromium | 24/24 | 24/24 | |
| sicht-ma-tete.chromium (non modifié) | 9/10 | 9/10 | 1 rouge **préexistant** : ③ « écrans Büro vides : stadt ». |
| aus-octet-global-1219 (modifié) | 4/10 | 4/10 | 6 rouges **préexistants** (empreintes A/B, contre-épreuve prod) : ce sont les mêmes tests sans modification. La scène C (porte, avec la nouvelle assertion) est verte. |
| c2-maquette-nachweis / nutzen / pilot / tafel | 5/5, 10/10, 6/6, 5/5 | idem | |
| c2-recette-an-1219-chromium (modifié) | 24/24 | 24/24 | Était « no tests » dans l'audit. |
| namen-releve-1219 (modifié) | 1/1 | 1/1 | Faux vert révélé (voir LISEZ-MOI). |
| mz-1218-chromium + patch `mz/01` | 5/5 | 5/5 | Nouveau test « A61 ». |
| planspiel-1215-sicherheit + patch `planspiel1215/01` | 9/9 (1207 s) | 9/9 | Audit : délai de 900 s dépassé. Ici, délai de 3300 s par fuseau. |

Pour les 3 rouges préexistants, la liste des tests en échec (×) est identique avec et sans modification, en UTC et en Berlin.

Contre-épreuves par mutation (la porte remplie avec null) :
- namen-releve : rouge (`['object','object','object']`) ;
- mz-1218 : rouge, ce qui confirme l'alerte I149 : dans l'iife, le dépôt en effet de bord ne s'exécute pas, et sans remplissage
  explicite la porte reste vide.

`git apply --check` des deux patchs : OK sur la branche. Aucun CSS, aucun écran, aucune paie touchés. Grep sans lookbehind.
