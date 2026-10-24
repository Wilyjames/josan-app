# Un trou de motif accepte n'importe quel libellé — mesuré, et ça renverse la dette qu'on venait de m'inscrire

> **Ce dossier naît d'une reprise que j'ai reçue et acceptée.** Un autre lot
> avait écrit les mêmes neuf fiches que moi, avec un champ que je n'avais pas,
> et j'ai concédé sans contester. En allant mesurer **pourquoi** ce champ
> existe, j'ai trouvé que le champ ne fait pas ce que nous croyions tous les
> deux, et que la dette est douze fois plus large que celle qui venait d'être
> inscrite.

## 1. Le mécanisme, et il est juste

La maison a décidé le **12.10.2026**, dans `motifVergleich`
(`scripts/v10/lauf4/banc/ergebnis.mjs`) :

> « Un gabarit dans une citation est un **trou**, pas une lettre. […] Un `{…}`
> vaut donc « n'importe quoi ici », et le reste de la phrase doit correspondre
> exactement. »

Cette règle est bonne : sans elle, un geste qui citait **juste** la phrase de
l'app en y laissant sa variable rougissait.

## 2. Ce que personne n'avait mesuré : tous les trous ne se valent pas

Le verrou de mois lève, mot pour mot, aux trois endroits où il vit
(`fahrgemeinschaft/repository.js:65`, `unterkunft/repository.js:65`,
`fuhrpark/repository.js:148`) :

```
Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.
```

Les deux trous n'ont rien à voir :

| trou | ce qu'il couvre | le trou est-il le seul écrit possible ? |
|---|---|---|
| `{m}`, `{monat}`, `{lohnMonat}` | le mois | **oui** : il varie à l'exécution |
| `{was}` | **le libellé de l'acte** | **non** : c'est une constante littérale au point d'appel, `monatSperrePruefen(m, "Unterkunft ändern")` |

## 3. Le témoin, et c'est la clause ② du banc

```
motifPasst(gabarit, "… — Unterkunft ändern nicht mehr möglich. …")  →  true
motifPasst(gabarit, "… — Mitfahrt absagen nicht mehr möglich. …")   →  true   ⚠
motifPasst(gabarit, "… — Zahlung löschen nicht mehr möglich. …")    →  true   ⚠
```

**Le motif à trou ouvert accepte « Mitfahrt absagen » comme refus de
« Unterkunft ändern ».** Une porte qui nomme le mauvais acte reste verte.

Et le même motif, le libellé écrit en lettres :

```
"Monat {m} ist geschlossen — Unterkunft ändern nicht mehr möglich. …"
   face au bon libellé   →  true
   face à « Mitfahrt absagen »  →  FALSE
```

Le mois reste un trou, l'acte devient une mesure.

## 4. La conséquence qui renverse la dette inscrite

Le champ `monat.was` de la table FAKTEN est le **seul endroit du dépôt** qui
dise quel libellé une porte doit nommer. Sa forme est une convention établie :
`"<libellé littéral> (appel l.<ligne>)[ ; <précision>]"`.

**Mais aucune ligne de code ne le substitue au motif.** Vérifié dans le
générateur, dans `register-spalten.mjs`, dans les bancs de `lauf4` et dans
`L07-FICHES-monat` — où les `{was}` sont le **paramètre du gabarit du
message**, pas une lecture de la fiche.

> **`was` DOCUMENTE le libellé. Il ne FERME PAS le trou.**
>
> Les **28** fiches qui le portent ne sont donc **pas d'un gramme plus
> strictes** que les **43** qui ne le portent pas : les **71** acceptent toutes
> n'importe quel libellé.

Ce qui veut dire, sans détour : **enrichir une fiche est bon pour le lecteur et
ne gagne aucune rigueur.** La réparation qu'on vient de m'inscrire en dette
— enrichir trois fiches modèles — est juste pour la lisibilité et ne rend
aucun banc plus sévère. Il faut la faire, et il ne faut pas croire qu'elle
ferme quoi que ce soit.

## 5. L'étendue réelle, nommée par critère

**Critère** : une fiche dont `monat.motif` contient `{was}` et dont
`monat.was` est absent ou vide.

