# M6.nav37 — Visuel de la VAGUE V1 sur le gel 43

**Fenêtre** : M6.nav37 (corridor AUTH, maîtrise visuelle CSS).
**Je ne pose, ne déploie, n'allume rien.** Tout est mesuré sur un **build local**, sans clé
`VITE_SUPABASE_*`, dans un monde de banc (PGlite en mémoire : migrations + `seed.sql` +
`demoData()`). Je n'ai ouvert ni le staging ni la prod.

## 1. Ce qui est mesuré

Un seul arbre : le **gel 43 `4672bbf22b`**, qui est la prod depuis 09:22:08Z. Ce n'est pas une
comparaison d'arbres mais une comparaison de **cartes** sur le même arbre :

| moitié | carte `read_from` posée |
|---|---|
| **AUS** | la carte de la **prod**, 540 clés, lue le 16.11 à 07:20Z |
| **EIN** | la carte **cible V1**, 566 clés = les 540 + les **26** clés de la V1 |

Paquet mesuré : **`index-DqPuksop.js`** (champ `bau.index` de chaque relevé), construit par le
harnais avec son environnement de banc. Deux passes, processus séparés.

## 2. Les deux gardes qui tuent le run plutôt que de rendre un chiffre faux

**Garde de la carte cible** (la carte a changé deux fois le 16.11 : `db2b7dcd073d` à 23 clés,
puis `801220a38c1e` à 26 avec les 3 clés Projekte). Avant la première capture, le harnais a écrit :

```
[carte] md5=801220a38c1e cible=566 prod=540 neuves=26 valeursChangees=0 clesPerdues=0
```

Si le md5, le nombre de clés neuves, le nombre de valeurs changées ou le nombre de clés perdues
n'est pas celui attendu, le run **meurt** — il ne se corrige pas après coup.

**Garde de la carte prod** (réserve `8k88` de CTRL) : la carte prod que je lis a le **contenu**
du fichier de référence de CTRL `read-from-prod-20261116T0720Z.json` (md5 de fichier
`5aa5ab24732f`) — 540 clés des deux côtés, 0 en plus, 0 en moins, 0 valeur différente. md5
**canonique du contenu** = **`8d946037a86e`**. Les deux fichiers sont déposés.

## 3. Ce qui est vérifié capture par capture, avant de lire un écart

`v1Gesetzt` compte, **dans la base lue après la pose**, combien des 26 clés portent réellement la
valeur attendue. Sur les 44 captures EIN de chaque passe : **26 partout**. Zéro capture en échec.
`v1Gesetzt` est un champ de **sonde** : il est exclu de la comparaison AUS↔EIN, sinon il
compterait comme un écart d'écran sur chaque banc — ce qu'il n'est pas.

## 4. Les onze bancs, et ce qu'ils regardent

| banc | rôle | vue |
|---|---|---|
| z1-fuhrpark | master | `fzliste` |
| z2-personal | master | `stamm` |
| z3-controlling | master | `rentab` |
| z4-dokumentation | master | `dokumentation` |
| z5-lohn | master | `lohnauto` |
| z6-ln | master | `ln` |
| p1-projekte | master | `projekte` |
| c1-kommunikation | master | `showroom` |
| k1-kraftstoff | master | `fuel` |
| b1-ma-heute | mitarbeiter | écran « Heute » |
| m1-ma-tank | mitarbeiter | onglet « Tank » |

390 et 1440, clair et sombre, deux passes : **88 captures par passe**.

## 5. Bruit : une seule paire sur quarante-quatre

Méthode : comparer AUS↔EIN **dans chaque passe**, puis mettre les deux listes d'écarts en regard.
Ce qui n'est pas dans les deux passes est du bruit, nommé par la mesure.

