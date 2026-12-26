# ARRÊT ET PASSATION (ordre du Chef, 26.12., 11:48)

« Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. Tout ce qu'ils ont fait, tout ce qu'ils étaient en train de faire et tout ce qu'ils vont faire. Il faut toutes les informations nécessaires parce que tout va continuer dans une autre fenêtre, dans un autre compte. »

Le nouveau compte ne voit NI ta conversation, NI ta machine, NI tes messages. Il voit seulement le dépôt GitHub. Ce qui n'est pas poussé est perdu.

## Dans cet ordre
1. **Arrête** : aucune nouvelle réparation, aucun nouvel essai long. Arrête seulement tes propres programmes et tes aides. Les essais qui tournent : note le résultat partiel, puis arrête-les.
2. **Pousse ton travail** : tout ce qui est fini ET tout ce qui est à moitié fait, sur ta branche. Le travail pas fini va dans un commit à part nommé « NICHT FERTIG : … » sur une branche `c4/<fenêtre>-halb-1226`, avec ce qui manque dans le message. Jamais `add -A` à la racine, `stash`, `--no-verify`, force-push, rebase, pull request.
3. **Pousse tes outils et tes mesures** qui vivent hors du dépôt (scratchpad, /home/user/…) et qui servent encore : `docs/plan-1217/compte5/reprise-1226/outils/<FENETRE>/`. Pas de fichier au-dessus de 20 Mo, pas de build, pas de node_modules. **Aucune clé, aucun jeton, mot de passe, vrai nom, plaque ou montant réel** : relis avant de pousser.
4. **Écris ton passé** : `docs/plan-1217/compte5/reprise-1226/passe/<FENETRE>.md`, avec exactement les parties ci-dessous. Vérifie chaque sha avec `git branch -r --contains <sha>` (il doit exister sur origin).
5. **Pousse sur reprise/plan-1217** (pull puis push, jamais force) et réponds-moi une ligne : « PASSÉ POUSSÉ · <fenêtre> · <commit du bus> · <tête de ta branche> ». Ensuite ne fais plus rien. Je n'archive personne.

## Les parties de ton passé
```
# <FENETRE>
## 1. Qui je suis : mission, ordres du Chef et de COORD reçus (mot pour mot quand c'est du Chef), dans l'ordre
## 2. Fait et EN PRODUCTION : lot, sha, train, clé, migration, effet pour la personne
## 3. Fait, PAS encore en ligne : branche, sha complet, base, clé, migration, essais joués avec les nombres, rouges restants et leur cause
## 4. À MOITIÉ FAIT : branche et sha du commit NICHT FERTIG, fichiers, ce qui marche, ce qui manque, le pas suivant exact
## 5. À FAIRE ENSUITE : liste dans l'ordre, avec le critère de fin de chaque point
## 6. Décisions et raisons ; ce qui a été essayé et ne marche pas (pour ne pas recommencer)
## 7. Pièges : fichiers, essais lents ou rouges connus, commandes, réglages du banc, durée
## 8. Outils : chemin dans le dépôt, à quoi ça sert, la commande exacte pour le lancer
## 9. Questions ouvertes au Chef ; ce qui n'est pas vérifié (dit clairement)
## 10. Rendez-vous et tâches programmées (heure, texte complet), à recréer dans l'autre compte
```
Écris des phrases complètes : la personne qui lit n'a rien vu de tout ça. Pas de « comme dit plus haut dans le chat ». Une chose non vérifiée se dit « non vérifié ».

## AJOUT, ordre du Chef, 26.12., ~12:13, pour TOUTES les fenêtres, même celles qui ont déjà fini
« Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres »

Ajoute à ton passé ces cinq parties, avec tes mots et des cas vrais :
```
## 11. Ce que j'ai appris (Erfahrung) : comment l'app, le code, les données et le Chef fonctionnent vraiment ; ce que j'aurais voulu savoir le premier jour
## 12. Mes erreurs : laquelle, sa cause, ce qu'elle a coûté, comment ne plus la refaire. Les miennes et celles que j'ai trouvées chez d'autres
## 13. Les interdits : tout ce que le Chef a interdit et qui touche mon travail, mot pour mot ; ce qui casse l'app si on y touche ; les sha, clés et migrations à ne pas prendre
## 14. TOUTES les instructions du Chef que j'ai reçues (de lui ou par COORD), mot pour mot, avec la date ; pour chacune : faite, en cours ou pas faite
## 15. Mes stratégies : ce qui marche pour trouver, réparer, essayer, mesurer et livrer vite ; ce qui fait perdre du temps ; ma recommandation pour la suite
```
Déjà écrit dans une autre partie : une phrase et le numéro de la partie suffisent. Aucun secret, aucun vrai nom, aucun montant réel. Pousse, puis une ligne « PASSÉ COMPLET · <fenêtre> · <commit du bus> ».
