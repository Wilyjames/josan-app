# K8 · vérification du chiffre des `was` : le plafond n'est pas 80, il est d'au moins 4 015

Nommé vérificateur par la coordination parce que ni l'auteur du chiffre ni son
relayeur ne doivent l'être. Relevé : rien n'est corrigé, aucun fichier d'un
autre lot n'est touché.

**Tête : `be14bb5d0`** (mon merge de `origin/v2-socle` à `a36b4b89a`, plus mes
seuls documents). Toutes les valeurs ci-dessous sont mesurées sur elle.

**Je n'ai pas pu demander sa commande à K9 : ma session de nuage refuse
l'envoi vers une autre fenêtre.** Mais la règle d'appariement n'avait pas à
être demandée : elle est dans le comparateur, et c'est là que je suis allé.

## I. La règle, lue à la source et non devinée

`scripts/v10/lauf4/vergleich.mjs:177` :

    const wertVon = (liste, was) => {
      const t = (liste || []).find((x) => x && norm(x.was) === norm(was));

avec `norm` à la ligne 77 : `NFC`, `trim`, espaces repliés, minuscules.
**L'appariement exige donc LE MÊME MOT**, à la casse, aux accents composés et
aux espaces près. Réponse à la question ③ : exact, pas lâche.

## II. MAIS `wertVon` NE FOUILLE PAS `lesen[]`, et c'est tout le sujet

Les trois appels, lignes 250, 284 et 286 :

    const b = wertVon(banc.werte, w.was);     // ② le banc
    const s = wertVon(ecran.werte, w.was);    // ⑤ l'écran
    const b = wertVon(banc.werte, w.was);

`w` parcourt les valeurs ATTENDUES du geste (`erwartet.werte[]`, enrichies de
l'oracle). La liste fouillée est **ce que le JOUEUR a rapporté**, `banc.werte`
et `ecran.werte`. **`lesen[]` n'est jamais la liste fouillée.**

Conséquence, et elle est la raison d'être de ce relevé : le couple 227 / 80
mesure le lien entre `erwartet.werte[].was` et `lesen[].was`, **un lien que le
comparateur ne consulte jamais pour chiffrer**. Le nombre est juste ; il
répond à une autre question que celle du plafond.

## III. Les deux mesures, et laquelle se reproduit

**Le chiffre de K9 se reproduit au geste près sur ma tête.** Sous sa règle
(un lecteur du même geste porte un `was` égal à celui de la valeur) :

| corpus | gestes | valeurs | lecteurs | lecteurs avec `was` | appariés |
|---|---|---|---|---|---|
| `deckung` | 822 | 0 | 724 | 0 | 0 |
| `kontrolle` | 3 173 | 1 973 | 4 912 | 0 | 0 |
| `regression` | 10 | 11 | 19 | 0 | 0 |
| `stoerung` | 177 | 225 | 268 | 0 | 0 |
| `v3` | 2 675 | 1 864 | 6 423 | **227** | **80** |
| `woche3` | 424 | 1 056 | 1 244 | 0 | 0 |
| **TOTAL** | 7 281 | **5 129** | 13 590 | **227** | **80** |

**227, 80 et 5 129 : les trois chiffres de K9, exactement.** La mesure de
l'adjointe (143, 3, 4 082) ne se reproduit pas sur cette tête ; sa méthode
étant écrite, la différence est probablement de tête, son extraction datant
d'avant plusieurs trains.

**Et son inquiétude sur le vocabulaire est fondée et générale** : sur les 227
lecteurs qui portent un `was`, **80 seulement** égalent celui d'une valeur
attendue du même geste. Les 147 autres sont bien le cas « région contre
donnée » qu'elle avait isolé, et ses exemples sont la forme exacte :

    2026-12-03|material|ausgabe-qr|M02-absperrmaterial#v3
        valeur  was = « VT2609 Absperrmaterial chez M02 »
        lecteur was = « source material par baustelle »

Autre fait, qui pèse sur le remède : **les 227 sont TOUS du corpus `v3`**.
Aucun lecteur de `kontrolle`, `deckung`, `woche3`, `stoerung` ni `regression`
ne porte un `was`.

## IV. LA MESURE QUI RENVERSE LA PRÉMISSE

Mesuré contre ce que le comparateur lit VRAIMENT, c'est-à-dire les valeurs
rapportées par le joueur, lues dans les 28 artefacts `BEWEIS-BANC-*.jsonl`
(6 783 gestes joués) :

| corpus | valeurs | valeurs jouées | `banc.werte` | **CHIFFRABLES** |
|---|---|---|---|---|
| `kontrolle` | 1 973 | 1 951 | 1 604 | **1 604** |
| `v3` | 1 864 | 1 718 | 1 318 | **1 318** |
| `woche3` | 1 056 | 1 047 | 886 | **886** |
| `stoerung` | 225 | 225 | 196 | **196** |
| `regression` | 11 | 11 | 11 | **11** |
| `deckung` | 0 | 0 | 0 | 0 |
| **TOTAL** | **5 129** | 4 952 | 4 015 | **4 015** |

**Le plafond n'est pas 80 sur 5 129, il est d'au moins 4 015 sur 5 129, soit
78 %.**

Et le détail qui explique pourquoi : dans CHAQUE corpus, le nombre de
`banc.werte` égale exactement le nombre de chiffrables. **Toute valeur que le
banc rapporte s'apparie déjà.** Le joueur et le Drehbuch parlent donc le même
vocabulaire, par construction : le joueur émet ses valeurs SOUS LES `was` que
le geste attend. Il n'y a pas de goulot de vocabulaire du côté qui compte.

L'écart restant, 5 129 moins 4 015, soit **1 114**, n'est pas un désaccord de
mots : c'est 177 valeurs de gestes non encore joués, plus des valeurs que le
banc n'a pas rapportées. C'est un manque de JEU, pas de DÉCLARATION.

## V. Les trois réponses demandées

**①** Je n'ai pas pu demander sa commande à K9, ma session ne pouvant écrire à
aucune fenêtre. Je l'ai remplacée par mieux : la règle lue dans le comparateur,
qui ne dépend de la mémoire de personne.

**②** Le compte par corpus est au tableau de la partie III pour la règle de
K9, et à celui de la partie IV pour la règle du comparateur. Les `was`
manquants côté lecteurs, par corpus : `kontrolle` 4 912, `v3` 6 196 sur 6 423,
`woche3` 1 244, `deckung` 724, `stoerung` 268, `regression` 19. **Mais ce
compte ne commande pas le plafond**, et c'est la partie IV qui le dit.

**③** L'appariement exige le **même mot** après `norm`. Et il l'exige entre la
valeur attendue et **ce que le joueur rapporte**, pas entre la valeur attendue
et le lecteur déclaré.

## VI. Ce que cela change pour le placement de cinq fenêtres

Ce n'est pas à moi de le trancher, et je ne le tranche pas. Je donne le fait :
**le remède « une fois par générateur, que chaque producteur déclare un `was`
sur ses lecteurs » ne lève pas le plafond de la colonne écran**, puisque le
comparateur ne lit pas les lecteurs pour chiffrer. Ce travail a peut-être sa
valeur propre, mais ce n'est pas celui-là qui fait passer le chiffrable de 80
à autre chose : il y est déjà à 4 015, et ce qui manque pour les 1 114 autres
est du JEU, c'est-à-dire des gestes à jouer et des valeurs à rapporter.

Qu'on me contredise : la méthode est écrite, la tête est nommée, et les deux
scripts de mesure tiennent en trente lignes chacun.
