# ORDRE PAIE n°3 — « le calcul des prozent doit etre a 1 chiffre apres la virgule — 6,59 = 6,5 »

**Ligne** O4 (paie et administration) · **branche** `sim5/korrektur-o4` · **22.10.2026**
**Ordre de le propriétaire**, `CONSIGNES-SIM5.md:279`, relaye par §0 bis du 23 h 20 (commit `a5339c116`),
qui etend le perimetre d'O4 **pour ce seul ordre** a `src/lib/lohn.js`, `src/lib/lohnarten.js`,
`src/lib/lnw.js` et aux generateurs PDF/export qui lisent un pourcentage de paie.

---

## 1. CE QUI CHANGE UN MONTANT — a lire d'abord (point 3 de l'ordre)

**Oui. La troncature ne change pas seulement un affichage : elle change l'euro paye.**
L'ordre demandait un exemple chiffre avant/apres. Le voici, sur **une seule vacation**.

Une vacation du dimanche, `18:00 → 02:00`, 450 min de nuit, part dimanche **5,625 h**,
taux horaire **18,00 €/h**, regle « Sonntagszuschlag » saisie a **6,59 %** :

| | taux applique | majoration versee |
|---|---|---|
| **AVANT** (le taux brut) | 6,59 % | **6,672375 €** |
| **APRES** (le taux tronque) | 6,5 % | **6,58125 €** |
| **ECART** | −0,09 pt | **−0,091125 €** |

Base de calcul : 5,625 h × 18,00 €/h = **101,25 €**.
`101,25 × 6,59 / 100 = 6,672375` ; `101,25 × 6,5 / 100 = 6,58125`.

Ces trois nombres sont **tenus par le banc**, clause ⑦
(`src/modules/lohn/__tests__/sim5-ordre-paie-3-prozent-eine-stelle.test.js`), a 10⁻⁹ pres —
si un jour quelqu'un remet le taux brut dans le calcul, cette clause rougit et nomme l'ecart.

**Le sens de l'ecart est toujours le meme : vers ZERO.** La troncature ne peut jamais
eloigner une majoration de zero. Pour un taux positif — tous les cas reels — cela veut dire
**vers le bas** ; pour un taux negatif (une retenue), la retenue **diminue** : −6,59 % rendait
−6,672375 €, le taux tronque rend −6,58125 €. Sur un taux deja a un chiffre (25 %, 50 %, 125 %, 20 % —
les quatre defauts de `ZUSCHLAG_DEF`, `src/lib/lohn.js:145-148`) **rien ne change du tout** :
l'ecart n'existe que pour les taux que quelqu'un a saisis avec deux decimales ou plus.

Ce qui **ne** change **pas** : l'euro lui-meme reste la matiere exacte. La loi de la maison
(decision n°65, banc `n230-der-euro-hatte-zwei-rundungen.test.js`, 10 clauses vertes)
dit que `zuschlaegeFuer` ne doit PAS arrondir ses euros. Elle tient : **seul le TAUX est
tronque, et il l'est AVANT la multiplication** ; l'euro qui en sort n'est ni arrondi ni tronque.

---

## 2. La regle, en une fonction, a une seule source

`src/lib/lohn.js:142` (ligne **blanche** remplacee — zero derive) :

```js
export const prozentSatz=(x)=>{const n=Number(x);if(!Number.isFinite(n))return 0;return Math.trunc(Number((n*10).toPrecision(12)))/10;};
```

Trois decisions, chacune mesuree et non deduite :

**a) TRONQUE, jamais arrondi.** Les chiffres de le propriétaire l'imposent : `6,59 = 6,5`, pas 6,6.
Tenu par la clause ① avec `not.toBe(6.6)` en regard.

**b) `toPrecision(12)` d'ABORD — sans lui, vingt-neuf pour cent devient 28,9 %.**
Ce n'est pas une precaution de style. En binaire, `29/100*100` ne vaut pas 29 mais
`28.999999999999996` ; la troncature naive `Math.trunc(x*10)/10` rend alors **28.9**.
J'ai passe en force brute tous les `a/b*100` pour `b ≤ 200`, soit ~80 000 cas :
**65 d'entre eux** tombent dans ce piege. Le banc les rejoue tous (clause ③) et exige `[]`.

**c) Vers ZERO pour les negatifs** (`−6,59 → −6,5`, `−0,04 → −0`), ce que fait `Math.trunc`
et que ne font ni `Math.floor` ni `toFixed`. Tenu par la clause ②.
Entree non finie, vide ou illisible → **0** (clause ④), jamais `NaN` dans un euro.