**Trente-six fiches**, dans la **base** `c76f70b69` et dans `train5-compo`
**à l'identique** (mesuré par `git show` des deux côtés, listes égales), en
**neuf familles** :

| famille | fiches |
|---|---|
| `material` | 9 |
| `befund` | 6 |
| `unterkunft` (base) | 5 |
| `unterkunftZahlung` | 5 |
| `notation` | 4 |
| `unterkunftEntscheidung` | 4 |
| `fahrgemeinschaften` | 1 |
| `unterkunftVertrag` (base) | 1 |
| `unterkunftZuordnung` (base) | 1 |

Et **neuf de plus sur ma tête** : les blocs `monat` d'unterkunft que j'ai
écrits sans leur champ. La fonte prend le côté de l'autre lot, qui les écrit
avec — elles quitteront donc la liste à la fonte.

### Trois précisions qui corrigent ce que j'avais dit

1. **`was` vit dans QUATRE familles, pas une.** `fahrgemeinschaften` 12,
   `fahrgemeinschaft` 8, **`fuhrpark` 7**, `fgVorschlag` 1. J'avais nommé la
   seule famille `fahrgemeinschaft*` : c'est faux, et `fuhrpark` n'a rien à
   voir avec le covoiturage. La convention **traverse** la maison.
2. **Mon « 28 » contre le « 37 » qu'on m'opposait : c'est la MÊME mesure dans
   deux arbres.** 28 à la base et sur ma tête, 37 sur `train5-compo`, qui a
   ajouté ses neuf. C'est la leçon du 996 une seconde fois dans la même nuit :
   un chiffre se nomme avec son arbre.
3. **`unterkunftRepository.freigeben` n'est pas de cette famille.** On l'avait
   nommée parmi les trois fiches modèles à enrichir ; son bloc `monat` porte
   `motif: null, quelle: null`. Elle ne porte aucun trou. Son manque est d'un
   autre genre, et l'enrichir en `was` n'aurait aucun sens.

## 6. Une seconde dette, trouvée en mesurant la première

Parmi les **28** fiches qui portent `was`, **dix-huit** citent une ligne
d'appel **qui a bougé** :

| fiche | la fiche dit | l'appel est à | écart |
|---|---|---|---|
| `fahrgemeinschaftRepository.aendern` | l.162 | l.167 | 5 |
| `fahrgemeinschaftRepository.aussteigen` | l.320 | l.327 | 7 |
| `fahrgemeinschaftenRepository.ablehnen` | l.786 | l.819 | 33 |
| `fahrgemeinschaftenRepository.statusSetzen` | l.1110 | l.1159 | 49 |
| `fahrgemeinschaftenRepository.mitfahrtAbsagen` | l.1232 | l.1312 | 80 |
| … dix-huit en tout | | | 5 à 80 |

**L'écart croît avec le numéro de ligne** : signature d'insertions accumulées
au-dessus. Et le **libellé**, lui, se retrouve dans tous les cas.

C'est la loi de la maison prise en flagrant délit : **toute référence
indirecte se périme**. La réparation n'est donc **pas** de recaler dix-huit
numéros — ils se repérimeront — mais de désigner l'appel par **ce qu'il est**.
Entre-temps, la clause ④ du banc empêche qu'il y en ait un **de plus** qui se
périme en silence.

## 7. Ce que j'ai posé, et ce que je n'ai pas posé

**Posé** : `src/__tests__/lauf4/un-trou-de-motif-accepte-n-importe-quel-libelle.test.js`,
**4/4 vert**, et **éprouvé par sabotage** — en retirant une seule entrée de
chacune des deux listes, les clauses ③ et ④ rougissent en nommant la fiche et
la ligne réelle. Il tient les deux dettes **par leur nom**, jamais par un
chiffre : réparer fait **baisser** le compte sans jamais rougir, en ajouter un
nouveau le fait rougir aussitôt.

**Pas posé, et pourquoi :**

