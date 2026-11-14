# Outils de la fenêtre SOCLE-RESEAU (relectures tierces)

Quatre outils, tous mesurés sur des relectures réelles du 14.11.2026 (P48/P94, VW-04, B14).
Aucun n'écrit dans le dépôt de travail ; aucun ne pousse ; aucun ne touche la production.

## La méthode, avant les outils

1. **Jamais relire dans son propre arbre.** Un lot vit sur SA base (le 41 d'a2-droits n'est pas le
   socle du 42) : un banc d'empreinte DOM joué sur le mauvais arbre ment. On ouvre un arbre détaché :

       git worktree add --detach <scratchpad>/wt-<lot> origin/<branche>
       ln -s <dépôt>/node_modules <scratchpad>/wt-<lot>/node_modules
       # … relecture, bancs, mutations …
       rm -f <scratchpad>/wt-<lot>/node_modules && git worktree remove --force <scratchpad>/wt-<lot>

   Le lien symbolique vers `node_modules` évite une seconde installation (1,7 Go) ; on le retire
   AVANT `worktree remove`, sinon la suppression suit le lien.
2. **`git checkout <ref> -- <fichier>` met aussi au CRAN (index)** : après une preuve rouge faite
   ainsi, `git diff --cached` doit être vide avant le commit suivant (écart ECARTS.md l.93).
   Dans un arbre détaché, préférer `cp` d'une copie de côté (`cp fichier fichier.orig`).
3. **Un verdict sans mutation n'est pas un verdict.** Pour chaque assertion dont dépend le verdict :
   casser la ligne de production qu'elle prétend tenir, et vérifier que le rouge tombe LÀ, et
   seulement là. Une assertion qui reste verte sous mutation ne mesure rien.
4. **Muter le monde du banc, pas une migration posée.** Pour prouver qu'une garde SQL déjà jouée
   est bien celle qui ferme, ne pas réécrire la migration : construire le monde du banc SANS puis
   AVEC elle (`basisAufbauen({ ohne: […] })`) et montrer le rouge au bon endroit.
5. **Sortie d'un banc d'écran : jamais `tail` sur le log brut.** Un rendu complet fait 400 ko ;
   `grep -E "^ *× |Tests  |Test Files"` suffit. Et `commande > log 2>&1; echo EXIT=$?` puis `grep`,
   le verdict se lit sur le code de sortie nu.

## Les outils

- `catalogue-vs-migration.py` — compare OCTET POUR OCTET la ligne de catalogue d'un droit côté
  client (`src/lib/rechteKatalog.js`) et l'`insert into public.rechte_katalog` de sa migration
  (littéraux SQL `''` dépliés). Répond à « le texte est-il égal à la migration » sans lecture à l'œil.
- `w4-bloc-empreinte.mjs` — longueur + sha256 de `saatBlock()` et contenu de `saatFehlt()`.
  Joué sur la base PUIS sur la branche : empreinte identique = la W4 jouée n'est pas effleurée.
- `standard-matrix-vider.mjs` + `standard-matrix-diff.py` — vide `standardMatrix()` en JSON pour un
  arbre, puis diffe deux vidages : profil par profil, ce qui est GAGNÉ et ce qui est PERDU.
  C'est la réponse mesurée à « aucune entrée retirée à quiconque » (16 profils, pas un échantillon).

Les trois derniers prennent le chemin de l'arbre en argument : ils servent tels quels dans un
arbre détaché comme dans le dépôt de travail.
