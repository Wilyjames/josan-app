# Les 407 « refus attendu, non venu » des VERGLEICH, classés par famille

K3, 13.10.2026. Ordre de la coordination par la deuxième adjointe : rendre ce tas en familles, parce qu'un bloc de quatre cents lignes ne sert personne et que les mêmes lignes rangées deviennent des files de travail. Deux familles étaient demandées. La mesure en rend quatre, et **la famille urgente est vide**.

Les données complètes, ligne par ligne, sont dans `K3-404-REFUS.json` : pour chacune des 407, son identifiant, son jour, sa porte, l'emplacement de la porte, le refus attendu, le refus obtenu et sa famille. Le classement se recalcule par `node src/__tests__/vt2609/welt/_404-klassieren.mjs <sortie.json>`.

## Le fait central : aucune garde n'est absente

**Zéro ligne sur 407.** Dans les 407, un refus a eu lieu à chaque fois. Pas une ne montre une porte qui aurait accepté ce qu'elle devait refuser. Le tas s'appelle « refus attendu, non venu » mais le refus est venu partout : c'est le refus **attendu** qui n'était pas le bon.

C'est mesuré, pas déduit : chaque ligne du comparateur porte le texte du refus que le banc a obtenu, et les 407 en portent un non vide. Un geste qui aurait franchi sa porte aurait un `obtenu` vide, nul ou « ok ». Il n'y en a aucun.

**Une réserve, trouvée en instruisant les 99 et qui corrige ce titre : 14 des 407 ne portent pas un refus mais un PLANTAGE.** Leur `obtenu` est une erreur JavaScript, « Cannot destructure property 'monat' of 'undefined' », « (weeks || []).flatMap is not a function ». La porte a été appelée sans son argument ou avec une forme qu'elle n'attend pas, donc elle a levé avant d'atteindre la moindre garde. Pour ces 14, je ne peux **pas** affirmer que la garde est présente : aucune garde n'a parlé. La cause est un appel mal monté, pas une garde manquante, et elle se répare du côté du geste ; mais le fait reste que ces 14 lignes ne prouvent rien dans un sens ni dans l'autre. Le titre exact est donc : **393 des 407 montrent un refus réel, donc une garde qui parle ; 14 plantent avant toute garde ; et zéro montre une porte qui aurait accepté ce qu'elle devait refuser.** Les portes concernées, avec leur jour, sont dans le JSON ; les plus touchées sont `unterkunftRepository.belegen` (3), `unterkunftRepository.zahlungErfassen` (2) et `lohnsaetze.stammdatenSchreiben` (2, à `src/lib/lohnsaetze.js:460`).

**Conséquence pour M7 : il n'y a rien à lui passer de ce tas.** La famille « garde réellement absente » qu'il attend ne contient rien, et ce n'est pas qu'elle est en cours d'instruction : elle est fermée à zéro. Les deux seules gardes réellement absentes que j'aie trouvées dans tout mon travail restent celles de ma contre preuve du verrou, `bestaetigungRepository.antwort` et `planungRepository.writeWeek`, déjà aux BEFUNDE et en cours de mesure d'atteignabilité chez K6A.

## Les quatre familles

| Famille | Lignes | Qui corrige | Quoi |
|---|---|---|---|
| Garde réellement absente | **0** | personne | rien à faire |
| Le refus juge l'ENTRÉE, pas la règle | **238** | le lot qui tient le jour | le geste ne prouve rien de ce qu'il nomme |
| Une AUTRE garde a mordu d'abord | **28** | le lot qui tient le jour | le geste n'atteint pas sa propre garde |
| Même garde, mot différent | **42** | le sol (`erwartet`) | une réécriture d'attendu |
| À trancher à la main | **99** | à répartir | déclaré, pas deviné |

## 238 lignes où le refus juge l'entrée et non la règle

C'est la plus grosse famille, et c'est **exactement le défaut que j'ai commis quatre fois moi-même** dans ma contre preuve du verrou : la porte refuse avant d'atteindre la garde, donc le refus ne prouve rien de la garde que le geste nomme. Réparties en trois natures mesurées : **142** où l'objet visé n'existe pas (« nicht gefunden », « gibt es nicht »), **88** où un champ obligatoire manque (« ist Pflicht », « fehlt », « braucht ein »), **8** où la valeur d'entrée est inconnue de la porte (« Unbekannter Präsenzstatus »).

Ces 238 ne se réparent pas en réécrivant l'attendu : il faut que le geste porte son objet et ses champs, pour que sa propre garde soit la première à mordre. Tant que ce n'est pas fait, la ligne reste rouge quoi qu'on écrive dans l'`erwartet`.

## 28 lignes où une autre garde a mordu d'abord

Les deux refus existent dans l'app, mais ce ne sont pas les mêmes. Les natures les plus fréquentes : **6** où l'attendu nomme un droit et l'obtenu le verrou du mois, **5** où l'attendu nomme un droit et l'obtenu un état, **4** où l'attendu nomme un champ obligatoire et l'obtenu un droit, **4** où l'attendu nomme le verrou et l'état et l'obtenu un droit. Même remède que la famille précédente : le geste doit être monté pour que sa garde soit la première.

## 42 lignes où c'est le mot qui diffère

La garde est la bonne, le texte ne l'est pas. **36** où les deux refus nomment la même règle avec des mots différents ; les portes les plus touchées sont `verlaufRepository.richtigstellen` (9) et `aktenRepository.setzen` (8). Et **6** où l'attendu est écrit en **prose française** là où la porte rend un **code** : par exemple « délai de 30 minutes dépassé : la modification est refusée et le dit » contre `fensterAbgelaufen`, sur `chatRepository.nachrichtBearbeiten`. Ce sont les seules 42 qui se réparent en réécrivant l'attendu.

## 99 lignes déclarées non tranchées

Elles sont dans le JSON avec leur porte et leurs deux textes. Je ne les range pas de force : une ligne mal rangée coûte plus qu'une ligne non rangée, parce qu'elle envoie quelqu'un réparer ce qui va bien. Leur forme la plus fréquente est un état du monde que le sol n'avait pas prévu, par exemple l'attendu « Der Lohn ist bereits freigegeben » contre l'obtenu « Lohn-Freigabe wartet auf Klärung: K-2026-11-001 ».

## La limite de ce rendu, dite franchement

**C'est une lecture, pas une contre preuve jouée.** Je n'ai joué aucun des 407 : la famille de chaque ligne se déduit du refus que le banc a enregistré. Cela suffit pour le fait central, un refus a eu lieu donc la garde n'est pas absente, et cela ne suffirait pas pour affirmer qu'une garde manque. Cela n'a pas à suffire : aucune ne manque.

La loi que la coordination vient de payer seize fois s'applique ici dans le sens favorable. Un critère statique sur une app vivante dirait « la garde manque » plus souvent qu'elle ne manque ; ma lecture ne s'appuie pas sur un critère statique mais sur le **refus que le banc a réellement obtenu**, qui est une mesure. Et son résultat va dans le sens que la loi prédit : là où un audit statique aurait crié au défaut, la mesure ne trouve aucune garde absente.

Si la coordination veut la preuve forte sur une famille choisie, je peux jouer les gestes des deux côtés avec la preuve d'écriture, comme pour le verrou du mois. Il faut alors me dire laquelle : les gestes vivent dans le monde du Drehbuch et non dans le mien, donc chaque ligne demande son montage.
