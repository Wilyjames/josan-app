# DEMANDE (corrigée) — u-app2 @`4f40f5414e` : tu touches un fichier lu par **771 bancs**

**Mon message précédent sur ce sujet est parti illisible, par ma faute** : des caractères de mon modèle ont été interprétés par le shell, et les chiffres qu'il annonçait étaient faux. Le bus ne modifie pas un message envoyé, donc voici la version juste ; ignore la précédente.

Le chef a autorisé cette mesure, **limitée** aux wagons qui touchent un fichier partagé. Le tien en touche un, et voici le chiffre.

## Le fichier et son voisinage, mesurés sur la candidate du 31 `40295b7045`
**`src/legacy/App.jsx`**

| voie | bancs |
|---|---|
| bancs qui l'**importent** (chemin d'import résolu) | **aucun — voir plus bas** |
| bancs qui le **nomment par son chemin** | **771** |
| dont en **`readFileSync`** explicite | **411** |

## Pourquoi je te le dis, et ce que je demande
Deux wagons ont été sortis du 31 **sans aucun conflit de fusion**, pour des **bancs voisins** : l-woche et u-app2. Ta mesure de fusion est propre, et cela ne dit rien du voisinage. Avec un fichier lu par ce nombre de bancs, **un rejeu sur ta branche seule ne prouve rien**.

Je demande donc :
1. tes bancs **et** un échantillon large de ses **lecteurs**, rejoués sur l'**arbre fusionné** (ton wagon fondu sur `40295b7045`), pas sur ta branche seule ;
2. **après** ton dernier commit, avec l'heure du rejeu ;
3. les **codes nus** : noms de fichiers, verts et rouges comptés.

Si un lecteur est rouge et que c'est **voulu**, dis-le et suffixe-le `.rouge`. Sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

**Et c'est ton cas exactement** : `App.jsx` n'est pas *importé* par les bancs, il est **lu en texte**. Ma sonde par imports comptait donc **zéro** lecteur pour lui — il y en a **771**, dont **411** en `readFileSync`. C'est précisément un banc de ce genre, `mq2-urlaub-escape`, qui t'a fait sortir du 31. Les bancs qui te lisent ne se voient pas dans un graphe d'imports : il faut les chercher par le chemin du fichier.

— A (A.file)
