# K-ROUGES-E · 4 bancs « manifeste ⑤ » rouges sur l'essai (tête b4a16872f1, contient 41fac37b44)

Aucune assertion retirée ni affaiblie, aucun fichier source changé. Résultat : les 21 échecs ont une cause de paie → NON PROUVÉ.

Bancs : `node --import <wache-journal> node_modules/.bin/vitest run <fichier> --maxWorkers=1`, TZ=UTC et TZ=Europe/Berlin (résultats identiques).
Grep 13:58Z : ne sort que zwilling-fichen-index / messung-schalter-manifest / echtzeit-karte, permis (l'essai contient 41fac37b44) ; pas de welt.mjs, pas d'attrape.

| banc | échecs | causes |
|---|---|---|
| einsatz-ruhig | 2 | ④ « une vraie lacune » : weekEinsaetze (woche.js) est un bouchon `() => undefined` sous la garde → planAblaufBefund lève, la carte dit « Abgleich nicht verfügbar » ; ⑤ épinglés : le banc lit lohn.js (refusé) |
| gewohnheit-ruhig | 5 | ③ « abw », ④ ×3 : même bouchon weekEinsaetze (wochenStunden : « liste is not iterable ») ; ⑤ lecture de lohn.js refusée |
| uhrzeit-lesen | 5 | ③ netMinutes (lecture de lohn.js, bouchon → undefined) ; ④ ×3 : weekEinsaetze bouchon (uhrzeitOffen1215.js:36) ; ⑤ lecture de woche.js refusée |
| chiffres-einsatz | 9 | planSendenEinsaetze, semaine du jour (Berlin), Gewohnheit ×4 : fonctions de woche.js bouchonnées (undefined/null) ; « fiche et générés » : `echtzeit-karte.mjs --check` — liste des noms de paie 34 → 35, instantané `echtzeit-karte.gesperrt.json` à renouveler par le compte 1 (non faisable sans la paie) |

Preuve du bouchon : une sonde importe woche.js sous le banc : `typeof weekEinsaetze` = function, source `() => undefined`, valeur rendue undefined (plugin paie-garde.vite, « fonction NEUTRE »).

Pour lever : lancer ces bancs avec PAIE_ECHT / sans bouchon (aucune session autorisée), ou renouveler l'instantané echtzeit-karte (compte 1). Les assertions restent telles quelles.

Wache : copie locale (scratchpad, non commitée) = scripts/paie-garde.wache.mjs de l'essai (déjà /lohn/i sur le chemin entier, 2 exceptions exactes) + journal immédiat de chaque refus (heure, pid, chemin, pile), y compris les workers. Preuves : src/a/bLohnC.js refusé, xdigitalOhneDokument.js refusé, les 2 chemins exacts lus ; sonde dans un worker vitest : refus au journal avec le pid du worker.
Refus pendant les 8 passes : 6 (un par passe einsatz-ruhig/gewohnheit-ruhig/uhrzeit-lesen × 2 TZ), tous issus du `lies()` du banc lui-même (lohn.js ×4, woche.js ×2), 0 de indexBauen, 0 hors banc.

## Ordre n°29 (14:49Z) — 3 bancs de plus
- **lauf4/leser-anker-poser ⑬** : cause = artefact `ANKER-APP-A-POSER.md` non régénéré (6 231 → 6 234 lignes `data-anker` : 3 ancres de plus dans src depuis). Corrigé : régénéré par son script sous la wache (0 refus) ; en plus la garde du script porte sur le chemin entier (`/lohn/i`, au lieu du début de segment). 21/21 UTC + 21/21 Berlin, 0 refus.
- **paie-stack-filter-1219d ③** : NON PROUVÉ. La contre-épreuve imprime le témoin ZEUGE d'un fichier de paie factice (`/tmp/c1219d-stack-*/lohnordner/zeile.js`) lu par vite ; sous la wache (stricte, celle de l'essai aussi) cette lecture est refusée → le témoin n'existe jamais. 2/3 verts, assertion gardée. 4 refus au journal (2 par fuseau), tous `loadAndTransform` de vite sur ce faux fichier.
- **lot6-konvergenz-1218** : 10/10 UTC et 10/10 Berlin sous la wache de l'essai (« [wache] 382 lectures, 0 paie ») et sous ma wache stricte avec journal : 0 refus, plus aucune lecture de paie.
