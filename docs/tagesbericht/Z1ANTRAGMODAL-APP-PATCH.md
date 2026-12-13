# Z1ANTRAGMODAL — App.jsx, 3 lignes (13.12, J2, décision Z1 : la modale Antrag nomme ceux que la cloche atteint)

Fichier sous arbitrage : **changement minimal**, trois lignes existantes, aucune ligne neuve (App.jsx garde 22520 lignes ;
les numéros des autres couches ne bougent pas). Couche posée **après Z1KLARTEXT**, sur trois lignes qu'aucune autre couche
ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

Aucune clé. Pour la Krankmeldung, la modale Antrag de l'ancienne App disait « an / Kommt an Verwaltung & Lohnbuchhaltung »
et « Geht direkt an Verwaltung & Lohnbuchhaltung » — le FIL de routage. La cloche « Neu: Krankmeldung » de `submit`
atteint pourtant Verwaltung, Lohnbuchhaltung, Einsatzleitung, Geschäftsführung, Teamleiter et Administrator
(antragGlockenEmpfaenger("krank") + ANTRAG_ZIELE.krank), et jamais le LN-Management. La modale lit désormais la même
source que la tuile du MA (`krankEmpfaengerText`, src/modules/ma-einreichen/krankEmpfaenger.js) ; pour les autres
types, `antragZielMitGlocke(typ)` rend `antragZiel(typ)` tel quel. « Entscheidet » ne change pas.

## Ligne 593

L'import, posé devant le commentaire de la ligne.

Avant (extrait, mot pour mot) :

```js
antragEntscheidetWirklich } from "../modules/antraege/logic.js";   //
```

Après :

```js
antragEntscheidetWirklich } from "../modules/antraege/logic.js"; import { antragZielMitGlocke, krankEmpfaengerText } from "../modules/ma-einreichen/krankEmpfaenger.js";   //
```

## Ligne 21987

L'en-tête de la modale (« an … ») et la bande « Kommt an / Entscheidet » lisent `antragZielMitGlocke(typ)`.

Avant (extrait, mot pour mot) :

```js
(antragZiel(typ))}</b><button className={"m-x"+(typ==="urlaub"?" mx-q-ub-x":"")} onClick={onClose} aria-label={tt("Schließen")}>{typ==="urlaub"?<LinienIcon name="kreuz" size={18}/>:tt("×")}</button></div>{(z=>z.kommtAn&&<div className="antrag-ziel" data-anker="antrag.ziel"><span>{tt("Kommt an")} <b>{tt(z.kommtAn)}</b></span><span>{tt("Entscheidet")} <b>{z.entscheiden.map(r=>DROLE_LABEL[r]||r).join(" · ")}</b></span></div>)(antragZiel(typ))
```

Après :

```js
(antragZielMitGlocke(typ))}</b><button className={"m-x"+(typ==="urlaub"?" mx-q-ub-x":"")} onClick={onClose} aria-label={tt("Schließen")}>{typ==="urlaub"?<LinienIcon name="kreuz" size={18}/>:tt("×")}</button></div>{(z=>z.kommtAn&&<div className="antrag-ziel" data-anker="antrag.ziel"><span>{tt("Kommt an")} <b>{tt(z.kommtAn)}</b></span><span>{tt("Entscheidet")} <b>{z.entscheiden.map(r=>DROLE_LABEL[r]||r).join(" · ")}</b></span></div>)(antragZielMitGlocke(typ))
```

## Ligne 22041

L'aide de la Krankmeldung.

Avant (extrait, mot pour mot) :

```js
tt(antragZiel("krank").kommtAn)
```

Après :

```js
tt(krankEmpfaengerText())
```

Banc : src/__tests__/q8-ma-app-1213/ma-krank-empfaenger.test.js (la modale = les cloches du submit) ; chaîne : app-kopplung,
erfassungs-stand, tb-ersatz-bericht-tag.
