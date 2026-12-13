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
