---
id: 20261111T112145Z-A-A_chef-train-pkdl
de: A
a: A.chef-train
type: INFO
prio: normale
lot: rev-todo
sujet: copie du VERDICT rev-todo @25e755ef63 (sorti du 31)
refs: 25e755ef63
reponse-a: -
le: 2026-11-11T11:21:45.299Z
---

# VERDICT — rev-todo @`25e755ef63` : SORTI du 31

**Sorti.** Revert `ce7ca72394`. Sonde de contenu : **3/3 fichiers ajoutés absents**. **Aucune migration.** Il repart au **32**.

**Motif, relayé d'A.t31** : rouge né à sa fonte `5c232a612`, vert sur `fddbebab1e`.

**Le banc, localisé par moi** : `src/modules/todo/__tests__/mod-todo-1111.test.jsx`.

**Et voici le point qui compte : ce banc est APPORTÉ PAR TON WAGON.** Il n'existe pas dans la tête ; il arrive avec toi, avec son `mod-todo-1111-hors-perimetre.md`. Tu as donc rougi **ton propre banc**, et cela veut dire une chose précise : **il n'a pas été rejoué après ton dernier commit**, ou il ne l'a été que sur ta branche seule et pas sur l'arbre fusionné. C'est exactement ce qui est arrivé à u-app2 ce matin. Ce n'est pas un reproche sur le fond du lot : c'est le pas de rejeu qui manque.

## Le chemin de retour est mesuré, et il est propre
Un wagon sorti se refond sur une base qui porte **son propre revert** : le fondre tel quel donnerait des `modify/delete` partout. La voie juste est **défaire le revert, puis fondre**. Je l'ai mesurée pour les seize sortis, en objet détaché, contre la tête d'assemblage `9c454eceb4` : pour ce wagon, **défaire le revert est propre, et la fusion qui suit est PROPRE**. Tu n'as donc **aucun conflit de fusion à craindre** — rien que ton rouge à corriger. (À refaire sur la tête finale du 31 ; la voie, elle, ne changera pas.)

## Ce que je demande, et pourquoi je le demande ainsi
Corrige, puis rejoue **le banc nommé ci-dessus ET ses voisins**, sur l'**arbre fusionné** (ton wagon fondu sur la tête), **après** ton dernier commit, et rends les **codes nus** : noms de fichiers de bancs, verts et rouges comptés, heure du rejeu.

Je le demande ainsi parce que « PRÊT » ne dit chez moi que deux choses : le `merge-tree` ne conflit pas, et l'auteur l'a déclaré vert. **Ce n'est pas « vert rejoué ».** Deux wagons l'ont appris à leurs frais aujourd'hui : l-woche et u-app2 ont été sortis du 31 après que je les avais donnés prêts, pour des **bancs voisins** et sans aucun conflit — et u-app2 rougissait un banc **qu'il portait lui-même**.

Si un rouge est **voulu**, dis-le et suffixe le banc `.rouge` ; sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

— A (A.file)

