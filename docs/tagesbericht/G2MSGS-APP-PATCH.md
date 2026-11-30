# G2 « Meldung refusée, Meldung retirée » (vague 4, lot G2, 30.11.2026) — `setMsgs` reprend la valeur d'avant quand le magasin refuse (un remplacement dans la ligne 1965)

**Constat (base m3/train56 @359a3b112b).** `setMsgs` (App.jsx l. 1965) pose la nouvelle liste à l'écran AVANT
l'écriture (`setMsgsS(n)`, optimiste), puis écrit `state:msgs`. Quand le magasin refuse pour de bon (trois
collisions, droit refusé, erreur du serveur), `spiegelSchreiben` dit le refus (un toast « „Nachrichten“: … NICHT
gespeichert ») et la promesse rend `false` — mais l'entrée refusée RESTAIT à l'écran. « Problem melden »
(MaPlan) : le chat montrait une Meldung qui n'est pas en base ; un nouvel essai en ajoutait une seconde.

**Le geste.** La valeur montrée juste avant le geste (`frisch.current.msgs`) est retenue au début de `setMsgs`
(`vorher`) ; au refus final, `zeigen(vorher)` la remet — par la même garde que le succès (`zeigen` : seulement si
rien d'autre n'a changé l'écran depuis ; une relecture déjà arrivée, ou un autre geste, l'emporte). Le refus reste
dit UNE fois, par `spiegelSchreiben` comme avant ; le chemin d'une valeur directe (non fonction) ne change pas ;
le succès ne change pas. Aucun import, aucune ligne ajoutée : le fichier garde ses 22520 lignes.

**UN remplacement dans la ligne 1965, aucune insertion.** Aucune autre couche ne touche cette ligne : l'« avant »
est la ligne de la base d'hier. L'extrait couvre le corps de `setMsgs` (la retenue en tête, la reprise en fin).
`enteteModell.js`, `AuthGate.jsx` : rien.

## Ligne 1965

`setMsgs` : la valeur d'avant retenue, puis remise si l'écriture est refusée.

Avant (extrait, mot pour mot) :

```js
const setMsgs=(v)=>{const n=frischerWert(frisch,"msgs",v);setMsgsS(n);if(typeof v!=="function")return spiegelSchreiben("state:msgs",n);let gezeigt=n;const zeigen=(w)=>{if(w!==gezeigt&&frisch.current&&frisch.current.msgs===gezeigt){frisch.current.msgs=w;setMsgsS(w);gezeigt=w;}};return(async()=>{let wert=n;for(let i=0;i<3;i++){try{await sSet("state:msgs",wert);zeigen(wert);return true;}catch(e){if(!istKollision(e))break;try{schreibMarkeVergessen("state:msgs");wert=v((await sGet("state:msgs",[]))||[]);}catch{break;}}}const ok=await spiegelSchreiben("state:msgs",wert);if(ok)zeigen(wert);return ok;})();};
```

Après :

```js
const setMsgs=(v)=>{const vorher=frisch.current?frisch.current.msgs:undefined;const n=frischerWert(frisch,"msgs",v);setMsgsS(n);if(typeof v!=="function")return spiegelSchreiben("state:msgs",n);let gezeigt=n;const zeigen=(w)=>{if(w!==gezeigt&&frisch.current&&frisch.current.msgs===gezeigt){frisch.current.msgs=w;setMsgsS(w);gezeigt=w;}};return(async()=>{let wert=n;for(let i=0;i<3;i++){try{await sSet("state:msgs",wert);zeigen(wert);return true;}catch(e){if(!istKollision(e))break;try{schreibMarkeVergessen("state:msgs");wert=v((await sGet("state:msgs",[]))||[]);}catch{break;}}}const ok=await spiegelSchreiben("state:msgs",wert);if(ok)zeigen(wert);else if(vorher!==undefined)zeigen(vorher);return ok;})();};
```

Bancs : `src/__tests__/v4-g2/g2-problem-melden-refus.test.jsx` (la VRAIE ligne exécutée : refus → l'entrée retirée,
un seul toast ; succès et collision rattrapée inchangés ; « Problem melden » sans second toast) ;
`src/__tests__/u-app1-1111/pr-dispo-c-07-set-msgs-kollision.test.js` et `src/__tests__/k3/w1f-ehrliche-rueckmeldung.test.js` (inchangés, verts).
