# ABW-X16-LANG-21/25, volet `span.mi-body>em` — deux coupes pour un besoin

O1, « la coque ». Les deux moitiés sont chez moi (`src/legacy/App.jsx` et
`src/styles.js`, décision du 22.10 à 23 h 00).

## 1. L'aperçu du fil était coupé deux fois

Mesure : **O7**. Localisation, aux deux endroits, par O7 lui-même :
`src/legacy/App.jsx:13829` (`slice(0,34)` **dans le JSX**) **et**
`src/styles.js:986` (`.mi-body em`, l'ellipse).

| qui coupe | où | s'adapte ? | se voit ? |
|---|---|---|---|
| la **feuille** | à la largeur disponible (`nowrap`+`hidden`+`ellipsis`) | **oui** | **oui** — les trois points |
| le **gabarit** | à **34 caractères**, toujours | non | **non** |

## 2. C'est la coupe FIXE qui est le défaut, pas l'ellipse

* Au **téléphone**, la feuille coupe **avant** 34 caractères : la tranche est
  invisible.
* Au **bureau**, le gabarit coupe à 34 alors qu'il reste de la place — et
  comme le texte tranché **tient** désormais dans sa boîte, **l'ellipse ne
  paraît pas**. Le lecteur voit une phrase qui s'arrête net, sans le moindre
  signe qu'elle continue.

> **C'est une coupe muette** — la famille de tout mon travail de ce soir :
> non pas un acte sans garde, mais une vérité que l'écran tait.

## 3. Rien n'est perdu en l'ôtant

La balise porte **déjà** `title={last.text}` : le texte entier est **déjà**
dans le DOM. La coupe fixe ne l'économisait même pas. On ôte donc le
**recouvrement** et on laisse l'autorité faire son travail — « corriger la
règle à sa source, jamais la recouvrir ».

```diff
-{last?(last.from==="dispo"?"Du: ":"")+last.text.slice(0,34):tt("— noch keine Nachrichten —")}
+{last?(last.from==="dispo"?"Du: ":"")+last.text:tt("— noch keine Nachrichten —")}
```

**Un seul hunk, `@@ -13829 +13829 @@`. 22 537 lignes avant et après.** Le
préfixe « Du: » est gardé : il **nomme l'auteur**, il ne coupe rien.

## 4. Ce que je n'ai PAS construit, et pourquoi

`.mi-body` porte `flex:1;min-width:0` **sans plancher** — la forme même que
la maison a diagnostiquée à `.drow .grow` (faute n°2 de l'étalon). **Je n'ai
pas posé ce plancher :**

* ses voisins sont un avatar de **36 px** et une date de **cinq caractères** ;
  un **écrasement** demande un voisin **large**, et aucune mesure n'en montre
  un ici ;
* un plancher demanderait de surcroît un **enveloppement** que `.msgs-item`
  n'a pas — et faire passer une ligne de liste sur **deux** lignes est une
  décision de **produit**, pas une correction de règle.

**Routé** (`ABW-X16-LANG-21-25-PLANCHER`), pas deviné. Construire pour un
écrasement que personne n'a vu coûterait du code contre rien.

## 5. Le banc et les gardes

`src/__tests__/sim5-x16-lang-21-25-die-vorschau-wird-nur-einmal-gekuerzt.test.js`
— **rouge d'abord : 2 sur 8**, puis **8/8**. Il tient aussi qu'**aucune autre
coupe au caractère** n'entre dans cette rangée, et que le **gabarit évalué**
porte toujours l'ellipse.

Voisins (tous les bancs qui citent `mi-body`, `msgs-item`, `MsgsView`,
`msgs-layout` ou la phrase du vide) : **5 bancs, 0 rouge**.
`gate-sweep` : **4206 grün · rot 0** — inchangé.
