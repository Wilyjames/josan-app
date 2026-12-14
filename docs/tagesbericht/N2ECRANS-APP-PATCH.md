# N2ECRANS — App.jsx, 2 lignes (13.12, Z1 lot N2 « écrans »)

Rapport : docs/z1-rapports/n2-ecrans-1213.md. Fichier sous arbitrage : **changement minimal**, deux lignes existantes, aucune
ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée **après Z1R7**, sur deux
lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js). Aucune clé :
le champ garde la même valeur (« AAAA-MM »), le même gestionnaire, la même classe ; seule la peinture change (le gabarit
natif du navigateur, dans la langue de l'appareil, est couvert par le calque allemand de MonatFeld). Aucun calcul de paie touché.

## Ligne 738

L'import de `MonatFeld` (components/MonatFeld.jsx), à côté de l'import de `JosanWahl`. Le `;` final devient ` ;` suivi de l'import.

Avant (extrait, mot pour mot) :

```js
"../modules/gemeinsam/JosanWahl.jsx";
```

Après :

```js
"../modules/gemeinsam/JosanWahl.jsx" ; import MonatFeld from "../components/MonatFeld.jsx";   /* N2 écrans (13.12) : le mois de LohnView par le champ de la maison, plus de type="month" nu */
```

## Ligne 13912

LohnView (import de la Lohnabrechnung) : le champ « Monat » était un `<input type="month">` nu (relevé par le banc navigateur
n2-ecrans-1213, profils master, chefin, lohn, qm). Il devient `MonatFeld`, même `value`, même `onChange`.

Avant (extrait, mot pour mot) :

```js
<input className="inp w-monat" type="month" value={monat} onChange={e=>setMonat(e.target.value)}/>
```

Après :

```js
<MonatFeld className="inp w-monat" value={monat} onChange={e=>setMonat(e.target.value)}/>
```
