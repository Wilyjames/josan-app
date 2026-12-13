# Z1AUDIT — App.jsx, 2 lignes (13.12, Z1 audit-fix, audit C MOYEN : plus de liste native dans le Wochenplan)

Fichier sous arbitrage : **changement minimal**, deux lignes existantes, aucune ligne neuve (App.jsx garde 22520 lignes ;
les numéros des autres couches ne bougent pas). Couche posée **après Z1R7**, sur deux lignes qu'aucune autre couche ne
touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

Aucune clé : le menu de fonction d'une ligne du Kasten (Wochenplan, `data-anker="k2-funktion"`) passe de la liste native
`<select>` à la liste de la maison `JosanWahl` (clause 459, déjà importée dans App.jsx l.738), mêmes accessoires, même
événement `{ target: { value } }` : `setP(bi,pi,d,"funktion",…)` ne change pas d'une lettre. JosanWahl ne connaît pas
`<optgroup>` : les Doppelfunktionen suivent une ligne d'en-tête désactivée « — Doppelfunktionen — » (non choisissable).
La valeur d'une paire reste la paire que la cellule découpe (« 150 SA / 250 BE »). Aucun calcul de paie touché.

## Ligne 10785

L'ouverture du menu : la balise native devient la JosanWahl.

Avant (extrait, mot pour mot) :

```js
<select className="k2-in cell" data-anker="k2-funktion"
```

Après :

```js
<JosanWahl className="k2-in cell" data-anker="k2-funktion"
```

## Ligne 10819

La fin du menu : le groupe natif des Doppelfunktionen devient une ligne d'en-tête désactivée suivie des paires, et la
balise fermante suit l'ouverture.

Avant (extrait, mot pour mot) :

```js
<optgroup label={tt("Doppelfunktionen")}>{liste.map(p=><option key={p.wert} value={p.wert}>{p.label}</option>)}</optgroup>:null;})()}</select>
```

Après :

```js
<><option key="__doppel" value="__doppelfunktionen" disabled>{tt("— Doppelfunktionen —")}</option>{liste.map(p=><option key={p.wert} value={p.wert}>{p.label}</option>)}</>:null;})()}</JosanWahl>
```

Banc : src/__tests__/audit-fix-1213/klartext-und-wahl-audit-fix-1213.test.js ; chaîne : app-kopplung, erfassungs-stand,
tb-ersatz-bericht-tag.
