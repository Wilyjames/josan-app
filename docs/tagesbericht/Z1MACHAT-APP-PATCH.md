# Z1MACHAT — App.jsx, 2 lignes (13.12, J2 : l'ancien MaChat ne dit plus « gesendet » quand rien n'est parti)

Fichier sous arbitrage : **changement minimal**, deux lignes existantes, aucune ligne neuve (App.jsx garde 22520 lignes ;
les numéros des autres couches ne bougent pas). Couche posée **après Z1AUDIT**, sur deux lignes qu'aucune autre couche
ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

Aucune clé. Même défaut que le chat Dispo du MA (Q8, DispoFaden.jsx:62) : réseau mort alors que le téléphone se croit
en ligne (`navigator.onLine` reste vrai), le message part dans la file hors ligne de `state:msgs`, mais le toast disait
déjà « Gesendet (…) — die zuständige Stelle sieht es sofort », avant même le verdict de l'écriture.
Désormais l'envoi garde la promesse de `setMsgs` (`zusage`) et le toast attend `rueckmeldung(zusage,"state:msgs")`
(W1-f, déjà importé ligne 284) :
- écrit → « Gesendet (…) — die zuständige Stelle sieht es sofort » (inchangé) ;
- déposé dans la file, ou appareil hors ligne → « Gespeichert (…) — wird gesendet, sobald wieder Netz da ist » ;
- refusé (`false`) → aucun toast de succès : la porte a déjà dit son refus (`spiegelSchreiben`).
Le message lui-même, sa forme (n°41 : écriture par fonction sous app:fix_tranche4_1208) et sa relecture ne changent pas.

## Ligne 21407

L'envoi : le bloc devient deux déclarations, et la promesse de l'écriture est gardée.

Avant (extrait, mot pour mot) :

```js
{const neuM={id:uid(),maId:me.id,name,from:"ma",topic:dtopic,text:t,ts:new Date().toISOString(),rd:false,rm:true};setMsgs(FIX4()?(p=>[...(p||[]),neuM]):[...msgs,neuM]);}
```

Après :

```js
const neuM={id:uid(),maId:me.id,name,from:"ma",topic:dtopic,text:t,ts:new Date().toISOString(),rd:false,rm:true};const zusage=setMsgs(FIX4()?(p=>[...(p||[]),neuM]):[...msgs,neuM]);
```

## Ligne 21419

Le toast : il attend le verdict et dit « Gespeichert » quand l'écriture n'est que déposée.

Avant (extrait, mot pour mot) :

```js
setTxt("");toast(typeof navigator!=="undefined"&&navigator.onLine===false?themenSatz(GESPEICHERT_OHNE_NETZ,TOPICS[dtopic]):themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic]));};
```

Après :

```js
setTxt("");rueckmeldung(zusage,"state:msgs").then(r=>{if(r.ok)toast(r.wartet||typeof navigator!=="undefined"&&navigator.onLine===false?themenSatz(GESPEICHERT_OHNE_NETZ,TOPICS[dtopic]):themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic]));});};
```

Bancs : src/__tests__/lot-c-app-1111/p007-4-gesendet-ohne-netz.test.js (extracteur adapté à la nouvelle forme, cas
« file » et « refus » ajoutés), src/__tests__/q8-ma-app-1213/ma-gesten-pglite.test.js ⑤ter ; chaîne : app-kopplung,
erfassungs-stand, tb-ersatz-bericht-tag.