---

## 3. L'inventaire des lecteurs, et ou chacun est cable

L'ordre demandait l'inventaire de **tous** les lecteurs d'un pourcentage de paie, puis
leur raccordement. Releve au grep sur tout `src/`, puis verifie site par site :

| site | role | etat |
|---|---|---|
| `lib/lohn.js:651` | la **garde** `if(!r||!r.aktiv||!prozentSatz(r.proz))continue` | **CABLE** |
| `lib/lohn.js:669` | l'**argent** `eur:h*rate*pz/100` | **CABLE** |
| `lib/lohn.js:145-148` | `ZUSCHLAG_DEF` — 25/50/125/20 | entiers, rien a faire |
| `modules/lohn/nachweis.js:91` | `prozAusRegeln` — le taux de l'ecran | **CABLE** |
| `modules/lohn/nachweis.js:198` | `teile[].prozent` — le taux du gabarit LNW/PDF | **CABLE** |
| `modules/lohn/nachweis.js:564` | l'**argent** `v.eur += t.h*satz*t.prozent/100` | tronque en amont par `:198` |
| `modules/lohn/nachweis.js:618` | `versionen` → le Verlauf et la LNW | tronque en amont |
| `modules/lohn/nachweisVorlage.js:97,100,235,238` | les etiquettes LNW et PDF | tronquees en amont |
| `modules/lohn/components/NachweisTab.jsx:434` | l'ecran, `{x.prozent} %` | tronque en amont |
| `src/lib/lnw.js`, `src/lib/lohnarten.js` | nommes par l'extension de perimetre | **aucun pourcentage** — non touches |
| `modules/unterkunft/entscheidung.js:584-595` | `ersparnisProzent` | pourcentage de **logement**, pas de paie — hors lot, c'est O6 |
| `src/lib/demoWeltRest.js:80-83` | graine de demonstration | entiers |
| `App.jsx:16034-16068` | l'editeur historique de `proz` et son journal | **c'est O1** — route, pas touche |
| `LohnBereich.jsx:2048,2054,2378-2381` | la **saisie** du taux | **laissee intacte — voir §4** |

Six remplacements en tout, **jamais une insertion** : `src/lib/lohn.js` 3 pour 3
(hunks `@@ -142 +142 @@`, `@@ -651 +651 @@`, `@@ -669 +669 @@`) et
`src/modules/lohn/nachweis.js` 3 pour 3 (`@@ -32 +32 @@`, `@@ -91 +91 @@`, `@@ -198 +198 @@`).
Longueur des deux fichiers identique a `HEAD`. L'import de `prozentSatz` est **replie sur la
ligne d'import existante** (`nachweis.js:32`), pas ajoute. `src/lib/lohn.js` est cite par ligne
en `:66`, `:246`, `:621`, `:725` par `invarianten-motor.test.js`, `banc/leser.mjs`,
`invarianten/gesetze.mjs`, `invarianten/pruefungen.mjs` et `schirm/proben/be/lnb-1.mjs` :
**aucune de ces lignes n'a bouge**, et les deux bancs qui les citent sont verts (61 clauses).

---

## 4. DEUX CONSEQUENCES QUE JE NE DECIDE PAS SEUL

### a) Un taux sous 0,1 % tombe a zero euro, et sa ligne disparait

**Mesure, pas deduction** (je m'etais trompe d'un facteur deux en l'ecrivant de tete, la
mesure corrige) : la troncature a un chiffre rend **0** pour tout taux strictement inferieur
a **0,1 %** — 0,09 % comme 0,04 %. Le seuil est 0,1 %, pas 0,05 % : il n'y a pas d'arrondi
pour faire remonter 0,09 a 0,1.

Il y a donc **deux** effets, et le premier porte de l'argent :

1. **Le taux tombe a 0, donc la majoration tombe a 0,00 €.** Une regle active a 0,09 % sur
   la meme base de 101,25 € versait **0,091125 €**, soit **9 centimes** — pas zero. Elle verse
   maintenant **0,00 €**. C'est le meme mouvement que l'ordre commande pour 6,59 → 6,5,
   pousse a son bout : sous 0,1 %, il ne reste rien du taux, donc rien de l'euro.
2. **La ligne elle-meme disparait du decompte.** La garde de `:651` jugeait le taux brut ;
   elle juge maintenant le taux tronque. La regle ne passe plus la garde : au lieu de figurer
   a 0,00 €, elle ne figure plus.

