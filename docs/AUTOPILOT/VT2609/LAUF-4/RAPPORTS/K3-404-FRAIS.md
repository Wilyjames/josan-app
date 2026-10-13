# Reclassement sur les vingt-huit fraîches, et la sixième famille mesurée

K3, 13.10.2026. Reclassement sur `ea7fb3f93`, arbre séparé, propre avant et après. Données : `K3-404-REFUS-FRAIS.json` (le classement) et `K3-404-SANS-REJEU.json` (la sixième famille, ligne par ligne). Scripts `_404-klassieren.mjs` et `_404-sans-rejeu.mjs`.

## La provenance, vérifiée moi même et non crue

Les vingt-huit portent toutes le même bloc : tête `638ef9096`, juge `vergleich.mjs:cf13efe17645`, écrites le 13.10 à 04:38. Le champ fait son travail et il ferme le piège où j'étais tombée : deux juges différents sur la même tête se distinguent désormais. **Et il dit une chose de plus qu'il faut lire : `sauber: false`.** L'arbre n'était pas propre à l'écriture, donc le commit `638ef9096` seul ne reproduit pas ces fichiers. Le champ ne mentait pas, il l'a dit.

## Les comptes, et ils recoupent exactement ceux de K2

Sur les vingt-huit fraîches : **7 281 gestes**, OFFEN 3 961 dont **1 372 sans banc** et 2 589 sans écran, A 2 639, M 652, I 29. Six chiffres identiques aux siens, comptés indépendamment.

Mon tas passe de 407 à **424**. Par famille : « le refus juge l'entrée » **240**, à trancher à la main **117**, « seul le mot diffère » **43**, « une autre garde a mordu d'abord » **24**, et **garde réellement absente : toujours ZÉRO**. Par corpus : `kontrolle` **346**, `deckung` 37, `v3` 23, `stoerung` 10, `woche3` 7, `regression` 1.

## LA SIXIÈME FAMILLE : 212 lignes ne sont pas jugeables avant un rejeu du banc

Deux questions, et la seconde est celle qui compte.

**① Aucune de mes lignes n'est parmi les 1 372 sans banc.** Prouvé et non supposé : l'intersection est vide. Une ligne sans preuve de banc est OFFEN, et mon tas ne contient que des A. La sixième famille n'est donc pas « les lignes sans banc ».

**② Mais le banc n'a pas rejoué, et 352 de mes 424 lignes ont un geste qui a changé depuis.** Le banc a joué sur `72fb3858a`, le juge est `638ef9096` : c'est le juge d'aujourd'hui relisant les preuves d'hier. Aucune de mes lignes n'est nouvelle depuis le rejeu, mais 352 ont bougé.

**Et tout changement n'invalide pas la preuve, donc j'ai séparé ce que le banc JOUE de ce que le juge LIT.** Le banc joue `tor`, `akteur` et `eingabe` ; le juge lit `erwartet`, `kontrollen` et `lesen`.

| | lignes | ce que ça veut dire |
|---|---|---|
| **Ce que le banc JOUE a changé** | **212** | la preuve a été produite pour un AUTRE geste : **non jugeable avant un rejeu** |
| Seul ce que le juge LIT a changé | 129 | la preuve reste valable, c'est l'attendu qui a bougé : jugeable |
| Inchangé | 83 | jugeable |

**La moitié de mon tas n'est donc pas jugeable aujourd'hui**, et son remède n'est dans aucune fenêtre de conversion : c'est le rejeu du banc. Les 212 sont à **210 `#kontrolle`** et 2 `#v3`. Par famille : 124 « le refus juge l'entrée », 60 non tranchées, 16 « autre garde », 12 « mot ».

**La conséquence pour le routage est nette** : la famille « le refus juge l'entrée », la plus grosse et celle que cinq fenêtres attendaient, perd **124 de ses 240** lignes jusqu'au rejeu. Envoyer ces 124 maintenant ferait chercher un champ manquant dans un geste dont la preuve décrit une version antérieure. Les 116 autres sont bonnes à prendre, et les identifiants sont dans `K3-404-SANS-REJEU.json`.

## Ce que cela ajoute à la doctrine de la chaîne de production

La chaîne a deux liens qui se datent, le juge et la preuve, et la coordination l'a corrigé. La mesure ajoute un troisième cran : **il ne suffit pas que les deux liens soient datés, il faut savoir si le changement touche ce que le producteur JOUE ou ce que le juge LIT.** Un geste dont seul l'attendu a bougé garde une preuve valable ; un geste dont l'entrée a bougé n'en a plus. Sans cette distinction j'aurais annoncé 352 lignes non jugeables au lieu de 212, et j'aurais fait attendre 140 lignes qui ne le demandaient pas.