**Le bruit, c'est exactement une paire** : `z1-fuhrpark` à **390 en clair**, où la passe 1 voyait
3 écarts (**−2** boutons, `nKnopf` 156→154, `nVisibles` 120→115) et la passe 2 voit **identique**.
Un écart qui va dans le sens d'une **perte** d'éléments et qui ne se reproduit pas : c'est
l'artefact de **seconde visite** que j'avais déjà nommé dans la garde CSS/nav du gel 43 (le banc
Plan y perdait 2 boutons à la deuxième visite, sur les deux arbres). Je ne le compte pas.

Tout le reste est **stable dans les deux passes**.

## 6. Le résultat : 31 paires sur 44 sont identiques sous les 26 clés

| banc | 390 clair | 390 sombre | 1440 clair | 1440 sombre |
|---|---|---|---|---|
| z1-fuhrpark | identique (bruit écarté) | identique | **2 champs** | **2 champs** |
| z2-personal | identique | identique | identique | identique |
| z3-controlling | identique | identique | **2 champs** | **2 champs** |
| z4-dokumentation | **2 champs** | **2 champs** | **3 champs** | **3 champs** |
| z5-lohn | identique | identique | identique | identique |
| z6-ln | identique | identique | identique | identique |
| p1-projekte | identique | identique | identique | identique |
| c1-kommunikation | identique | identique | identique | identique |
| k1-kraftstoff | identique | identique | identique | identique |
| b1-ma-heute | identique | identique | identique | identique |
| m1-ma-tank | **5 champs** | **5 champs** | **5 champs** | **5 champs** |

