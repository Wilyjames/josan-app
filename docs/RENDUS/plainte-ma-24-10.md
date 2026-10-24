# Mesure — plainte MA du 24.10 (« la confirmation reprend Non confirmé »)

Campagne SIM5, repo `josan-app`, clone `train-8-fonte` (`31b1c260` — tête en
production). MESURE SEULE : aucune correction, aucun code touché.

## Plainte (via Thierry, 24.10)

« Quand je confirme le Schicht ça prend, après ça remet Non confirmé. »
Précision de Wilfrid : le retour est **immédiat** (pas à la réouverture de
l'app) — ce qui disqualifie d'emblée le rejeu offline à la reconnexion.

## 1. Chemin exact de la confirmation (côté MA)

`src/modules/bestaetigung/components/SchichtBestaetigung.jsx:115` — bouton
`✓ Bestätigen` → `onAntwort(e, "bestaetigt")`.

→ `src/modules/bestaetigung/hooks.js:83` `antworten()` → commande
`schichtBestaetigen` (`befehle.js`) → `src/modules/bestaetigung/repository.js:159`
`antwort()`, qui écrit :

```
CONF2_KEY[wKey(tag, name)].schichten[schichtKey] =
  { st: "bestaetigt", v: fingerprint(snap), snap, ts }
```

## 2. Chemins candidats écartés

- **CAS / `tagSetzen`** (`src/lib/storage.js:727-736`) : en cas de collision
  de version, la mutation est **rejouée entièrement** sur l'état frais — elle
  ne ramène jamais une ancienne valeur. Ne peut pas produire ce revert.
- **Rejeu offline** : écarté par la précision de Wilfrid (retour immédiat,
  pas au rechargement).
- **Abonnement temps réel** (`src/data/realtimeTabellen.js:22-23` — tables
  `schichten`/`zuweisungen` → invalidation de la query `"bestaetigung"`) :
  n'écrase rien directement ; c'est seulement un déclencheur de plus du
  mécanisme du §3 ci-dessous, pas une cause distincte.

## 3. Chemin gagnant — `abwesenheitAbgleichen` redéclenché par sa propre écriture

`src/legacy/App.jsx:7653-7667` :

```js
useEffect(() => {
  if (nurLesen || !week || !week.tag || best.laedt) return;
  const maId = (name) => maByName(data.stammdaten, name)?.id;
  const istAbwesend = (name, id, isoTag) => { ... };
  rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId })
    .then(...).catch(...);
}, [week && week.tag, best.statusMap, abs, verf, nurLesen]);
```

`best.statusMap` (`src/modules/bestaetigung/hooks.js:69-73`) est un `Map`
**neuf à chaque refetch** de la query `["bestaetigung", tag]` — y compris
celui que la confirmation du MA déclenche elle-même via `refresh()`
(`hooks.js:89`, appelé en fin de `antworten()`). Le changement de référence
du `Map` refait tourner cet effet **immédiatement, dans le même cycle de
rendu** qui suit la confirmation.

L'effet rappelle `rueckRepository.abwesenheitAbgleichen`
(`src/modules/bestaetigung/repository.js:896`), qui :
- ne retient que les entrées `statusMap.get(e.id).st === "bestaetigt"`
  (`src/modules/bestaetigung/absenz.js:24`) ;
- **et** pour lesquelles `istAbwesend(name, id, isoTag)` répond vrai
  (`App.jsx:7656-7662` : une Abwesenheit genehmigt — Urlaub/Krank — **ou**
  `verf[id][isoTag] === "nein"`).

Condition exacte de la bascule et motif posé (`repository.js:934-936`) :

```js
const basis = materialisiereLegacy({ ...alt.schichten }, conf[wk], seine, wk in conf2);
neuConf2[wk] = { ...alt, ts, schichten: { ...basis,
  [k.schichtKey]: { st: "pendeln", ts, quelle: "app",
    grund: abwesenheitPendelnGrund(k) } } };
```

soit `grund = "Abwesenheit (<raison>) am <jour> — Zuweisung erneut prüfen"`.

Donc : si le MA a déjà, pour ce jour précis, une absence/indisponibilité
enregistrée, la Schicht qu'il vient juste de confirmer est aussitôt
rebasculée en `"pendeln"` — avant même que l'écran ait fini de refléter sa
propre confirmation.

## 4. Scénario reproducteur le plus probable

Une Zuweisung reste active (ou a été laissée/replanifiée) un jour où le MA
porte déjà, dans les données, une Abwesenheit approuvée (Urlaub/Krank
genehmigt) ou un `verf[id][isoTag] = 'nein'` non nettoyé — typiquement une
indisponibilité saisie avant que la Disposition ne le planifie malgré tout,
ou une donnée restée en place après coup. Le MA confirme sa Schicht : le ✓
s'affiche un instant, puis — dans le même rendu, parce que sa propre
confirmation a changé la référence de `best.statusMap` et redéclenché
l'effet — la Schicht repasse en ⏳ (`pendeln`) avec le motif « Abwesenheit ».
Du point de vue du MA : « ça prend, puis ça remet Non confirmé », instantané,
sans recharger la page.

C'est le chemin le plus probable en production :
- il explique le **« immédiat »** sans aucun aller-retour réseau (c'est un
  second effet React qui tourne dans le même cycle, pas un rejeu différé) ;
- il est **déterministe** dès que la donnée d'absence/indisponibilité existe
  pour ce jour — donc reproductible à volonté, contrairement à une vraie
  collision CAS (rare, et qui ne revert pas) ;
- le temps réel n'est qu'un déclencheur parmi d'autres du même effet (il
  peut aussi le refaire tourner), pas une cause à part.

