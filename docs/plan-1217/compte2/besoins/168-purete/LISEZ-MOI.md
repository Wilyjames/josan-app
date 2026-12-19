# BESOIN COMPTE 1 — C2-168-PURETE (lot I55) : raccord n° 19 complété d'une ligne de pose (19bis)

## Pourquoi

`zeit.test.js` (« pureté, paie, AUS ») était rouge sur la pose n + delta c2 ①–⑤ (arbre `reprise/c2-essai-n-plus-1219` @ c00dfb62e1),
UTC et Berlin : `zeit/neuBewertung168.js` sortait de `src/modules/v2` par **deux** chemins :

1. `lib/schalterKarte.js` (la lecture de la clé `concept:v2_neuberechnen_1219`) ;
2. `anschluss/neuberechnen.js → ausfuehrung/vorpruefung.js → dossier/entscheidung.js → autopilotRessourcen/planer.js → inventar.js`
   (le moteur 16.8 d'anschluss). Ce chemin n'était pas signalé : il ne vient d'aucun fichier modifié ici.

Sur c2-integration (sans ⑤), zeit.test est vert : le module n'y est pas.

## Le correctif (compte 2, branche `reprise/c2-168-appelant-1219`)

`neuBewertung168.js` n'importe plus que `./vertraege.js`. Sur le modèle de `lib/akteurKarte.js`, c'est **celui qui détient** la clé
et le moteur qui les pose, à son chargement : `neuberechnenEinrichten({ an, motor })`. Un appel peut aussi les passer en paramètre
(`o.an`, `o.motor`). Si rien n'est posé, la clé vaut AUS, comme le défaut de toute la carte. Les exports sont les mêmes, plus `neuberechnenEinrichten`.
Le banc `zeit/__tests__/purete-168-1219.test.js` compare l'ancienne et la nouvelle version : **même sortie à l'octet** sur 609 cas × 6 valeurs
de clé × 4 façons de la passer, 54 paires de lectures × 6 options, et une suite Merken / letzteNeuBewertung avec des bascules de la clé. Il est vert en UTC et à Berlin, et sa contre-épreuve est rouge.

## Ce que le compte 1 applique (zone anschluss)

La ligne de pose vit dans l'appelant, `anschluss/echt.js`, juste sous l'import du n° 19 :

```js
import { neuberechnenEinrichten, V2_NEUBERECHNEN } from "../zeit/neuBewertung168.js"; import * as NEUBERECHNEN_168 from "./neuberechnen.js"; import { schalterAn } from "../../../lib/schalterKarte.js";
neuberechnenEinrichten({ an: () => schalterAn(V2_NEUBERECHNEN), motor: NEUBERECHNEN_168 });
```

Deux façons de l'appliquer, au choix. Elles donnent le même arbre (vérifié avec `cmp` sur les 3 fichiers) :

- le n° 19 d’origine (`raccords-pose-n/19-echt-neuberechnen.patch`), **puis** `19bis-echt-pose.patch` ;
- ou `19-echt-neuberechnen-pur.patch` seul (le n° 19 et le 19bis réunis), à la place du n° 19.

Sans le 19bis, le n° 19 s'applique toujours, mais son banc « clé AN = effet » est rouge (1/4) : rien n'a posé la clé, donc la comparaison
reste éteinte. Avec la clé AUS, l'app est identique dans les deux cas. `echt.js` atteignait déjà `lib/schalterKarte.js` par `modell/schalter.js`.

## Preuve

Arbre jetable : pose n + delta ①–⑤ (c00dfb62e1), fusion du correctif, n° 19 et 19bis. Rien n'est poussé. Chaque fichier est lancé seul, avec `--maxWorkers=1`,
en UTC puis à Berlin, et `grep -E 'failed|skipped|:: *$'` est vide partout :
`raccord-neuberechnen-1219` 4/4 · `zeit.test` 33/33 · `neuberechnen-1219` 13/13 · `purete-168-1219` 17/17 ·
`keine-paie` 349/349 · `hf-ios/garde-statique` 3/3.

Fichiers ouverts : aucun fichier de paie et aucun épinglé. Aucune migration.

Les 17 bancs `anschluss/__tests__` qui citent echt.js ou `reinheit` ont tous été lancés seuls, en UTC et à Berlin, sur l'arbre avec 19 + 19bis.
14 sont verts. 3 sont rouges, **à l'identique sur la base c00dfb62e1 sans le correctif** : ils ne viennent ni du correctif ni du 19bis.
- `sicht-1218` : `ansicht/zwilling/{echt,reel}.js` lisent le calcul hors de LAUF_LESER ;
- `ecrans-echt-1218` : « src/legacy/App.jsx modifié » ;
- `heute-woche-1218` : `V2MeinZwilling.jsx`, 205 lignes au lieu de 204.
Build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`) : 161 assets, 0 hôte réel.