### 6.1 `m1-ma-tank` — attendu, et déjà mesuré en détail
`nVisibles` 76 → **81**, `nKnopf` 20 → **21**, `knoepfe` 19 → **20**, une classe de plus,
et la lecture `plan:index` passe de 1667 à 1686 octets. C'est la **carte des semaines de tank**
du n°48 (`kraftstoff:wochen_archiv`), que j'ai mesurée écran par écran dans le dépôt
`t43-k48-allumage` (carte 66,1 → 844,9 px après le geste d'archivage). Aucun débordement,
aucune coupe de texte : la carte s'ajoute, elle ne casse rien.

### 6.2 `z4-dokumentation` — attendu, et la cause est lue dans le code
À 1440 : une classe de plus, `nCoupes` 2 → **3**, `nVisibles` 173 → **181** (+8).
À 390 : une classe de plus, `nVisibles` 154 → **158** (+4).
Cause **lue**, pas devinée : `doku:bautagebuch` a six fichiers de lecture, dont
`BautagebuchKnopf.jsx` (un bouton) et `dokumentation/buecher/einsatzleitung.js`. Un bouton et
son entourage qui naissent sur l'écran Dokumentation, aux deux largeurs : c'est cohérent.

### 6.3 `z1-fuhrpark` et `z3-controlling` à 1440 — écart stable, même signature, cause NON établie
Les deux écrans, et eux seuls, gagnent exactement la même chose **à 1440 et seulement là** :
`nVisibles` **+4** et `nCoupes` **+1** (Fuhrpark 144 → 148, coupes 11 → 12 ; Controlling
477 → 481, coupes 6 → 7). Identique en clair et en sombre, stable dans les deux passes.

**Ce que j'ai écarté, en lisant le code, clé par clé** (carte déposée : `v1-cles-lecteurs.txt`) :
* `ui:zentrale_kopf` — c'est le candidat évident, et il est **faux** : ma sonde compte
  `nZentraleKopf = 0` et `nModulKopf = 0` **sous AUS comme sous EIN** sur les six écrans qui
  montent `ZentraleKopf`. Le kopf n'apparaît jamais dans mes captures ;
* `ui:barrierefrei` — ne lit que `DatencenterView`, `HeuteKarten` et `lib/dialogFokus.js` ;
* `audit:parcours_gefuehrt` — n'est lu que par les écrans d'audit, aucun de mes bancs ;
* `mae:client` — dans `lib/befehle.js`, il ne touche que la **trace d'un refus**, pas un élément ;
* `fuhrpark:fuehrerschein_tl_el` — **aucun fichier `src/`** : il ne peut rien ajouter côté client.

**Je n'invente donc pas de cause.** L'écart est réel et reproductible ; son origine reste à
nommer. Deux expériences sont en cours pour la nommer plutôt que la supposer, et je rendrai leur
résultat même s'il me contredit.

### 6.4 Expérience d'ordre : l'écart suit la CLÉ, pas la visite

Pour écarter l'artefact de seconde visite — celui que j'avais déjà nommé ailleurs et qui est le
bruit de la § 5 — j'ai rejoué `z1`, `z3`, `z4` et `m1` **dans l'ordre inverse** : EIN d'abord,
AUS ensuite (`R38_ORDRE=ein-aus`), à 390 et 1440, en clair.

| banc, 1440 | ordre AUS→EIN | ordre **EIN→AUS** |
|---|---|---|
| z1-fuhrpark | `nVisibles` 144 → 148, `nCoupes` 11 → 12 | **144 → 148, 11 → 12** |
| z3-controlling | `nVisibles` 477 → 481, `nCoupes` 6 → 7 | **477 → 481, 6 → 7** |
| z4-dokumentation | `nVisibles` 173 → 181, +1 classe, `nCoupes` 2 → 3 | **173 → 181, +1 classe, 2 → 3** |

**Même sens, même ampleur, quel que soit l'ordre de visite.** Ces écarts sont donc des effets des
clés, et non de l'état laissé par la visite précédente. Et à 390, `z1` et `z3` restent
**identiques** dans les deux ordres : l'écart de la passe 1 à 390 était bien du bruit.

### 6.5 La cause est nommée — et c'est ma sonde qui m'avait trompé

J'avais écrit en § 6.3 « cause non établie » et écarté `ui:zentrale_kopf` parce que ma sonde
comptait `nZentraleKopf = 0` sous AUS **comme sous EIN**. **Ma sonde était fausse.**

`ZentraleKopf.jsx:10` rend un `ModulKopf`, et `ModulKopf.jsx:16` écrit
`data-anker={`${anker}.kopf`}` avec `className="mod-kopf"` — donc l'attribut réel est
`fuhrpark-zentrale**.kopf**`, et la classe est `mod-kopf`. Or ma sonde cherchait
`[data-anker$="-zentrale"]` (qui ne matche pas `…-zentrale.kopf`) et `.modul-kopf` (qui n'existe
pas : c'est `.mod-kopf`). **Deux erreurs dans le même relevé**, qui rendaient l'effet invisible
à l'instrument alors qu'il était à l'écran.

#### Comment je l'ai trouvé : par bissection, pas par raisonnement

| clés posées sous EIN | `z1-fuhrpark` 1440 | `z3-controlling` 1440 |
|---|---|---|
| les 26 (passe 1, passe 2, ordre inverse) | 144 → **148**, coupes 11 → **12** | 477 → **481**, coupes 6 → **7** |
| les 10 à lecteur partagé | → **148**, coupes → **12** | 477 → **481**, 6 → **7** |
| 5 d'entre elles (`schon_unterwegs_streng`, `antrag_arten`, `kvs:dokumente`, `ln:auf_kommando`, `ln:menage`) | **144**, coupes **11** — rien | **identique** |
| les 16 autres clés de la V1 | **144**, coupes **11** — rien | **identique** |
| les 5 restantes (`mae:client`, `duplikat_neu_zuordnen`, `ui:barrierefrei`, **`ui:zentrale_kopf`**, `antraege_wie_bildschirm`) | 144 → **148**, 11 → **12** | 477 → **481**, 6 → **7** |

**Une leçon de lecture que je garde** : pendant deux tours j'ai lu des **écarts** (−1, +4) alors
que la bonne lecture était la **valeur absolue de la moitié EIN**. Une capture du split A avait
une valeur AUS aberrante (149 au lieu de 144) et l'écart calculé devenait « −1 », ce qui m'avait
fait croire à tort que ces 10 clés n'y étaient pour rien. Les valeurs absolues, elles, étaient
nettes : **144/11 partout sans la clé, 148/12 partout avec**.

#### Confirmation avec la clé SEULE et la sonde corrigée

`R38_SOLO=ui:zentrale_kopf`, quatre bancs, 390 et 1440, en clair :

| banc | largeur | `nZentraleKopf` AUS → EIN | ancien sélecteur | `nVisibles` AUS → EIN | `nCoupes` AUS → EIN |
|---|---|---|---|---|---|
| z1-fuhrpark | 1440 | 0 → **1** | **0 → 0** | 144 → **148** | 11 → **12** |
| z3-controlling | 1440 | 0 → **1** | **0 → 0** | 477 → **481** | 6 → **7** |
| z4-dokumentation | 1440 | 0 → **1** | **0 → 0** | 173 → **177** | 2 → **3** |
| z2-personal | 1440 | **0 → 0** | 0 → 0 | 1620 → 1620 | 5 → 5 |
| z1-fuhrpark | 390 | 0 → **1** | 0 → 0 | 115 → 115 | 0 → 0 |
| z3-controlling | 390 | 0 → **1** | 0 → 0 | 452 → 452 | 2 → 2 |
| z4-dokumentation | 390 | 0 → **1** | 0 → 0 | 154 → 154 | 0 → 0 |

Quatre choses sont établies :
1. **`ui:zentrale_kopf` est bien la cause** des +4 éléments et de la coupe en plus à 1440 sur
   Fuhrpark, Controlling et Dokumentation. La clé seule suffit à les produire.
2. **Mon ancien sélecteur reste à 0 alors que le kopf est là** : la preuve mécanique du défaut
   de sonde, et non une explication à ma convenance.
3. **`z2-personal` ne reçoit aucun kopf** : la vue `stamm` ne monte pas le composant, bien que
   `VerwaltungBereich.jsx:3112` le contienne. Voilà pourquoi ce banc était identique — ce n'est
   pas « la clé ne fait rien », c'est « cette vue ne la montre pas ». Même raison, à prouver vue
   par vue, pour `z5-lohn` et `z6-ln`.
4. **À 390 le kopf EXISTE (compté 1) mais `nVisibles` ne bouge pas.** Je ne confonds pas les deux :
   le kopf est rendu, et le nombre d'éléments *visibles* à cette largeur reste le même. Hypothèse,
   annoncée comme telle : ma sonde ne compte que ce qui a une boîte visible dans le cadre, et au
   téléphone le kopf pousse hors du cadre autant d'éléments qu'il en ajoute. **Non vérifié** — il
   faudrait mesurer la hauteur de page, ce que ce banc ne fait pas.

### 6.6 Le compte final des écarts, chacun avec sa cause

| banc | écart stable | cause, **mesurée** |
|---|---|---|
| m1-ma-tank (4/4) | +5 éléments, +1 bouton, +1 classe | `kraftstoff:wochen_archiv` — la carte des semaines de tank (n°48, dépôt `t43-k48-allumage`) |
| z4-dokumentation 1440 | +8 éléments, +1 classe, +1 coupe | **deux clés** : `ui:zentrale_kopf` (+4, mesuré seul) **et** `doku:bautagebuch` (+4, six fichiers de lecture dont `BautagebuchKnopf.jsx`) |
| z4-dokumentation 390 | +4 éléments, +1 classe | `doku:bautagebuch` (le kopf, lui, n'ajoute rien de visible à 390) |
| z1-fuhrpark 1440 | +4 éléments, +1 coupe | `ui:zentrale_kopf`, confirmé seul |
| z3-controlling 1440 | +4 éléments, +1 coupe | `ui:zentrale_kopf`, confirmé seul |
| les 31 autres paires | aucun | — |

**Aucun écart ne reste sans cause.** Aucun débordement horizontal de page, aucun nom coupé qui
ne le soit déjà, aucune perte d'élément : sous les 26 clés de la V1, ces onze écrans ne cassent pas.

## 7. Ce que ce visuel ne dit PAS

1. **Il ne dit pas que les 26 clés sont sans effet.** Il dit que, **sur ces onze écrans, à ces
   deux largeurs, au repos**, 31 paires sur 44 ne bougent pas et que les 13 autres bougent d'une
   quantité nommée. Une clé dont l'effet demande un **geste** (ouvrir une ligne, dérouler un
   statut) ou une **donnée** que mon monde n'a pas ne peut pas paraître ici.
2. **Cinq des 26 clés n'ont aucun lecteur côté client** (`v1-cles-lecteurs.txt`) :
   `arbeitsunfall:foto_nur_verbandbuch`, `chantier:spiegel_lesen_wie_kv`,
   `dokumente:ma_beteiligt_schluessel`, `fuhrpark:fuehrerschein_tl_el`, `nk:zweite_meldung`.
   Pour elles, **non observable, cause : lues par le serveur seul**. J'ai quand même regardé
   la fenêtre serveur de ma sonde sur Fuhrpark et Controlling : `nummerKlar`, `nummerMaske`,
   `kostenKlar` **faux des deux côtés** et le même nombre de lectures fuhrpark (13 et 15) —
   donc aucun effet visible de `fuhrpark:fuehrerschein_tl_el` dans mon jeu, ni en données ni à l'écran.
3. **Les trois clés Projekte ne montrent rien au repos**, et c'est ce que j'avais annoncé dans
   ma liste V1 (section E) : `p1-projekte` est **identique**. `nachtrag_zahlung` demande d'ouvrir
   la ligne d'un Nachtrag, `nachtrag_storno` un statut `genehmigt`, `ist_korrektur_perioden` un
   Ist corrigé. **Non observable au repos, cause écrite** — pas « 0 défaut ».
4. **`z5-lohn` et `z6-ln` : identiques, mais je ne sais pas encore si c'est « rien ne change »
   ou « cette vue ne monte pas le composant »**, comme cela s'est avéré pour `z2-personal`.
   À prouver vue par vue avant d'en conclure quoi que ce soit.
5. **Le paquet mesuré n'est pas le paquet déployé** : mes builds sont construits par le harnais
   avec son environnement de banc, **jamais une vraie clé `VITE_SUPABASE_*`**. Je n'ai ouvert ni
   le staging ni la prod, et je n'ai posé, déployé, allumé rien.

## 8. Garde E78 / `jy8p`

* Les relevés déposés passent par `depot.py`, qui **neutralise le champ `texte`** de chaque
  capture : il porte le texte entier de l'écran, et les écrans Leitung de ce lot (Personal,
  notamment) portent des **prénoms** du jeu de démonstration.
* Contrôle fait **avant** le dépôt, avec les 28 noms complets du seed passés **en argument** :
  0 nom de personne dans le dépôt.
* Je signale une limite de l'outil, pas de ma discipline : la sonde **lit** 1500 caractères du
  texte de l'écran à chaque capture. Je les neutralise au dépôt, mais la bonne correction est
  de ne pas les lire du tout sur les écrans qui portent des noms. **Je la pose dans le harnais
  avant le prochain visuel** (V2 / profil GF), qui touche encore Personal.

## 9. Deux corrections d'outil que les autres fenêtres devraient connaître

1. **`[data-anker$="-zentrale"]` ne matche pas ce que rend `ModulKopf`** : l'attribut réel est
   `…-zentrale.kopf` (`ModulKopf.jsx:16`) et la classe est `mod-kopf`, non `.modul-kopf`.
   Toute sonde qui cherche l'ancien motif **comptera 0 alors que le kopf est à l'écran**.
2. **`ERGEBNIS` apparaît dans le texte de certains écrans Leitung** : un comparateur qui cherche
   la **dernière** occurrence du marqueur dans un relevé ne parse rien du tout. Il faut la
   **première**. Mes deux comparateurs étaient fautifs ; corrigés. Les relevés du hotfix Stunden
   n'avaient qu'une occurrence, donc les chiffres déjà rendus ne sont pas touchés — vérifié.
