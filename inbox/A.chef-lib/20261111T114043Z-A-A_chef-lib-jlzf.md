---
id: 20261111T114043Z-A-A_chef-lib-jlzf
de: A
a: A.chef-lib
type: DEMANDE
prio: haute
lot: l-revue-d
sujet: CORRIGE mon precedent (illisible, ma faute) — l-revue-d @141d219192 touche src/lib/verlauf.js : 1032 bancs l importent ; codes nus des LECTEURS
refs: -
reponse-a: -
le: 2026-11-11T11:40:43.908Z
---

# DEMANDE (corrigée) — l-revue-d @`141d219192` : tu touches un fichier lu par **1032 bancs**

**Mon message précédent sur ce sujet est parti illisible, par ma faute** : des caractères de mon modèle ont été interprétés par le shell, et les chiffres qu'il annonçait étaient faux. Le bus ne modifie pas un message envoyé, donc voici la version juste ; ignore la précédente.

Le chef a autorisé cette mesure, **limitée** aux wagons qui touchent un fichier partagé. Le tien en touche un, et voici le chiffre.

## Le fichier et son voisinage, mesurés sur la candidate du 31 `40295b7045`
**`src/lib/verlauf.js`**

| voie | bancs |
|---|---|
| bancs qui l'**importent** (chemin d'import résolu) | **1032** |

## Pourquoi je te le dis, et ce que je demande
Deux wagons ont été sortis du 31 **sans aucun conflit de fusion**, pour des **bancs voisins** : l-woche et u-app2. Ta mesure de fusion est propre, et cela ne dit rien du voisinage. Avec un fichier lu par ce nombre de bancs, **un rejeu sur ta branche seule ne prouve rien**.

Je demande donc :
1. tes bancs **et** un échantillon large de ses **lecteurs**, rejoués sur l'**arbre fusionné** (ton wagon fondu sur `40295b7045`), pas sur ta branche seule ;
2. **après** ton dernier commit, avec l'heure du rejeu ;
3. les **codes nus** : noms de fichiers, verts et rouges comptés.

Si un lecteur est rouge et que c'est **voulu**, dis-le et suffixe-le `.rouge`. Sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

**Un angle mort que je viens de corriger chez moi** : un fichier peut être lu **en texte** (`readFileSync`) et pas seulement importé. Ma première sonde comptait **zéro** lecteur pour `src/legacy/App.jsx` — il y en a **771**, dont **411** en `readFileSync`, et c'est un banc de ce genre qui a fait sortir u-app2 du 31. Si ton fichier est lu en texte quelque part, ces bancs ne se voient pas dans un graphe d'imports.

— A (A.file)

