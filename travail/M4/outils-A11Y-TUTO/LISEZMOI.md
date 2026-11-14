# Outils du couloir A11Y-TUTO

Deposes ici au titre du point 7 de M4 (« tout pousse, outils locaux compris »).
Ce ne sont pas des bancs : rien ici n'est lance par la chaine. Ce sont des outils
de preuve, a lancer a la main quand on en a besoin.

## preuve-aus-egal-gel.mjs

Prouve, par navigateur reel, qu'une feuille CSS nouvelle est **inerte sous AUS** —
ce qu'un banc jsdom ne peut pas montrer, faute de moteur de mise en page.

    node travail/M4/outils-A11Y-TUTO/preuve-aus-egal-gel.mjs \
      --depot /home/user/josan-app \
      --gel <sha-du-gel> \
      --candidat m4/t41-a11y-p87-schalter-1114

Sortie attendue pour P87 : 7 largeurs, `PREUVE` en derniere ligne, code de sortie 0.

Ce qu'il verifie, et pourquoi chaque point existe :

1. **AUS identique au gel**, sur chaque largeur, variables internes comprises.
   C'est la question posee. Sans l'attribut, la feuille ne doit rien poser du tout.
2. **EIN change bien le rendu** la ou la feuille annonce qu'elle agit.
   C'est la contre-epreuve. Sans elle, une feuille **vide** passerait le point 1 :
   un vert sans contre-epreuve ne prouve rien ici.
3. **EIN ne change rien** la ou la feuille promet de se taire (sous 1600 px pour P87).
   C'est sa promesse ecrite, verifiee dans le sens ou on ne la verifie jamais.
4. **La plomberie reste au neutre** sous le seuil. Les variables internes
   (`--gross-faktor`, `--tabellen-faktor`) passent bien de `""` a `1` des que
   l'attribut est la, a toute largeur : ce n'est pas une rupture de la promesse,
   c'est la valeur neutre. Mais on l'exige au lieu de l'ignorer.

### Deux pieges, tous deux trouves en construisant l'outil

- **Mesurer les proprietes standard ne suffit pas.** P87 n'agit que par variables
  CSS. Six proprietes resolues sur quatre largeurs donnaient « AUS identique »
  partout *et* « EIN ne change rien » partout : un vert vide. Il faut lire les
  variables elles-memes.
- **Il faut distinguer la plomberie du rendu.** Sans cette separation, l'outil
  accusait P87 d'agir sous 1600 px, alors que la seule difference etait ses deux
  variables internes posees au neutre. Un outil qui rougit a tort se fait eteindre.

### Essais de sabotage (a refaire apres toute modification de l'outil)

Un outil de preuve qui ne sait pas tomber ne prouve rien. Les trois cas, chacun
tombant sur son propre axe, code de sortie 1 :

| feuille truquee | ce qui doit rougir |
|---|---|
| `export const CSS_X = "/* rien */"` | la contre-epreuve (point 2) |
| P87 avec le prefixe `html[data-r311]` retire | AUS (point 1) |
| `html[data-r311] body{--fs-md:99px}` sans `@media` | l'effet indu (point 3) |

    node .../preuve-aus-egal-gel.mjs --depot /home/user/josan-app --gel <sha> \
      --feuille /chemin/absolu/vers/la-feuille-truquee.js --exporte CSS_X

### Ce qu'il ne prouve pas

Il mesure une **maquette**, pas l'application : `.k-tag`, `.table-scroll`, `body`,
`html`. Il repond a « la feuille est-elle inerte », pas a « l'ecran est-il juste ».
Pour l'ecran reel, c'est la sonde navigateur du banc P31
(`src/__tests__/p31-sonde-1114/`), qui ouvre l'application servie en local.

Il laisse le depot propre : les arbres de travail detaches qu'il cree sont retires
a la sortie, y compris en cas d'echec.

### Pour une autre feuille

`--feuille`, `--exporte`, `--attribut`. Revoir alors `SELECTEURS`, le gabarit
`MAQUETTE` et surtout le seuil des `TAILLES` (`attendEffet`) : il est propre a
chaque feuille, et c'est lui qui donne son sens aux points 2 et 3.
