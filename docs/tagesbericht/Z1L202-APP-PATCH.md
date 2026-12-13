# Z1L202 — App.jsx, une ligne existante (13.12, Z1 ligne 202, clé `zwilling:modul_verhalten_1213`)

Fiche : docs/z1-rapports/q2-contre-audit-1213.md §7 (ligne 202). Fichier sous arbitrage : **changement minimal**, une
ligne existante modifiée, aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas).
Couche posée **après F5B**, sur une ligne qu'aucune autre couche ne touche : l'écran `gfcockpit` (Zahlen-Cockpit de la
Geschäftsführung) porte la même phrase du ch. 6 que `cockpit` (« Die Kette der Stunde und ihre Ausnahmen ») ; il reçoit le
même panneau `ZwVh.CockpitKette` (relais f5bAppHosts.js, verhalten/AppZwilling.jsx), avec les mêmes props qu'à la ligne
5719 (F5B). L'« après » ne contient pas l'« avant » (une espace devant `&&` : le même JSX).

Clé AUS : `ZwVh.CockpitKette` rend `null` (aucun nœud, aucune lecture). L'écran est celui d'hier.

## Ligne 6101

Avant (extrait, mot pour mot) :

```js
{["gfcockpit","berichte","entscheidungen"].includes(view)&&
```

Après :

```js
{view==="gfcockpit"&&<ZwVh.CockpitKette akteur={drole} weeks={data.weeks} lnState={props.lnState} welt={menueWelt} oeffne={go} istErreichbar={(v)=>allow.includes(v)} antraege={props.antraege}/>}{["gfcockpit","berichte","entscheidungen"].includes(view) &&
```