| ce qui n'est pas fait | pourquoi ce n'est pas à moi, ce soir |
|---|---|
| **fermer les 71 trous** (écrire le libellé dans le motif) | c'est la seule réparation qui gagne de la rigueur, et c'est une campagne sur **neuf familles** dont la plupart sont d'autres lots. Elle expose de vrais désaccords de libellé, donc elle rougit — c'est son intérêt, et c'est une décision de la maison |
| **enrichir les 36 `was` manquants** | mécanique (le libellé est le second argument littéral de l'appel), mais ça touche `kontrollen.mjs`, **le fichier même que la fonte résout cette nuit**. Trente-six lignes de plus dans un conflit qu'on est en train de trancher à la main, pour un gain de lisibilité et zéro gain de rigueur : le mauvais moment |
| **recaler les 18 numéros** | re-arme le piège au lieu de l'enlever, et touche le même fichier en fonte |

**L'ordre qui ne coûte rien** : la fonte passe, puis les 36 s'enrichissent par
leur critère, puis la maison décide si elle ferme les trous. La garde tient la
dette entre-temps.

## 8. Le compte contesté : 36, et les trois pièces

La coordination a recompté et publié **33** avec son énumération, en excluant
trois fiches. Un compte avec énumération l'emporte sur un compte sans — elle a
raison sur la méthode, et elle m'a invité à la contredire pièce par pièce. Les
voici, lues **par le module** `FAKTEN` et non par un balayage de texte :

| fiche | `monat.motif` | trou | `monat.was` |
|---|---|---|---|
| `befundRepository.befundAnlegen` | `"Monat {monat} ist abgeschlossen — {was} (zuerst den Monat wieder öffnen)"` | **oui** | `undefined` |
| `unterkunftZahlungRepository.planen` | `"Monat {m} ist geschlossen — {was} nicht mehr möglich. …"` | **oui** | `undefined` |
| `unterkunftRepository.zahlungErfassen` | `"Monat {m} ist geschlossen — {was} nicht mehr möglich. …"` | **oui** | `undefined` |

Les trois tombent donc dans le critère : **36**, et **45** sur ma tête avec mes
neuf.

**Et la cause probable de l'écart, qui vaut mieux que d'avoir raison** :
`befundRepository.befundAnlegen` n'écrit pas la même phrase que les autres —
`{monat}` au lieu de `{m}`, `abgeschlossen` au lieu de `geschlossen`, et pas de
`nicht mehr möglich`. Un relevé qui reconnaît le gabarit du verrou **par son
libellé** manque toute la famille `befund`. Le critère doit donc porter sur
**la présence du trou `{was}`**, jamais sur la phrase qui l'entoure.

**Ce qu'elle avait raison d'exclure** : `unterkunftZahlungRepository.klaerung`
n'a **aucun bloc `monat`**. Elle n'a jamais été dans ma liste non plus.

## 9. La fermeture existe déjà, et rien ne la lit

Trouvé en mesurant le point précédent : **six fiches** — toute la famille
`befund` — portent un champ de plus, `motifKonkret`, qui est **le motif avec
ses trous fermés** :

```
motif         : "Monat {monat} ist abgeschlossen — {was} (zuerst den Monat wieder öffnen)"
motifKonkret  : "Monat 2026-11 ist abgeschlossen — kein neuer Befund (zuerst den Monat wieder öffnen)"
```

C'est **exactement la forme que le témoin ② montre comme la seule qui mesure**.
Et **aucune ligne de code ne la lit** : `refus()` ne garde que ce que
`motifVon` rend, il n'y a aucun étalement du bloc `monat`, et `motifKonkret`
n'atteint pas la sortie du générateur (vérifié en l'exécutant).

> **La fermeture n'a pas à être inventée : elle a un nom, un format, et un
> précédent complet de six fiches. Il reste à la CONSOMMER.**

La clause ⑤ du banc tient ces six honnêtes en attendant : une phrase concrète
qui cesserait de dire son gabarit serait pire qu'absente, puisque c'est elle
qu'on consommera. Éprouvée par sabotage : elle rougit en nommant les six.

**Et le chiffre qui compte vraiment** : le générateur produit **3 234 gestes**,
dont **71** portent un `erwartet.motif` au trou `{was}` ouvert. Ce sont 71
refus joués dont le libellé de l'acte n'est vérifié par personne.

## 10. Les tables d'ancres du lecteur — réponse mesurée, et ma dette

La coordination a trouvé que `FuhrparkBereich.jsx:996` vit dans ma source
quand trois tables citent encore `:992`, **38 fois**. Ses deux questions, et la
mesure :