## 5. Correction minimale proposée (NON appliquée — mesure seule)

Ne pas rejouer `abwesenheitAbgleichen` sur un simple changement de référence
de `best.statusMap` (qui change à chaque refetch, y compris celui de la
propre confirmation) : ne le redéclencher que sur un changement réel de
`(abs, verf, week.tag)`, ou — plus ciblé — exclure de
`abwesenheitsKonflikte` la Schicht que le MA vient de confirmer dans ce même
cycle de rendu, pour laisser à l'Einsatzleiter/au prochain passage réel de
l'effet le soin de trancher le conflit d'absence.

Rappel du brief : la bannière `RueckzugHinweis` (informer le MA du retour +
motif) est déjà livrée dans `t9-rueckzug` — cette mesure vise la cause, pas
l'affichage du motif.

## 6. Banc rouge qui prouverait la correction

Seed : `conf2` vide pour la semaine, `verf[id][isoTag] = 'nein'` posé pour un
MA sur une Schicht `zaehlt=true` de cette même semaine (incohérence
volontaire : Schicht planifiée + indisponibilité déjà enregistrée ce jour).

```js
await bestaetigungRepository.antwort({ ...., status: "bestaetigt", ... });
// sans attendre de tick / refetch supplémentaire —
// reproduit le même cycle que l'effet React de App.jsx:7653
const { faelle } = await rueckRepository.abwesenheitAbgleichen({ week, istAbwesend, maId });
const map = wochenStatus(week, conf, await sGet(CONF2_KEY, {}));
expect(map.get(e.id).st).toBe("pendeln"); // ROUGE aujourd'hui — devrait rester "bestaetigt"
```

Rouge aujourd'hui : la confirmation qui vient d'être écrite est annulée par
le même passage d'`abwesenheitAbgleichen` qu'elle a elle-même provoqué.

## 7. Le label exact affiché à l'écran du MA après la rebascule

Ce n'est PAS « Non confirmé » ni « offen » : l'entrée `pendeln` a sa propre
pastille, distincte de celle d'une Schicht jamais confirmée.

`src/modules/bestaetigung/components/SchichtBestaetigung.jsx:34` — table
`LABEL` :

```js
pendeln: ["⏳", "unsicher"],
```

Rendu à `SchichtBestaetigung.jsx:76` :

```js
<span className={"bst-pill " + farbe}>{(LABEL[st] || LABEL.offen)[0]} {tt((LABEL[st] || LABEL.offen)[1])}</span>
```

→ pastille **⏳ unsicher** (traduit par `tt()` dans la langue du MA).
Couleur : `src/modules/bestaetigung/logic.js:248-249` — `FARBE.pendeln =
"orange"` (`farbeFuer("pendeln")`), donc une pastille **orange**, ni le vert
de `bestaetigt` ni le rouge d'`offen`.

Même vocabulaire ailleurs dans la maison (Personalakte) :
`src/modules/bestaetigung/logic.js:440-446`, `STAND_WORT.pendeln =
"unsicher"` — un seul mot pour les deux écrans.

Le motif, lui, est visible juste à côté : `SchichtBestaetigung.jsx:111-112`
affiche `status.grund` entre guillemets dès que `stellvertretend` ou un
refus le porte — mais PAS pour `pendeln` seul (la condition ne teste que
`st === "abgelehnt" || status.stellvertretend"`). Donc le MA voit bien
« ⏳ unsicher », sans le motif « Abwesenheit (...) » juste en dessous : il
voit sa confirmation reculer, sans l'explication, à moins que la bannière
`RueckzugHinweis` (t9-rueckzug, déjà livrée) ne la lui donne ailleurs à
l'écran. C'est cohérent avec « ça remet Non confirmé » comme description
d'un MA qui voit son ✓ disparaître et n'a, sur cette pastille précise, que
« unsicher » pour le dire — pas le mot allemand pour « non confirmé ».
