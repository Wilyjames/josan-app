# F5B — App.jsx, lignes existantes seulement (13.12, Z1 lot F5b, clé `zwilling:modul_verhalten_1213`)

Fiche : docs/schalter/zwilling-modul-verhalten-1213.md. Fichier sous arbitrage : **changement minimal**, des lignes
existantes, aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée
**après Z1R7**, sur des lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant ».

Clé AUS : chaque panneau `ZwVh.*` rend `null` (aucun nœud, aucune lecture). L'écran est celui d'hier.

## Ligne 79

L'import des panneaux dont l'écran hôte vit dans App.jsx (un seul espace de noms : les lots suivants n'ont plus à toucher
cette ligne). Le relais `f5bAppHosts.js` vit HORS de `verhalten/` : la garde ① de modul-verhalten-1213 interdit la chaîne
« zwillingRegler/verhalten » dans App.jsx. Le `;` final devient ` ;` suivi de l'import.

Avant (extrait, mot pour mot) :

```js
"../lib/smart/verbunden.js";
```

Après :

```js
"../lib/smart/verbunden.js" ; import * as ZwVh from "../modules/zwillingRegler/f5bAppHosts.js";   /* Z1 F5b (13.12) : les comportements du ch. 6 sur les écrans d'App.jsx, clé zwilling:modul_verhalten_1213 (AUS : rien rendu, rien lu) */
```

## Ligne 5719

Écran `cockpit` (M11, groupe « app ») : « Die Kette der Stunde und ihre Ausnahmen » — le panneau `ZwVh.CockpitKette` (verhalten/AppZwilling.jsx) réutilise `kettenBefund` (verhalten/leitungZwilling.js) par `KettenZwillingPanel`, sur la semaine d'aujourd'hui (comme le Cockpit, `weekIndexForDate`), avec `lnState` et le monde de la file (`menueWelt`) pour les conditions ; puis « Ersatz nach Wirkung » (HF3, `ErsatzNachWirkung.jsx`) pour les Ausfälle à venir de la semaine (`antraege`). Expression à part, posée devant `{view==="cockpit"&&<Cockpit` (milieu de ligne) ; la liste de `GfAbteilungLeiste` et `antraegeSicht={(antraege||[]).filter(seesAntrag)}` restent mot pour mot.

Avant (extrait, mot pour mot) :

```js
dispoMsgs={props.dispoMsgs}/>{view==="cockpit"&&<Cockpit
```

Après :

```js
dispoMsgs={props.dispoMsgs}/>{view==="cockpit"&&<ZwVh.CockpitKette weeks={data.weeks} lnState={props.lnState} welt={menueWelt} akteur={drole} oeffne={go} istErreichbar={(v)=>allow.includes(v)} antraege={props.antraege}/>}{view==="cockpit"&&<Cockpit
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

## Ligne 5724

Écran `plan` (M11) : « Abdeckung der nächsten Wochen » — `ZwVh.PlanZwilling` (la prévision existante `bedarfsprognose` → `abdeckung4Wochen`, calculée après le premier dessin du Wochenplan, `useNachDemZeichnen`). L'action ouvre la première semaine non couverte (`setWi`). En dessous, « Ersatz nach Wirkung gereiht » : pour chaque Ausfall à venir de la semaine affichée (`week`), le panneau
du serveur `ErsatzNachWirkung.jsx` (HF3 annexe 5, identique ; rien recalculé ici). Expression à part, posée devant : `<PlanEdit {...props}` reste mot pour mot (épinglé par w477-7-3). L'extrait « avant » porte l'indentation du début de ligne.

Avant (extrait, mot pour mot) :

```js
        {view==="plan"&&<PlanEdit
```

Après :

```js
        {view==="plan"&&<ZwVh.PlanZwilling weeks={data.weeks} sd={data.stammdaten} verf={props.verf} antraege={props.antraege} qualis={props.qualis} vw={vwSchale} waehlen={setWi} week={week}/>}{view==="plan"&&<PlanEdit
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

## Ligne 5733

Écran `bilanz` (M11) : « Was diese Woche verhindert wurde, in Stunden » — `ZwVh.BilanzZwilling` : un fait de la photo de la semaine (`state:smart-bilanz`), fermé par un geste tracé au Verlauf avant le début de sa Schicht ; les heures sont celles de la Schicht au plan. Seuls les profils « sonder.josan_bilanz » lisent les photos. Expression à part, posée devant : `<Bilanz week={week} … anfragen={bilanzLt.anfragen}` reste mot pour mot (épinglé par sim5-tankanfragen). Indentation dans l'« avant ».

Avant (extrait, mot pour mot) :

```js
        {view==="bilanz"&&(week?<Bilanz
```

Après :

```js
        {view==="bilanz"&&<ZwVh.BilanzZwilling drole={drole} weeks={data.weeks} welt={menueWelt} akten={bilanzAkten}/>}{view==="bilanz"&&(week?<Bilanz
```

## Ligne 5825

Écran `antr` (M11) : « Tausch: Qualifikation, Einweisung und Wirkung vor der Entscheidung. Vorschuss: nur der Weg zum richtigen Profil » — `ZwVh.AntrZwilling` (la lecture `useSonstigeAntraege` de l'écran, la porte des Nachweise `maPlanbar`, `tauschImpakt`) ; un Vorschuss ne montre que le profil qui décide, jamais un montant. Expression à part, posée devant le fragment ; indentation dans l'« avant ».

Avant (extrait, mot pour mot) :

```js
        {view==="antr"&&<>
```

Après :

```js
        {view==="antr"&&<ZwVh.AntrZwilling drole={drole} data={data} vw={vwSchale} welt={menueWelt}/>}{view==="antr"&&<>
```

## Ligne 13065

Écran WhatsApp (`wa`) : en tête, « Wann erinnern? » (verhalten/WaErinnerung.jsx, version HF3 annexe 5 identique à z1/hotfix-regler-1213 : les Einsätze `eins` et `best.statusVon` de l'écran, aucune lecture neuve hors state:conf2 sous la clé). L'action mène à
« Wer hat nicht bestätigt », le seul écran qui relance (07.10.2026) ; rien n'est envoyé d'ici. La classe passe en expression JSX (`{"…"}`, même DOM) pour que l'« après » ne contienne pas l'« avant ».

Avant (extrait, mot pour mot) :

```js
className="wax rf-komm rf-komm-wa">
```

Après :

```js
className={"wax rf-komm rf-komm-wa"}><ZwVh.ZwillingWaErinnerung week={week} eins={eins} statusVon={best.statusVon} waState={waState}/>
```

## Ligne 17268

Écran `finanzen` (M11) : « Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt » — `ZwVh.FinanzenZwilling` réutilise `wirtschaftBefund` (verhalten/geldZwilling.js) par le panneau de la Statistik, chargé à la demande ; seulement pour un profil qui voit Gewinn et Marge (`kannStatistik`, la règle de l'écran). Posé en tête de la racine, devant la barre d'outils : la ligne 17267 (`<div className="co-finanzen" data-anker="finanzen">`, épinglée par hint-fehler-*) n'est pas touchée. Indentation dans l'« avant ».

Avant (extrait, mot pour mot) :

```js
    <div className="plan-toolbar no-print">
```

Après :

```js
    <ZwVh.FinanzenZwilling recht={kannStatistik} data={data} fin={fin} fuelwk={fuelwk} rechnreg={rechnreg} ist={ist} befund={befund}/><div className="plan-toolbar no-print">
```