Le second effet decoule du premier et me parait la lecture juste de l'ordre — « le calcul des
prozent » commence par la garde, et une ligne a 0,00 € n'est pas une information. Mais le
premier **est une perte d'argent**, minuscule et bornee (au plus 0,1 % de la base, soit
0,10 € pour 100 € de base) et pourtant reelle, et aucun des deux ne doit etre devine :
d'ou cette section, en plus du commentaire a `lib/lohn.js:651`.

Si le propriétaire veut que les taux sous 0,1 % gardent leur centime, la troncature n'est pas la
bonne regle pour eux et il faut un plancher — un mot de sa part. S'il veut seulement que la
ligne subsiste a 0,00 €, c'est un seul caractere dans la garde.

### b) La SAISIE n'est pas bridee — a dessein

`LohnBereich.jsx:2378-2380` continue d'accepter et de **stocker** un 6,59 tape par le
Lohnmanager. Tous les lecteurs, eux, travaillent a 6,5. Donc : la valeur enregistree et la
valeur appliquee divergent d'une decimale.

Je n'ai pas bride la saisie, pour deux raisons. L'ordre porte sur **le calcul**, et brider le
champ ajoute une question que l'ordre ne tranche pas : faut-il **refuser** la frappe (le
Lohnmanager se demande pourquoi sa touche ne repond pas), ou l'**accepter puis reecrire** le
champ sous ses doigts (il voit son 6,59 devenir 6,5 sans qu'on le lui dise) ? La seconde est
un refus muet, c'est-a-dire exactement le defaut que X05 me charge de poursuivre. Trancher
cela, c'est un choix de produit, et un choix de produit n'est pas a moi.
**Il reste donc chez le propriétaire**, avec ma recommandation : accepter la frappe, et **dire** sous
le champ « applique : 6,5 % » — le chiffre tronque affiche a cote du chiffre saisi, pour que
personne n'ait a le deviner.

---

## 5. Le rouge d'abord, puis le vert

Le banc a ete ecrit **rouge** et le rouge est garde dans
`evidence/ORDRE-PAIE-3-PROZENT/fix/rouge.txt` : clauses ①②③④ **vertes des le depart**
(la regle elle-meme est juste) et clauses ⑤⑥⑦⑧ **rouges** — aucun lecteur ne la consultait.
Le rouge nomme deja l'ecart d'argent au centime :

```
expected 6.672375 to be close to 6.58125, received difference is 0.0911249999999999
```

Le vert complet, voisins et Gate Sweep, est dans `.../fix/vert.txt` :
banc **9/9** ; `modules/lohn` **162 fichiers / 1760 clauses** ; `modules/ln` (LNW)
**62 / 989** ; `modules/dokumentation` **8 / 168** ; `i18n.coverage` 10, `i18n.doublons` 5,
`i18n.logik` 7 ; les deux bancs qui citent `lohn.js` par ligne **2 / 61** ;
Gate Sweep **673 portes / 4206 verts / 0 rouge / 3197 ohne / 69 ohneTor** — identique
aux releves precedents : aucune porte deplacee, **aucun rouge masque**.

`src/lib/lnw.js` et `src/lib/lohnarten.js`, nommes par l'extension de perimetre, n'ont pas
ete touches : ils ne portent aucun pourcentage. Je le dis plutot que de le laisser supposer.
Le chemin LNW passe par `nachweis.js` et `nachweisVorlage.js`, tous deux cables et verts.

**Et la preuve que les clauses mordent.** Un banc vert ne prouve rien tout seul : j'ai
casse la loi de deux facons et verifie que le banc le voit, sur des mutations jetables,
jamais commises. En remettant le taux brut dans la garde de `:651`, **seule la clause ⑨
tombe** (1 rouge / 8 verts) — c'est bien elle qui tient le seuil. En **arrondissant** au lieu
de tronquer (`Math.round(n*10)`), **les neuf tombent**, ① la premiere : l'ordre de le propriétaire
« 6,59 = 6,5 » est tenu de bout en bout, pas seulement en surface. `src/lib/lohn.js` a ete
restaure a l'identique apres chaque mutation (3 pour 3, memes hunks).

Une neuvieme clause a ete ajoutee apres cette mesure, pour que le seuil de §4a soit tenu par
un banc et pas seulement par ce document : 0,09 % tronque a 0, 0,1 % survit, la ligne sous le
seuil disparait, celle du seuil reste. C'est ce qui a fait passer le voisinage de 1759 a 1760.

Aucune dependance ajoutee. Aucun droit touche. Aucun plafond, aucun timeout.
