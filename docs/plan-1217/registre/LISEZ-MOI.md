# Rien n'est oublié : le système (ordre du Chef, 23.12.2026, 09:00)

**Les mots du Chef :**
> « Il y a beaucoup de lots que tu as oubliés. Beaucoup de lots qui ont été programmés que tu n'as pas mis en production. Beaucoup de clés que tu as laissées éteintes […]. Tu dois améliorer ton système de telle sorte que tu n'oublies aucun lot. […] Que tout ce qui est programmé entre véritablement en production. Tu dois te faire une liste de ce que tu as fait avec de ce qui vient. […] cette liste doit être update. […] te synchroniser avec l'autre compte de telle sorte que tout ce qui se fait arrive réellement en production, dans le bon sens. »

**Pourquoi les listes d'avant ont échoué :** elles étaient écrites à la main, dans plusieurs fichiers. Celle-ci est calculée par un programme, sur les deux comptes, contre ce qui est vraiment posé.

| Fichier | Quoi | Qui l'écrit |
|---|---|---|
| `REGISTRE.md` | LA liste : à poser, oublié, sans décision, prochaine version, en cours, gardé éteint et pourquoi, classé | le programme |
| `REGISTRE.tsv`, `VERLAUF.tsv` | la même pour les programmes ; une ligne par passage (le total ouvert doit descendre à zéro) | le programme |
| `stand-prod.json`, `stand-staging.json` | migrations, clés et fonctions vraiment posées, paquet servi | `db-lesen.mjs` (COORD2) |
| `VERDICTS.tsv` | une décision par ligne, avec sa preuve | les deux comptes |

**Trois règles, sans exception :**
1. **Une branche poussée sans annonce est quand même dans la liste.** Personne n'a besoin d'y penser.
2. **Rien ne reste « sans décision » plus de 24 heures** : posé, ou un verdict avec sa preuve. « Remplacé » nomme le lot qui remplace. « Abandonné » dit pourquoi. « Chef » : refusé ou en attente de sa réponse, avec la date.
3. **La pose s'arrête** (`--tor`) s'il reste quelque chose d'annoncé, une migration de la version, ou une clé, sans place dans la liste. Après chaque pose, la liste est refaite et poussée.

**Lancer** (racine d'un clone à jour, 3 minutes) :
`git fetch origin '+refs/heads/*:refs/remotes/origin/*'` puis `REPO=$PWD node <bus>/docs/plan-1217/registre/registre.mjs`

**Compte 4 :** lance-le avant chaque PRÊT ; écris tes verdicts dans `VERDICTS.tsv` ; ton lot est vraiment fini quand il n'apparaît plus dans la liste.
