# Mission B2 — la loi du pouce ne voit pas les dépliants (constat de la fenêtre 2, 01.10.2026)

## Le fait, mesuré

L'instrument de la loi du pouce ne compte que ce qui porte un rôle reconnu : `button`, `a[href]`, `input`, `select`, `textarea`, `[role=button]`. Un `<summary>` n'en fait pas partie. C'est une cible que le doigt touche, qu'aucune sonde ne mesure, et dont la hauteur peut donc tomber à 19 px sans qu'un seul verdict ne rougisse.

La mesure qui l'a montré : le dépliant « Suchfiche » de l'onglet Entscheidung faisait 19 px de haut au téléphone, répété sur chaque dossier, tandis que son frère de deux cents lignes plus haut en faisait 44 parce qu'il tombait, lui, sous une règle qui lui donnait une hauteur minimale. Et la sonde de staging du 01.10 avait rendu, sur ce même écran, « 827 cibles interactives, toutes à 44 px ou plus ». Elle disait vrai dans ses termes : c'est la définition de ses termes qui était trop courte.

Le dépliant fautif est corrigé (par la hauteur, pas par l'allure : un premier essai posait une classe mesurée à 28 px, et la mesure l'a refusé). Ce qui reste est l'instrument.

## Pourquoi cette mission existe, et pourquoi elle n'a pas été faite dans la même heure

Élargir l'instrument change les verdicts de TOUT LE MONDE. Il y a des `<summary>` dans au moins neuf écrans (`chat-abt-archiv`, `ln-done`, `antrag-archiv`, `vw-archiv`, `pf-korb`, `st-erledigt`, et les autres que la mesure nommera). Les élargir au milieu d'une campagne de preuve, et surtout la veille d'une bascule, aurait rougi la chaîne pour des défauts réels mais anciens, et aurait retardé la mise en ligne de travaux qui n'ont rien à voir. La fenêtre 2 a donc refusé de le faire de sa main, et elle a eu raison.

## Ce que tu livres, dans cet ordre

1. **La mesure AVANT de changer l'instrument.** Un relevé qui nomme chaque `<summary>` de la maison, son écran, sa hauteur rendue à 375 px, et s'il est au-dessus ou au-dessous de la cible du pouce. Ce relevé est le livrable n°1 : il dit l'ampleur avant qu'on en fasse un verdict, et il permet de trancher s'il faut une règle générale ou neuf corrections.
2. **L'élargissement de l'instrument** : `summary` entre dans la liste des cibles, avec son commentaire qui dit la date, la mesure et le motif. Rien d'autre n'entre dans la même main (un `<li>` cliquable, un `<td>` qui écoute un clic, un `<div onClick>` sont le même genre de dette et méritent leur propre mesure, pas une règle élargie à l'aveugle).
3. **Les corrections**, par la HAUTEUR et jamais par l'allure. Si une règle générale sur les dépliants de la maison suffit (comme celle qui donnait déjà 44 px au frère du dépliant fautif), c'est la bonne réponse : une règle vaut mieux que neuf rustines. Si un écran demande un traitement propre, il le dit et le prouve.
4. **Un cas de banc par écran corrigé**, avec son témoin : la hauteur rendue, pas la classe posée. Une classe qui « a l'air » d'un bouton sans en avoir la hauteur est exactement ce que la mesure a refusé une fois.

## Ce que tu ne fais pas

Tu n'affaiblis pas la cible (44 px est la loi du pouce, elle ne se négocie pas par écran). Tu ne masques aucun écran de l'instrument pour le faire passer. Tu ne touches pas `src/legacy/App.jsx` sans mesurer les lignes et les écrire dans ton rapport. Tu ne lances pas cette mission pendant une bascule : demande le créneau à la fenêtre 1.

## Règles

Arbre séparé, jamais `git push`, jamais `git add -A` (`git add` explicite), commits fréquents en français nommant leurs fichiers. Aucune donnée personnelle. Gardes jamais affaiblies ; six langues si un libellé bouge ; Gate Sweep zéro rouge ; bancs ciblés et mémoire mesurée avant chaque lot. La preuve finale est au navigateur, à 375 px, rectangles mesurés : un banc n'est pas un navigateur, et c'est précisément un banc trop étroit qui a créé cette dette.

## Rapport (structuré, en français)

branche, sha, fichiers, bancs, api, offen, resume. Plus le relevé du livrable n°1 tel quel, et le compte des cibles mesurées avant et après l'élargissement : si le nombre de cibles comptées ne monte pas, l'instrument n'a pas été élargi, quoi que dise le code.
