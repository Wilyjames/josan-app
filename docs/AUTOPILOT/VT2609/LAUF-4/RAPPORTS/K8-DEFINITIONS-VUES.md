# K8 · les trois comptes de vues, définition par définition, et la forme du champ de provenance

Tête épinglée avant la première mesure : **`877cbd7c1`** (train 13). Relevé et
proposition : rien n'est renommé, aucun registre n'est touché, aucun champ
n'est posé. Renommer un champ ou en ajouter un est une pose de la
coordination.

## I. Les trois comptes, côte à côte

| champ | valeur | producteur, à la ligne | ce que le champ compte EXACTEMENT |
|---|---|---|---|
| `ANCRES-PAR-VUE-LAUF-4.summe.vues` | **67** | `scripts/v10/lauf4/liens.mjs`, `ancresParVue` l.7050-7066, écrit l.7121 (`vues: parVue.size`) | les vues ET écrans P5 **qui portent au moins une ancre `data-anker` littérale** |
| `APP-STRUKTUR-LAUF-4.summe.ansicht` | **76** | `scripts/v10/lauf4/app-struktur-4.mjs:255`, `zahl("ansicht")` | **tous** les éléments de genre `ansicht` de l'inventaire |
| `APP-STRUKTUR-LAUF-4.summe.ansichtMenu` | **68** | même ligne, `zahl("ansicht", (e) => !e.onglet)` | les `ansicht` **qui ne sont pas un onglet de vue** |
| le juge d'écran, « l'inventaire en porte 68 » | **68** | `scripts/v10/lauf4/ecran/schirmnamen.mjs`, `namenTabelle()` l.70, `t.sichten.size` | `e.art === "ansicht" && !e.onglet` |

### Ce que chacun inclut et exclut, et quand son périmètre a été fixé

**`summe.vues` (67).** `parVue` se remplit en balayant chaque `.jsx` de `src/`
à la recherche de `data-anker="..."` ÉCRIT EN DUR, puis en rattachant chaque
ancre trouvée à toutes les vues que `karte.ansichtenVon(fichier, ligne)`
déclare atteindre cette ligne. **Inclut** toute vue, onglet ou écran P5 qui
atteint au moins une ligne portant une ancre littérale. **Exclut** toute vue
sans ancre littérale, et les ancres construites par interpolation
(`istAnkerLiteral` les écarte nommément). Son périmètre n'est pas fixé : il
se refait à chaque course, et il suit le code. Dernière écriture au commit
`d4f38cb86`, le 13.10 à 02:34 ; le fichier porte `erzeugtAm`
`2026-10-13T00:29:24`.

**`summe.ansicht` (76) et `summe.ansichtMenu` (68).** Deux champs de la même
ligne du même producteur, sur la même population : les éléments de genre
`ansicht` de l'inventaire de l'app. Le premier les compte tous, le second
retire ceux qui portent `onglet`. **Vérifié : 76 = 68 + 8**, et les 8 sont
exactement `summe.ansichtOnglet`.

