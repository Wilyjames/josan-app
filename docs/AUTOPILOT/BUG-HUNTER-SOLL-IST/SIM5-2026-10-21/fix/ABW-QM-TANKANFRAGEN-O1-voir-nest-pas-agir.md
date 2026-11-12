# QM → Tankanfragen — **voir n'est pas agir**, et les deux ne se confondent plus

O1, « la coque ». Routé par O6 (`a1b2988b9`), blocage signalé par le
coordinateur cloud. Sept lignes remplacées dans `src/legacy/App.jsx`, zéro
ajoutée.

## 1. Ce qui ne marchait pas

le propriétaire a donné au QM l'accès aux Tankanfragen (§0 bis du 22.10 à 23 h 20), et
`roles.js` a été fait au train 2 : **la matrice porte bien `"fuel"` pour
`qm`**. Mais `KraftstoffFuelView` (`App.jsx:15020`) jugeait sur **une liste de
profils recopiée** — `["master","chefin","kraftstoff"]` — où le QM n'était
pas. Conséquence : le Leitstand **n'était même pas chargé**
(`useLeitstand({enabled})`), et le retour anticipé renvoyait le QM à la v1
(`KraftstoffView`).

## 2. La maison avait déjà écrit la doctrine, pour ce cas exact

`src/lib/roles.js:571-580` (Wortlaut 263 ⑥) :

> « Recopier leur liste ailleurs **la ferait diverger au premier profil ajouté
> ou retiré** ; on la **LIT** donc à la matrice, et le jour où la
> Geschäftsführung ouvre la vue à un quinzième profil, la cloche part aussi
> chez lui, **sans qu'une ligne change**. »

**Le premier profil ajouté est arrivé, et la liste recopiée a divergé.** Le
geste ne fait qu'obéir à la doctrine que la matrice porte en commentaire.

## 3. Le détail qui rendait ce geste délicat — et pourquoi je l'ai vérifié avant d'écrire

**La porte d'écriture ne vérifie aucun droit.**
`lnManagementRepository.tankbelegZuordnen` (`managementRepository.js:1161`)
écrit directement (`sSet`) : pas de `rechte:`, pas de contrôle de rôle. Le
droit vivait donc **tout entier** dans le retour anticipé de la vue.

> Élargir ce retour **et rien d'autre** aurait donné au QM **le pouvoir
> d'écrire** sur les attributions de Tankbelege. La matrice ne lui donne pas
> cela : elle lui donne la **vue** `"fuel"`, pas le **geste**.

C'est pour cela que la proposition du coordinateur sépare les deux, et c'est
pour cela que je suis allé lire la porte avant de toucher au garde.

## 4. Ce qui sauve le geste : le mode lecture seule existait déjà

`KraftstoffLeitstand.jsx:55` :

```js
const kannZuordnen = !!(onZuordnen && onAufheben);
```

L'enfant **dérive son pouvoir d'écrire de la PRÉSENCE des deux mains**, et ce
drapeau **cache** l'onglet et le panneau d'attribution (`:99`, `:118`) au lieu
d'en laisser des boutons morts — ce qui serait la famille du **Wortlaut 249**
(un refus qui ne se dit pas). **Personne n'a eu à demander ce mode : il était
là.** Il suffit de ne pas passer les deux mains quand le droit d'écrire
manque.

## 5. Le geste — sept remplacements, aucune ligne ajoutée

| ligne | avant | après |
|---|---|---|
| 15020 | `const kann=[…]` | **+ `const siehtLeitstand=ansichtenVon(drole||"").includes("fuel")`**, sur la **même** ligne |
| 15024 | `useLeitstand({enabled:kann})` | `enabled:siehtLeitstand` |
| 15025 | `useState(kann?…)` | `useState(siehtLeitstand?…)` |
| 15030 | `tankbelegZuordnungList …enabled:kann` | `enabled:siehtLeitstand` |
| 15036 | `fahrgemeinschaften…enabled:kann` | `enabled:siehtLeitstand` |
| 15052 | `if(!kann)return<KraftstoffView/>` | `if(!siehtLeitstand)…` |
| 15101 | `onZuordnen={tbZuordnen} onAufheben={tbAufheben}` | `onZuordnen={kann?tbZuordnen:undefined} onAufheben={kann?tbAufheben:undefined}` |

**Les deux lectures (15030, 15036) suivent la vue** et non le geste, et c'est
voulu : *un lecteur a besoin de ce qu'il lit.* Sans elles, le QM verrait une
file dont les attributions seraient vides.

`git diff -U0` : **six hunks, tous des remplacements**. **22 537 lignes avant
et après**, et la borne de fin du fichier cité est toujours la 22 161ᵉ — le
banc le tient.

**`kann` garde sa liste, et c'est voulu** : la matrice donne une vue, pas un
geste. Que le droit d'**écrire** soit encore une liste recopiée est une
question séparée — **routée** (`ABW-TANK-KANN-LISTE`), pas tranchée ici.

## 6. Le banc

`src/__tests__/sim5-tankanfragen-der-qm-sieht-die-schlange-ohne-sie-zu-bewegen.test.js`
— **rouge d'abord : 7 sur 14**, puis **14/14**.

Il tient les deux côtés : que **tout ce qui charge ou affiche** lit la matrice
(et qu'il ne reste **aucune** lecture sur le droit d'écrire), et que **les deux
mains ne partent que si `kann`**. Il tient aussi, en lisant l'enfant, que le
mode lecture seule **cache** au lieu de laisser des boutons morts.

**Et une clause de mon banc s'est mordu la queue**, le code ayant raison contre
elle : elle interdisait *toute* liste de profils dans la vue, alors qu'une
autre de ses clauses **exige** que `kann` garde la sienne. Reformulée sur la
bonne propriété — ce qui est interdit, c'est qu'une liste recopiée décide de ce
qu'on **voit** ; il n'en reste donc qu'une, et elle est liée au droit
d'**écrire**. C'est la deuxième fois de la campagne qu'une de mes clauses se
contredit ainsi, et la note est écrite dans le banc.
