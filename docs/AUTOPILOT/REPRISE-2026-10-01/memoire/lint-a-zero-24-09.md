---
name: lint-a-zero-24-09
description: "24.09 (b313d75a) : le lint du projet repasse a ZERO (23 erreurs, 6 avertissements) ; trois des remarques etaient de vrais defauts ; et core.hooksPath derive en ABSOLU, ce qui casse tout worktree"
metadata:
  type: project
---

**Ordre de le propriétaire, 24.09.2026 : « corrige tout, tout doit etre vert ».**
Fait, commit `b313d75a`. `npx eslint .` ne dit plus rien du tout. Suite
complete sur ce code : 20 790 verts / 20 795, 4 sautes.

**TROIS DES VINGT-NEUF REMARQUES ETAIENT DE VRAIS DEFAUTS**, et c est la
raison de ne jamais traiter le lint comme du menage :
- une clef `grund` posee DEUX FOIS dans le meme objet litteral : le motif
  voulu etait ecrase en silence par un reste de brouillon (`no-dupe-keys`) ;
- un acces de propriete commence sur la ligne SUIVANTE, apres la parenthese
  fermante (`no-unexpected-multiline`, material/repository.js) : cela tenait
  par chance, une virgule de plus et l insertion automatique de point-virgule
  changeait le sens sans erreur ;
- `VerwaltungBereich` tenait la liste des fonctions DU MAGASIN par reference,
  sans copie. Le compilateur React refusait d optimiser tout le composant en
  nommant cette dependance (« may be modified later »). La copie memorisee
  ferme aussi un partage de tableau entre l ecran et l etat.

**LE REGLAGE QUI DERIVE, ET QU IL FAUT SURVEILLER.** Le seul rouge de la
suite entiere etait `n298` ⑪ : `git config --get core.hooksPath` rendait
`C:\Users\wilfr\josan-app\scripts\githooks` au lieu de `scripts/githooks`.
Un chemin ABSOLU casse les crochets dans TOUT worktree (ceux de deploiement
dans Temp les premiers). C est la DEUXIEME fois de la nuit du 23 au 24 : la
fenetre Seitenabdeckung l avait deja remis en relatif vers 21 h. CAUSE MESUREE le 24.09 par la
fenetre Gate Sweep : `.git/config` reecrit a 01:35:24 et `.claude/worktrees`
modifie la MEME minute — c est la creation ou le retrait d un arbre d agent,
meme distant, qui repose le chemin en absolu. Aucun script du depot ne le
fait (`grep core.hooksPath` sur scripts et package.json ne rend rien). Remede : `git config core.hooksPath
scripts/githooks`. A verifier AVANT un build de deploiement.

**How to apply:**
- Le code de sortie de la tache de fond a dit ZERO alors que le fichier
  disait UN. Lire le fichier, toujours ([[deploiement-code-sortie]]).
- `n298` dure ~20 s meme SEUL sur machine libre : c est son cout normal, il
  appelle git en boucle. Ne pas le ranger parmi les lenteurs sous charge.
- Le motif `let x = valeur; try { x = … } catch { x = … }` fait rougir
  `no-useless-assignment` : l initialisation n est jamais lue. Six cas.
- Un fichier qui exporte A LA FOIS un composant et une fonction casse le
  rafraichissement a chaud (`react-refresh/only-export-components`) : la
  fonction demenage, elle ne se re-exporte pas.
Lie : [[un-constructeur-supabase-na-pas-de-catch]], [[rouge-se-corrige-sans-demander]].

**EN LIGNE LE 24.09 vers 02h40** — paquet `index-Bc8aVToH.js`, trois lectures
concordantes sur josan-cockpit.de, www et le staging, bascule portee par la
fenetre Gate Sweep. `b313d75a` ET `36276e33` sont tous deux ancetres de la tete
d origin. Verification par le contenu, morceau par morceau, les deux mondes
identiques octet pour octet : `baustelleCascade-DPBjQu5T.js` (27 632 o) porte
`p_geste:`kaskade`` et zero « baustelle_kaskade » ;
`DateiVorschau-C4AoTigQ.js` (3 031 o) porte `atob`, donc `dataUrlZuBlob` y est
bien INTEGRE (module a importateur unique), et surtout ZERO occurrence de
`fuer:` — l objet d etat que le correctif supprime a disparu du paquet.

**LE TEMOIN D UN RETRAIT EST UNE ABSENCE, et c est utilisable.** J avais dit a
la fenetre Gate Sweep qu un commit de retrait n avait pas de temoin honnete et
qu il fallait se contenter de l ascendance. C etait trop pessimiste : la
DISPARITION d une chaine qui etait la avant (`fuer:`) prouve le correctif aussi
surement qu une apparition, a condition de l avoir mesuree AVANT la bascule ou
de la lire dans le commit precedent.

**Et un nom de morceau ne prouve rien** : j avais propose « un morceau nomme
data-url » comme temoin ; la fenetre Gate Sweep a corrige a temps — un module
qui n a qu UN importateur est integre au morceau voisin par le bundler, il n a
donc pas de nom a lui.
