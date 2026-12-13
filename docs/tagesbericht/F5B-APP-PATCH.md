# F5B — App.jsx, lignes existantes seulement (13.12, Z1 lot F5b, clé `zwilling:modul_verhalten_1213`)

Fiche : docs/schalter/zwilling-modul-verhalten-1213.md. Fichier sous arbitrage : **changement minimal**, des lignes
existantes, aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée
**après Z1R7**, sur des lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant ».

Clé AUS : chaque panneau `ZwVh.*` rend `null` (aucun nœud, aucune lecture). L'écran est celui d'hier.

## Ligne 79

L'import des panneaux dont l'écran hôte vit dans App.jsx (un seul espace de noms : les lots suivants n'ont plus à toucher
cette ligne). Le `;` final devient ` ;` suivi de l'import.

Avant (extrait, mot pour mot) :

```js
"../lib/smart/verbunden.js";
```

Après :

```js
"../lib/smart/verbunden.js" ; import * as ZwVh from "../modules/zwillingRegler/verhalten/appHosts.js";   /* Z1 F5b (13.12) : les comportements du ch. 6 sur les écrans d'App.jsx, clé zwilling:modul_verhalten_1213 (AUS : rien rendu, rien lu) */
```

## Ligne 5723

Écran `monat` : en tête, « gemessen und vorhergesagt » (verhalten/PeriodeZwilling.jsx, règle periodeZwilling.js) — des
heures et des Schichten, aucun montant ; les semaines sont celles que l'écran a déjà (`data.weeks`), aucune lecture neuve.
L'action « Status im Plan nachtragen » ouvre la semaine de la première Schicht passée sans statut (`setWi` + `go("plan")`,
comme `openWeek` de l'écran Quartal). Le panneau est une expression à part, posée devant : `{view==="monat"&&<MonatView `
reste mot pour mot (épinglé par r17-monat-ist). L'extrait « avant » porte l'indentation du début de ligne.

Avant (extrait, mot pour mot) :

```js
        {view==="monat"&&<MonatView
```

Après :

```js
        {view==="monat"&&<ZwVh.PeriodeZwilling weeks={data.weeks} art="monat" oeffnen={(e)=>{const i=(data.weeks||[]).findIndex((w)=>w&&w.tag===e.weekTag);if(i>=0)setWi(i);go("plan");}}/>}{view==="monat"&&<MonatView
```

## Ligne 5731

Écran `quartal` : le même panneau, `art="quartal"` ; le fragment s'ouvre ici et se ferme ligne 5732.

Avant (extrait, mot pour mot) :

```js
{view==="quartal"&&<QuartalView data={data}
```

Après :

```js
{view==="quartal"&&<><ZwVh.PeriodeZwilling weeks={data.weeks} art="quartal" oeffnen={(e)=>{const i=(data.weeks||[]).findIndex((w)=>w&&w.tag===e.weekTag);if(i>=0)setWi(i);go("plan");}}/><QuartalView data={data}
```

## Ligne 5732

La fermeture du fragment ouvert ligne 5731.

Avant (extrait, mot pour mot) :

```js
go("plan");}:null}/>}
```

Après :

```js
go("plan");}:null}/></>}
```

## Ligne 13065

Écran WhatsApp (`wa`) : en tête, « Erinnerung zum richtigen Zeitpunkt » (verhalten/WaErinnerung.jsx). L'action mène à
« Wer hat nicht bestätigt », le seul écran qui relance (07.10.2026) ; rien n'est envoyé d'ici. La classe passe en expression JSX (`{"…"}`, même DOM) pour que l'« après » ne contienne pas l'« avant ».

Avant (extrait, mot pour mot) :

```js
className="wax rf-komm rf-komm-wa">
```

Après :

```js
className={"wax rf-komm rf-komm-wa"}><ZwVh.WaErinnerung week={week} waState={waState} go={go}/>
```
