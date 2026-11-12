# Clause 305 : les trois sources du menu que personne ne produisait

Fenêtre 2, le 01.10.2026. le propriétaire, clause 305, mot pour mot : « les menus n'ont pas de notification ».

Ce document est une **remise**, pas une correction : les lignes ci dessous appartiennent à `src/legacy/App.jsx`, qui est à la fenêtre intégratrice. La couche pure, elle, est posée et mesurée (`c9984590` puis le commit de ce document).

---

## 1. La mécanique, parce que tout le reste en découle

La file des décisions lit ses sources dans le monde que la coque lui donne (`weltFuerKoordination`).

| état de la source | ce que la file fait | ce que le menu montre |
|---|---|---|
| absente (ou `undefined`, que `weltFuerKoordination` retire) | **une** entrée `nichtGemessen` | `zaehlerFuerMenue` rend `null`, donc un **tiret permanent** |
| `0` ou `[]` | **aucune** entrée | rien, c'est à dire « j'ai regardé, il n'y a rien » |
| un nombre, une liste | une entrée par fait | le compte |

Les deux premiers états disent donc deux choses différentes. C'est pourquoi la règle est **`undefined` tant que rien n'est lu, et jamais zéro** : un zéro sur une liste qui n'est pas revenue du dépôt est un mensonge tranquille, et il s'affiche en vert.

Mesuré au banc (`k305-die-quellen-die-niemand-erzeugte`, 21 cas) : sans source, `entscheidungen` rend bien une entrée `nichtGemessen` avec `anzahl: null`, et `zaehlerFuerMenue("unterkunft", welt).unterkunft` vaut `null`.

---

## 2. Ce qui est posé et mesuré (rien à faire ici)

| source | fonction | fichier |
|---|---|---|
| `kraftstoffOffen` | `kraftstoffOffenZahl(anfragen)` | `src/modules/kraftstoff/logic.js` |
| `belegeFehlen` | `belegeFehlenZahl(anfragen)` | `src/modules/kraftstoff/logic.js` |
| `unterkunftFehlt` | `unterkunftFehltListe({ week, einsaetze, unterkuenfte, baustellenAdr, regeln, startVon })` | `src/modules/unterkunft/menue.js` |

Les trois rendent `undefined` quand leur entrée n'est pas lue, et seulement alors.

**Deux lectures d'un même nom, réduites à une.** `belegeFehlen` se calculait déjà deux fois : `GfCockpit` compte `belegFehlt`, `DiagnoseView` compte `belegFehlt` **et** `status !== "eingereicht"`. Le texte de la règle dit « Zur Betankung wurde kein Beleg nachgereicht » : c'est la première, et `belegFehlt` porte déjà ses deux gardes (il faut une transaction, un Belegverlust enregistré clôt la chasse). La seconde cacherait un plein sans pièce au motif que sa demande est encore en cours de décision.

**Un lit ailleurs est un fait, pas un reproche.** Les deux verdicts qui font un cas sont `fehlt` et `andere_baustelle`, exactement le seau « fall » de `hausStufeSeau`. Chaque cas porte son motif en propre, et celui d'un lit ailleurs **nomme l'autre chantier**.

**Le cas que j'ai failli écrire.** Aucun cas trouvé mais au moins un homme en `pruefung` : la liste vide dirait « tout le monde est logé ». Elle vaut `undefined`, et la file écrit « nicht gemessen », ce qui est la vérité.

---

## 3. Les lignes à poser dans `menueWelt`

### Ancre de texte
Dans `src/legacy/App.jsx`, composant `Dispo`, le `useMemo` qui commence par :

```
  const menueWelt=useMemo(()=>weltFuerKoordination({
```

et dont la dernière source actuelle est `abwesenheitOffen:week?(()=>{…})():undefined,`.

### Ce qui manque dans cette portée, et c'est le vrai travail

`Dispo` a `data` (donc `data.stammdaten`) et `week`. Il n'a **ni** les logements **ni** les demandes de Kraftstoff, et il n'a pas `startVon` (qui vit dans `PlanEdit`, l. 6396). Il faut donc deux lectures et une fonction, à poser avant le `useMemo` :

```js
  // CLAUSE 305 — les deux sources du Kraftstoff et celle de l'Unterkunft
  // n'avaient aucun producteur : le menu portait un tiret permanent.
  // La MÊME clé que `useLeitstand` : React Query ne refait pas la requête.
  const ukMenueQ=useQuery({queryKey:UNTERKUNFT_QK,queryFn:()=>unterkunftRepository.liste()});
  const ltMenueQ=useQuery({queryKey:["kraftstoff","leitstand"],queryFn:()=>kraftstoffRepository.leitstand()});
  // `useLeitstand` rend `q.data || {anfragen:[]}` : ce repli transforme une
  // liste NON LUE en zéro mesuré. On lit donc le succès de la requête.
  const anfragenMenue=ltMenueQ.isSuccess&&ltMenueQ.data?ltMenueQ.data.anfragen:undefined;
  const startVonMenue=(n)=>{const m=maByName(data.stammdaten,n);return (m&&m.start)||"";};
```