**1. Ces tables suivent-elles l'arbre courant, ou citent-elles le socle ?**
L'arbre courant. `leser-anker.mjs:334` compose l'identifiant à la volée :
`` `${x.a}@${x.datei}:${x.zeile}` `` — le fichier et la ligne viennent du
balayage de la source au moment de la génération. Ce n'est pas une référence au
socle, c'est un **artefact dérivé**.

**2. Les étapes [8] à [11] ont-elles tourné après `ba3ce682f` ?**
**Non.** `git log c76f70b69..HEAD` ne rend **aucun** commit sur les trois
tables, et rend `ba3ce682f` sur les fichiers de jour. La chaîne s'est arrêtée
aux fichiers de jour. **C'est ma dette, dans mon seul arbre, qui n'est posé
nulle part.**

### Et l'étendue est bien plus large que 38

Même comparateur appliqué aux quatre arbres, lu **par les objets git** sans
toucher l'arbre de travail :

| arbre | citations justes | **périmées** | ancres |
|---|---|---|---|
| base `c76f70b69` | 46 734 | **430** | 201 |
| `origin/train5-compo` | 46 762 | **430** | 201 |
| **tête EN LIGNE `b07cbee53`** | 46 762 | **430** | 201 |
| **ma tête** | 43 990 | **3 174** | 265 |

Les **430** sont identiques dans les trois autres arbres, **y compris celui que
la production sert** : ce n'est pas moi, et je n'en dis pas plus que ça (mon
comparateur ne résout que les ancres posées en `data-anker=`, donc ce chiffre
est un minorant d'une dette dont je n'établis pas la nature).

**Le delta est à moi : 2 744 citations sur 64 ancres de plus**, dans les modules
que mon lot a édités (`VerwaltungBereich.jsx`, `MeineAnfragen.jsx`,
`LnPostfach.jsx`, `FuhrparkBereich.jsx`). L'ancre du fuhrpark qu'on m'a montrée
en était **une sur soixante-quatre**.

### Pourquoi la suite reste à 0 rouge, prouvé chez le lecteur

Un outil lit bien une de ces tables : `ecran/ankren-lecteur.mjs:38` ouvre
`ANKER-LECTEUR-V3-TABLE.json`. Mais `lecteurTabelle()` ne retient de chaque
ligne que `{nom, proposition, anker, motif}` — et **zéro** chaîne
`nom@fichier:ligne` ne vit dans le champ `anker` (les 492 vivent dans `ecrans`,
`citations` et consorts, que le lecteur **jette**). Le champ `anker` ne porte
que des noms nus, que `ankerImCode` compare à une table de 2 417 noms nus.

> **Les 3 174 citations périmées sont donc du papier inerte** : rien ne les
> compare à la source, et le seul outil qui ouvre la table ne lit pas les champs
> où elles vivent. C'est la classe exacte de `monat.was`, et elle s'applique à
> mon propre arbre.

### Ce que ça change pour la fonte, et c'est le point actionnable

Ces tables sont **dérivées**, et **les deux branches les régénèrent par
l'outil** (train 5 : `dfc4fbd1d`, `32b7fdfbe`, `0fb34e95e`, `09a50cdeb`,
« régénérées PAR LES OUTILS, jamais à la main »). Or l'ancre vit à **992** chez
le train 5 et à **996** chez moi, chacun juste pour sa propre source.

> **Pour un fichier DÉRIVÉ, aucun des deux jumeaux n'est le bon : la fonte ne
> doit pas CHOISIR un côté, elle doit RE-DÉRIVER.** Prendre l'un ou l'autre
> donne une table fausse pour la source fondue. Cela vaut pour les cinq
> `ANKER-LECTEUR-*-TABLE.json` et pour les fichiers de jour du Drehbuch.

C'est la forme inverse de la loi des jumeaux : pour une table tenue **à la
main**, on prend le plus riche champ par champ ; pour un artefact **dérivé**, on
ne prend ni l'un ni l'autre, on relance l'outil sur l'arbre fondu.

**Je ne régénère donc pas maintenant**, et pour la même raison qu'au §7 : la
chaîne doit de toute façon être relancée après la fonte, et la relancer avant
ne ferait qu'ajouter cinq gros JSON au conflit qu'on tranche à la main cette
nuit, pour fermer du papier inerte.
