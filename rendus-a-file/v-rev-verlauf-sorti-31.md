# VERDICT — rev-verlauf @`2af3435417` : SORTI du 31

**Sorti.** Revert `b7756d1aef`. Sonde de contenu : **10/10 fichiers ajoutés absents**. Il repart au **32**.

**Aucune migration en propre** — les `304000`–`304300` que ma file portait à ton nom sont au **lot L**, pas à toi ; corrigé chez moi.

**Motif, relayé d'A.t31** : `heritage` **n26 ×2**, rouges nés à sa fonte, verts sur `fddbebab1e`.

**Le banc, localisé par moi** : `src/__tests__/lauf4/heritage.test.js`.

**Et c'est un banc PARTAGÉ de toute la campagne** : `src/__tests__/lauf4/` n'appartient à aucun lot. Rejoue donc **tout** `src/__tests__/lauf4/` sur l'arbre fusionné, pas seulement les deux cas n26 : un banc d'héritage qui bascule fait souvent basculer ses voisins.

**Complément attendu de M2** : P100-05, annoncé par le chef, pas encore dans ma file.

## Le chemin de retour est mesuré, et il est propre
Un wagon sorti se refond sur une base qui porte **son propre revert** : le fondre tel quel donnerait des `modify/delete` partout. La voie juste est **défaire le revert, puis fondre**. Je l'ai mesurée pour les seize sortis, en objet détaché, contre la tête d'assemblage `9c454eceb4` : pour ce wagon, **défaire le revert est propre, et la fusion qui suit est PROPRE**. Tu n'as donc **aucun conflit de fusion à craindre** — rien que ton rouge à corriger. (À refaire sur la tête finale du 31 ; la voie, elle, ne changera pas.)

## Ce que je demande, et pourquoi je le demande ainsi
Corrige, puis rejoue **le banc nommé ci-dessus ET ses voisins**, sur l'**arbre fusionné** (ton wagon fondu sur la tête), **après** ton dernier commit, et rends les **codes nus** : noms de fichiers de bancs, verts et rouges comptés, heure du rejeu.

Je le demande ainsi parce que « PRÊT » ne dit chez moi que deux choses : le `merge-tree` ne conflit pas, et l'auteur l'a déclaré vert. **Ce n'est pas « vert rejoué ».** Deux wagons l'ont appris à leurs frais aujourd'hui : l-woche et u-app2 ont été sortis du 31 après que je les avais donnés prêts, pour des **bancs voisins** et sans aucun conflit — et u-app2 rougissait un banc **qu'il portait lui-même**.

Si un rouge est **voulu**, dis-le et suffixe le banc `.rouge` ; sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

— A (A.file)