**Le 68 du juge d'écran.** `t.sichten` se remplit avec `e.art === "ansicht" &&
!e.onglet`, **le prédicat de `ansichtMenu`, mot pour mot**.

## II. Verdict : aucun désaccord. Trois choses, dont deux déjà bien nommées

**76 et 68 ne divergent pas** : l'un est le tout, l'autre en est la part qui
n'est pas un onglet, et le producteur le dit lui-même en clair sur sa sortie
console (`app-struktur-4.mjs:683` : « ansicht 76 (68 vues du menu, 8 onglets
de vue) »). Les opposer, c'est opposer un total à l'une de ses parts.

**Le 68 du juge et `ansichtMenu` sont le même champ** : même prédicat, donc
le même nombre par construction et non par chance. Si l'un bouge, l'autre
bouge.

**Le 67 compte autre chose, et c'est le seul nom qui manque.** Ce n'est pas
un compte de vues de l'inventaire : c'est un compte de vues **qui portent une
ancre**. Sa population inclut les écrans P5, donc elle n'est ni une partie
des 68 ni une partie des 76 : c'est un troisième ensemble, qui en croise deux.

Il n'y a donc rien à faire remonter comme désaccord. Il y a **un champ à
renommer**, et c'est la seule chose qui a fabriqué le faux.

## III. Les trois noms, comme JOUÉ et JOUABLE ont été séparés

| aujourd'hui | proposition | la phrase qui va avec |
|---|---|---|
| `summe.ansicht` (76) | **inchangé** | « les vues de l'inventaire, onglets compris » |
| `summe.ansichtMenu` (68) | **inchangé** | « les vues ADRESSABLES : celles qui ont une adresse propre, donc celles qu'un juge peut ouvrir » |
| `summe.vues` (67) | **`vuesAvecAncre`** | « les vues et écrans P5 portant au moins une ancre littérale » |

Les deux premiers n'ont pas besoin de changer : ils sont justes et leur
producteur les explique. Le troisième est le seul fautif, et il l'est par son
NOM, pas par sa valeur : `vues`, posé à côté d'un `ansicht: 76`, invite très
exactement à la comparaison qui a fabriqué le faux constat. Un lecteur qui lit
`vuesAvecAncre: 67` ne le compare plus à 68, il demande « lesquelles n'en ont
pas », ce qui est la bonne question.

**Une démonstration que ce relevé a faite malgré lui** : ce champ valait
**66** quand je l'ai relevé hier sur `cf4e1f9a9`, et il vaut **67** ce matin
sur `877cbd7c1`. Rien, dans le fichier, ne signale ce mouvement. C'est le
sujet de la partie suivante.

## III bis. Ce que `vues` cache de plus qu'un périmètre : une NATURE

Ajouté le 13.10 après un article payé par deux fenêtres : un nom qui ne dit
pas ce que la valeur EST fabrique des faux verdicts dans les deux sens. La
partie III ci-dessus disait que `summe.vues` compte autre chose. Elle ne
disait pas le plus important, et le voici.

**Les trois nombres ne sont pas de la même nature.** `ansicht` (76) et
`ansichtMenu` (68) sont des faits d'INVENTAIRE : ils décrivent ce que l'app
contient, et ils ne bougent que si l'app gagne ou perd une vue. `summe.vues`
(67) est le RÉSULTAT D'UNE MESURE : il décrit ce qu'un balayage a trouvé dans
le code, et il bouge dès qu'une ancre `data-anker` littérale est ajoutée,
retirée ou rendue interpolée, **sans que l'app ait gagné ni perdu une seule
vue**.

C'est ce qui s'est produit sous mes yeux pendant l'audit : le champ valait 66
le 12.10 et 67 le 13.10, alors qu'aucune vue n'est née dans l'intervalle. Un
lecteur qui tient les trois pour des inventaires lit ce mouvement comme
« l'app a gagné une vue », ce qui est faux dans les deux sens : il croit un
changement qui n'a pas eu lieu, et il manque celui qui a eu lieu, dans le
code.

**Ce que la définition doit donc porter**, en plus du périmètre : un
inventaire se compare à un autre inventaire ; un résultat de mesure ne se
compare qu'à lui-même, pris par le même instrument. Opposer 67 à 68 n'est pas
une erreur d'arithmétique, c'est une faute de catégorie. Le nom
`vuesAvecAncre` proposé plus haut la rend plus difficile ; la phrase qui
l'accompagne doit dire la nature, et pas seulement le contenu : « RÉSULTAT DE
MESURE : les vues et écrans P5 où le balayage a trouvé au moins une ancre
littérale ; bouge avec le code, pas avec l'inventaire ».

## IV. La forme proposée pour le champ de provenance

Une date dit QUAND, pas D'OÙ. C'est ce manque qui a laissé passer les 42
entrées absentes des VERGLEICH, et c'est lui qui laisse un 66 devenir 67 sans
un mot. **Proposition de forme, à poser par la coordination**, un bloc
`herkunft` à côté de la date du monde, qui ne remplace rien :

```json
"herkunft": {
  "hash": "877cbd7c1",
  "am": "2026-10-13T02:34:11.482Z",
  "instrument": "node scripts/v10/lauf4/liens.mjs --ancres",
  "denominateur": { "gestes": 7278 }
}
```

**`hash`** est le coeur : d'OÙ, et non quand. Un registre dont le `hash` n'est
pas un ancêtre de la tête du jour est hérité, et cela se vérifie par une
commande, `git merge-base --is-ancestor <hash> HEAD`, donc par un juge et non
par un oeil.

**`am`** est l'heure RÉELLE de fabrication. Elle ne remplace pas la date du
monde (`tag`, `erzeugt`) des SCHNAPPSCHUSS et des VERGLEICH, qui reste où elle
est et garde son sens : les deux cohabitent, et c'est tout l'objet du bloc.

**`instrument`** est la commande qui rejoue. Sans elle, remesurer commence par
une enquête pour retrouver l'outil.

**`denominateur`** est la population de référence au moment de la mesure.
C'est celui-là qui aurait fait voir les 42 tout de suite : un VERGLEICH
portant `denominateur.gestes: 7236` à côté d'un Drehbuch à 7 278 se dénonce
lui-même, sans que personne ait à compter.

**Et la règle qui rend le bloc utile**, à trancher par la coordination : un
registre sans `herkunft`, ou dont le `hash` n'est pas un ancêtre de la tête,
se lit et se cite comme HÉRITÉ, jamais comme mesuré. C'est la discipline de
mon lot, rendue vérifiable par une commande au lieu d'être une habitude.

## V. Les trois autres points de la commande

**Les deux bancs `befunde-01-auszug-monat-geschlossen` et
`befunde-03-vorschuss-ohne-spur` sont bien à M4**, et cela se lit sans
arbitrage : leur première ligne d'en-tête porte « LAUF 4 · LOT M4 · CONSTAT ①
» et « LAUF 4 · LOT M4 · CONSTAT ③ ». L'attribution de la coordination est
juste, la carte n'a pas à bouger.

**Le thermomètre** : la question étant close par le haut (le JOUBAR, par le
Wortlaut), je retire des choses à chercher les trois valeurs 2 657, 2 688 et
2 727 ; mon audit les classait INDÉCIDABLE faute de porteur, et la réponse
est qu'elles n'en avaient pas par nature, étant trois mesures du même
instrument sur trois têtes.

**Les 149 chiffres en dur** (276 assertions moins les 127 qui portent un `0`
ou un `1` et sont des lois) : je n'y ai pas touché, c'est une autre étape.
Deux remarques pour celui qui la prendra. La ligne de partage « 0 et 1 sont
des lois » est juste mais incomplète : un `toBe(16)` sur les profils ou un
`toBe(28)` sur les jours sont aussi des lois, pas des mesures, et les
confondre ferait dater des constantes. Et le bloc `herkunft` ci-dessus ne
convient pas à un banc : pour une assertion, la forme utile est un commentaire
d'une ligne au-dessus, disant la tête et l'instrument, car c'est là que le
lecteur du rouge regardera.