### Les trois lignes, à ajouter dans l'objet du `useMemo`

```js
    kraftstoffOffen:kraftstoffOffenZahl(anfragenMenue),
    belegeFehlen:belegeFehlenZahl(anfragenMenue),
    unterkunftFehlt:unterkunftFehltListe({week,einsaetze:week?weekEinsaetze(week):null,
      unterkuenfte:ukMenueQ.isSuccess?ukMenueQ.data:null,
      baustellenAdr:(data.stammdaten&&data.stammdaten.baustellenAdr)||null,
      regeln:null,startVon:startVonMenue}),
```

### Le tableau des dépendances

```
  }),[week,ub.laedt,ub.badge,lnOffen,props.lohnAbrechnungUngesehen,antraege]);
```
devient
```
  }),[week,ub.laedt,ub.badge,lnOffen,props.lohnAbrechnungUngesehen,antraege,
    anfragenMenue,ukMenueQ.isSuccess,ukMenueQ.data,data.stammdaten]);
```

### Les imports

Vérifié dans le fichier : `unterkunftRepository` et `UNTERKUNFT_QK` sont déjà importés (l. 349), `maByName` (l. 199), `weekEinsaetze` (l. 227) et `kraftstoffRepository` (l. 363) aussi. Les trois fonctions neuves sont **exportées par les deux `index.js`** de leurs modules, donc deux lignes suffisent :

```js
import { kraftstoffOffenZahl, belegeFehlenZahl } from "../modules/kraftstoff/index.js";
import { unterkunftFehltListe } from "../modules/unterkunft/index.js";
```

Et, pour la correction du § 4, `dayDate` et `isoDay` doivent être dans la portée (`lib/dates.js`) : `isoDay` l'est déjà, vérifie `dayDate`.

---

## 4. Un quatrième défaut, trouvé en écrivant le banc : `abwesenheitOffen` compte toujours zéro

Le producteur posé hier pour cette même clause lit `e.datum` sur les Einsätze :

```js
      return E.some(e=>e&&nm(e.name)===nm(a.name)&&String(e.datum||"").slice(0,10)>=von&&…);
```

**`weekEinsaetze` ne produit pas de champ `datum`.** Il rend `tag`, qui est un **index de jour** (0 à 6), et `weekTag`. Donc `String(e.datum||"").slice(0,10)` vaut la chaîne vide, `"" >= "2026-09-28"` est faux, et le filtre ne retient **jamais** personne : l'entrée Abwesenheiten affiche zéro, en silence, même avec une demande ouverte posée sur une Schicht planifiée.

Mesuré, et tenu par le contrat partagé : dernier cas du banc `k305-die-quellen-die-niemand-erzeugte` (« Un Einsatz ne porte pas de date, et qui le croit compare du vide »). Le jour d'un Einsatz se dérive comme partout ailleurs dans la maison : `isoDay(dayDate(week.monday, e.tag))`.

La correction, dans la même ancre de texte :

```js
    abwesenheitOffen:week?(()=>{const E=weekEinsaetze(week);const nm=(s)=>clean(s).toLowerCase();
      // Un Einsatz ne porte pas de date : son jour se DÉRIVE du lundi et de
      // son index. `e.datum` valait toujours "" et ce compteur toujours 0.
      const tagVon=(e)=>{const d=dayDate(week.monday,e.tag);return d?isoDay(d):"";};
      return (antraege||[]).filter(a=>a&&(a.typ==="urlaub"||a.typ==="krank")&&(a.status==="eingereicht"||a.status==="in_pruefung")&&a.von)
        .filter(a=>{const von=String(a.von).slice(0,10),bis=String(a.bis||a.von).slice(0,10);
          return E.some(e=>e&&nm(e.name)===nm(a.name)&&tagVon(e)>=von&&tagVon(e)<=bis&&clean(e.status)!=="Storniert");}).length;})():undefined,
```

---

## 5. Ce que je n'ai pas fait, et pourquoi

Je n'ai pas touché `App.jsx` : il est à toi, et quatre fenêtres écrivent dedans ce soir. Je n'ai pas câblé les trois sources moi même, donc **le tiret du menu est encore là** : la couche pure est prête et mesurée, l'écran ne l'est pas. Tant que les lignes du § 3 ne sont pas posées, rien de visible n'a changé pour le propriétaire, et il faut le dire ainsi.

Mesure de ma part : 119 fichiers, 1 553 cas verts sur `src/modules/unterkunft` et `src/modules/kraftstoff`, eslint muet.
