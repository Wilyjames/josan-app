# L1 « Planifier et confirmer » (nuit du 30.11.2026) — l'envoi se juge aussi à la maId de la case (un remplacement dans chacune des lignes 413, 8882 et 8908 ; vague 2 : 21582)

**Constat M9 (B6bis, point b), vérifié.** Deux portes de la Disposition décident si une cloche de Schicht
peut partir vers un Mitarbeiter en demandant `schichtFreigegeben` (`planSenden.js`) — « cette semaine lui
a-t-elle été envoyée ? » — avec le seul NOM de la fiche :

- l. 8882, `melde` : la cloche `schicht_zuweisung` / `schicht_aenderung` vers `ma:<id>` ne part pas si la
  semaine à venir ne lui a pas été envoyée ;
- l. 8908, « Zwilling fertig » : l'avis `schicht_aenderung` aux personnes dont une case a changé.

Le nom de la fiche n'est pas toujours la graphie sous laquelle la semaine a été envoyée (clé state:wa
« <tag>_<nom de la case> ») : une case renommée après l'envoi rendait la semaine « non envoyée », et la cloche
était retenue à tort. La HF B6bis (M9, `m9/hf-b6bis-maid*`) écrit en plus la clé « <tag>#<maId> »
({ am, s: [sid…] }). Les deux portes passent donc la maId au juge (`maId:`, lu par la HF B6bis) ET relisent
la clé par maId elles-mêmes (`wocheAnMaIdGesendet`, `src/modules/bestaetigung/logic.js`, même lecture
que `waMaIdWoche` de la HF) : la règle tient avant comme après la pose de la HF. Sans clé « # » (prod du 30.11 :
0 clé « # » dans state:wa), le comportement est celui d'hier, octet pour octet.

**Hors de cette couche.** Les juges côté Mitarbeiter (l. 19790, 19915, 19962, 20006) : la HF B6bis les couvre
par la maId de la session. Les lignes 74 et 13024 (couche B6BIS de M9) ne sont pas touchées.

**UN remplacement dans CHACUNE des trois lignes, aucune insertion.** Aucune autre couche ne touche ces lignes :
l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes. `enteteModell.js`,
`AuthGate.jsx` : rien.

## Ligne 413

L'import du lecteur de la clé par maId, dans l'import existant de `bestaetigung/logic.js` ; vague 2 : sur la même
ligne, l'import statique de `verfuegbarkeitBeantwortet` (l.21582) — statique et non dynamique : un import dynamique
ferait un chunk de plus, et `vite build` refuse au-delà de MAX_ASSETS (140, `public/sw.js`).

Avant (extrait, mot pour mot) :

```js
import { selbstAntwortErlaubtAusSnap } from "../modules/bestaetigung/logic.js";
```

Après :

```js
import { selbstAntwortErlaubtAusSnap, wocheAnMaIdGesendet } from "../modules/bestaetigung/logic.js"; import { verfuegbarkeitBeantwortet } from "../lib/assistent/verfuegbarkeitAntwort.js";
```

## Ligne 8882

La porte de `melde` (cloche de Schicht vers `ma:<id>`).

Avant (extrait, mot pour mot) :

```js
if(w2&&m2&&!schichtFreigegeben({tag:w2.tag,monday:w2.monday,name:m2.name,waState}))return Promise.resolve(false);}
```

Après :

```js
if(w2&&m2&&!schichtFreigegeben({tag:w2.tag,monday:w2.monday,name:m2.name,maId:m2.id,waState})&&!wocheAnMaIdGesendet(waState,w2.tag,m2.id))return Promise.resolve(false);}
```

## Ligne 8908

« Zwilling fertig » (`id` = la maId de la personne dont la case a changé).

Avant (extrait, mot pour mot) :

```js
if(!nm9||!schichtFreigegeben({tag:week.tag,monday:week.monday,name:nm9,waState}))return;
```

Après :

```js
if(!nm9||(!schichtFreigegeben({tag:week.tag,monday:week.monday,name:nm9,maId:id,waState})&&!wocheAnMaIdGesendet(waState,week.tag,id)))return;
```

## Ligne 21582

L1 vague 2 (30.11.2026, C25-VERF) — la réponse à « {name} fragen ». `cycVerf` (Profil du Mitarbeiter,
MEINE VERFÜGBARKEIT) appelle en plus (import statique posé l.413, aucune ligne d'import ajoutée),
`verfuegbarkeitBeantwortet` (`src/lib/assistent/verfuegbarkeitAntwort.js`). Sous
read_from["assistent:verfuegbarkeit_antwort_glocke_1130"] = "an", la demande `verfuegbarkeit_anfrage` de ce jour
se retire et, si elle était ouverte, la cloche « Verfügbarkeit beantwortet » part à dispo:einsatzleiter. AUS : le
module rend `{ lauf: "aus" }` sans rien toucher ; l'écriture de `setVerf` est la même, avant l'appel.

Avant (extrait, mot pour mot) :

```js
    setVerf({...(verf||{}),[me.id]:my});};
```

Après :

```js
    setVerf({...(verf||{}),[me.id]:my});verfuegbarkeitBeantwortet({maId:me.id,name:me.name,datum:iso}).catch((e)=>console.warn("[verf] Antwort-Glocke",e));};
```

Contrôle : `npx vitest run --maxWorkers=2 src/__tests__/l1-plan-1130/ src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx`.
