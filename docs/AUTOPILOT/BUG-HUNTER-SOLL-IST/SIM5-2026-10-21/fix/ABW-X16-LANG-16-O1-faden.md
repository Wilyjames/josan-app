# ABW-X16-LANG-16, part O1 — le fil d'Ariane au téléphone

**Ligne** O1 la coque · **branche** `sim5/korrektur-o1` · **22.10.2026 au matin**
**Verdict : CORRIGÉ sur trois écrans · PAS UN ÉCART sur les quatorze autres.**

Routé vers O1 par O6 (`ROUTAGE.jsonl`) : « la barre de navigation et le fil de
la coque sont à O1 ».

## 1. Ce que la mesure a relevé

S5, 21.10, `BROWSER_STAGING`, `ist/formes-X16.json`. Soll : **« à 375 px, toute
action offerte à 1440 px sur le MÊME écran et dans la MÊME langue reste
atteignable ».**

- `[nav.faden-gruppe]` : plus visible à 375 px sur **17 écrans**, six langues.
- `[nav.faden-schirm]` : plus visible à 375 px sur **3 écrans** (bilanz, msgs,
  plan), six langues.

## 2. Le relevé compte des ANCRES, le Soll parle d'ACTIONS

Et la mesure le dit elle-même, dans sa `reserve_de_mesure` :

> « une action peut rester atteignable AILLEURS (tiroir ☰, menu replié) sans
> être visible sur l'écran mesuré. Ce relevé dit "plus visible sur cet écran à
> cette largeur", pas "introuvable dans l'app". »

C'est exactement le partage qu'il fallait faire ici, et il faut les deux moitiés
pour dire vrai.

### ① Le fil à DEUX niveaux — « GRUPPE › Écran » — n'est PAS un écart

Au téléphone, la feuille replie la liste (`.nav-faden-liste{display:none}` sous
640 px) et montre `nav.faden-zurueck`. Or `fadenEltern`
(`src/lib/navigation/faden.js`) rend `teile[longueur-2]` : sur un fil à deux
niveaux, **c'est le GROUPE lui-même**. Le bouton « ‹ PLANUNG » EST l'action que
le relevé croyait perdue, sous un autre nom d'ancre.

Quatorze des dix-sept écrans sont dans ce cas, et `[nav.faden-schirm]` sur les
trois autres l'est aussi — là, c'est l'écran qui est le parent direct. **Rien à
corriger**, et la clause ③ du banc le prouve en montant le vrai composant, pas
en le supposant.

### ② Le fil à TROIS niveaux — « GRUPPE › Écran › KW 41 » — est un VRAI écart

Sur **bilanz, msgs et plan**, le fil porte une semaine en plus. `fadenEltern`
rend alors l'ÉCRAN, pas le groupe. Le téléphone n'offrait donc que l'écran, et
**le niveau du groupe disparaissait pour de bon** : aucune ancre, aucun bouton,
rien. Un métier qui travaille au téléphone devait revenir à un grand écran pour
rouvrir son groupe de menu.

C'est le seul vrai défaut de ce routage, et c'est celui qui est corrigé.

## 3. Le correctif — dans le JSX, pas dans la feuille

`src/styles.js` est passé à O8 ce matin (CONSIGNES §0 bis n°6), et de toute façon
**la règle qui replie la liste n'est pas en cause** : elle fait exactement ce
qu'on lui demande. Ce qui manquait, c'est que la rangée du téléphone ne rendait
qu'**un** parent là où le fil en a deux.

`src/modules/navigation/NavFaden.jsx` rend désormais **tous** les aïeux —
`teile.slice(0, -2)` — chacun avec sa propre ancre `nav.faden-<art>`, devant le
bouton du parent direct. Le chevron « ‹ » ouvre la rangée une seule fois ; les
aïeux portent leur séparateur « › », comme la liste du grand écran.

> **Aucun doublon visible n'est créé, et aucune règle de feuille n'est écrite.**
> Les aïeux portent la classe `nav-faden-zurueck`, que la feuille cache au-dessus
> de 640 px et montre en dessous ; la liste `<ol>` fait l'inverse. **À chaque
> largeur, une seule des deux copies est visible** — c'est l'idiome `m-dup` de
> la maison, obtenu sans une ligne de CSS neuve. (Le relevé de S5 exclut
> d'ailleurs explicitement ces doublons-là : « hors les doublons que la maison
> masque exprès ».)

> **⚠ `NavFaden.jsx` est cité par NUMÉRO DE LIGNE** par le lecteur d'ancres du
> LAUF 4 — `ANKER-LECTEUR-K7-TABLE.json` et ses jumeaux citent
> `nav.faden-zurueck@src/modules/navigation/NavFaden.jsx:24`, et quatre autres
> ancres aux lignes 22, 35, 41 et 48. Le fichier garde donc **exactement son
> compte de lignes** (`3  3` au numstat), et `data-anker="nav.faden-zurueck"`
> reste un **littéral**, à sa ligne : le banc `n2-faden` l'exige aussi. La
> clause ⑥ tient les cinq lignes une par une.

## 4. Rouge, vert, voisins

**Rouge** — `src/__tests__/sim5-x16-der-faden-verliert-seine-ahnen-am-telefon.test.js` :

```
Tests  2 failed | 5 passed (7)
× ② la rangée du téléphone offre le GROUPE, et pas seulement l'écran
    expected [ 'nav.faden-zurueck' ] to include 'nav.faden-gruppe'
× ⑦ aucune règle de feuille neuve : les aïeux empruntent la classe qui existe
```

Deux rouges, et **cinq verts dès le rouge** : la clause ③ (le fil à deux niveaux
n'est pas un écart), la ④ (un seul chevron), la ⑤ (rien n'est retiré au grand
écran) et la ⑥ (les cinq ancres à leurs lignes) disaient déjà vrai — ce sont
elles qui tiennent le verdict « pas un écart » et la règle du LAUF 4.

Le banc monte le **vrai composant** avec `renderToStaticMarkup` — l'idiome de la
maison, aucune dépendance ajoutée, pas de jsdom.

**Vert**, avec le banc du lot N2 qui garde le fil :

```
npx vitest run …der-faden-verliert-seine-ahnen… src/lib/navigation/__tests__/n2-faden.test.js
Test Files  2 passed (2)      Tests  17 passed (17)
```

## 5. Ce qui reste, et à qui

**La relecture à l'écran appartient à S5** : à 375 px sur bilanz, msgs et plan,
le fil doit maintenant montrer « ‹ PLANUNG › Wochenplan », les deux cliquables.

**Et un blanc nommé, que ce correctif ne ferme pas.** Les quatorze autres entrées
de `ABW-X16-LANG-16` — `[planung.reiter-*]`, `[planung.zutun-filter]`,
`[datencenter]…`, les deux de `div.msg-thread` — ne sont pas dans ce dossier :
quatre tombent sur l'écran plan (onglets de l'assistant de planification), et les
deux de `msg-thread` ont déjà leur verdict rendu par la coordination
(CONSIGNES §0 bis n°8 : maître-détail de téléphone, **pas un écart**). Les
`[planung.reiter-*]` restent à instruire, et ne sont pas dans mon lot de ce
matin.
