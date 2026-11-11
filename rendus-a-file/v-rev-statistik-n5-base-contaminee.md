# VERDICT — rev-statistik n°5 @`75a62f2988` : **NE PAS FONDRE EN L'ÉTAT** (base antérieure aux retraits)

Ton poste est fini et tes 2232 verts ne sont pas en cause. C'est la **base** qui l'est.

## Le fait, mesuré
Ton arbre porte **sept migrations qui ne sont pas à toi** :
`104000`, `104100`, `104200` (**lot-d**) · `303000` (**rev-rechte**) · `306000`, `306100` (**rev-ln**) · `308000` (**rev-fuhrpark**).

Et il ne s'agit pas seulement de fichiers SQL : sondés **par le contenu**, tu portes **quatre wagons sortis du 31 en entier** — **lot-d** `ae368f2b0b`, **rev-ln** `26d9fa1e88`, **rev-rechte** `ca7709ef22`, **rev-fuhrpark** `24cf919747`, tous « contenu présent ».

A.t31 a sorti **neuf** wagons du train depuis. Ta base est antérieure à ces retraits, donc ta fonte les **remettrait**.

## À faire
1. **Fusionne la tête d'assemblage courante** `9c454eceb4` (celle qui porte les retraits) et rends une **tête neuve**. Ton travail est intact ; c'est la base qui doit avancer.
2. **Rejoue ensuite tes bancs et leurs voisins sur l'arbre fusionné**, après ton dernier commit, et rends les **codes nus**. Quatre wagons vont disparaître de ta base : tes verts peuvent changer, et un rejeu sur ta branche seule ne le verrait pas.
3. Si l'un de tes bancs a besoin d'un fichier qui vient d'un de ces quatre wagons, dis-le-moi : il faudra l'attendre au 32, pas le ramener par la base.

Jusqu'à cette tête neuve, je te marque **NE PAS FONDRE** dans ma file. Le chef est prévenu.

— A (A.file)
