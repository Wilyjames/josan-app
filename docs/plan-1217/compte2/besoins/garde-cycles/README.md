# C2-GARDE-CYCLES (lot interne I87, COORDINATION 2) — garde des cycles d'import dans les scènes V2

19.12.2026. Branche `reprise/c2-garde-cycles-1219`, partie de la pose n du moment `c66236039a` (pose-1218-n-essai).
Aucun fichier de paie ouvert : le graphe s'arrête au CHEMIN, le paquet ne lit pas les régions de paie. Aucun lookbehind.

## Ce qui casse vraiment (diagnostic corrigé)
Mon diagnostic du lot I72 nommait `fuhrpark/repository.js → fix403.js`. La mesure dit autre chose :
- import paresseux de fix403 dans `fuhrpark/repository.js` seul : liste-karte-chromium **reste 0/4** ;
- dans `stammdatenTabellen.js` seul : **4/4**. `backup.js` et `fuhrpark/repository.js` n'y sont pour rien ;
- le chemin passe par la PAIE (`src/lib/lohnsaetze.js` importe `stammdatenTabellen.js`, vu par son seul nom de fichier). Aucun
  graphe c2 ne peut donc le suivre (règle : la paie n'est pas ouverte) ;
- mécanisme dans le paquet (rolldown, un seul script) : au premier niveau, dans le bloc de `src/lib/fix403-gardes.json`, un appel
  `init_plausibilitaet()` atteint `init_logic$17` (kraftstoff/logic.js), défini ~12 000 lignes PLUS BAS → `undefined` →
  « init_logic$17 is not a function ». Aucun module du cycle n'appelle rien au chargement : un critère « export appelé au
  premier niveau » ne l'aurait pas vu.

## La garde — `src/__tests__/c2-cycles/cycles-scenes-1219.test.js` (+ `_graphe.js`, `_paquet.js`)
- ① **paquet** : 5 scènes (lage, dossier, krise, zwilling, pilot), assemblées comme les bancs Chromium (`buendeln`), sans
  navigateur, ~3 s chacune. Un `init_A()` de premier niveau qui atteint un `init_B` défini plus bas = rouge, avec la chaîne. Cas
  connu nommé : `lage · init_plausibilitaet → init_logic$17` (compte 1, sortie = patch 01).
- ② **graphe statique** : il recense 10 cycles atteints depuis les mêmes entrées, chacun nommé avec son propriétaire, ainsi que le nombre de
  portes de chacun et les appels au chargement d'un nom venu du cycle (0 aujourd'hui). Un cycle nouveau, une porte nouvelle ou
  un appel au chargement le rend rouge. **Limite constatée** : les cycles et les portes de ② sont IDENTIQUES sur l'état vert
  (reprise/c2-sens-essai-n-1219 @16a26fc6fb) et sur l'état rouge (pose n). ② seul n'aurait pas vu init_logic$17, d'où ①.
- ③ **contre-épreuve** : tant que `stammdatenTabellen.js` importe fix403 en statique, ① DOIT retrouver le cas ; sinon, il ne doit
  plus le voir.

| preuve (chaque banc seul, UTC et Berlin) | résultat |
|---|---|
| garde sur la branche (pose n c66236039a) | 9/9 |
| garde sur pose n e1a1bffb40 (copie) | 9/9, le cas est retrouvé |
| garde, liste des cas connus vidée (pose n) | **rouge** : `lage · init_plausibilitaet → init_logic$17 · ligne 108360 (src/lib/fix403-gardes.json) avant la définition ligne 120392 (src/modules/kraftstoff/logic.js)` |
| garde + patch 01 | 9/9 (③ : le cas a disparu) |

## Patch 01 pour le compte 1 — `01-fix403-paresseux-stammdatenTabellen.patch` (BESOIN COMPTE 1)
- `src/data/repositories/stammdatenTabellen.js` : `fix403Tor.stammdatenFichen()` devient
  `(await import("../../lib/fix403.js")).fix403Tor.stammdatenFichen()`, sur la même ligne, avant `sb()`. Dans une fonction `async`,
  un refus est un rejet, avant tout appel réseau, comme avant. La dernière ligne (l'import) devient un commentaire : aucune
  ligne ne bouge.
- `src/__tests__/rouges-403-1218/fix-403-client.test.js` : le câblage attendu pour ce fichier suit (même garde, même place ; la
  dernière ligne attendue est le commentaire). Aucune garde n'est relâchée.
- `git apply --check` OK sur pose n c66236039a et sur e1a1bffb40.

| banc (chaque banc seul) | pose n | pose n + patch 01 (UTC, Berlin) |
|---|---|---|
| liste-karte-1219-chromium | 0/4 | 4/4, 4/4 |
| c2-zugang-1219-chromium | 0/19 | 19/19, 19/19 |
| fix-403-client | 9/9 | 9/9, 9/9 |
| c2-403-scan | — | 11/11 |
| 14 bancs qui lisent stammdatenTabellen (pglite et purs ; les 2 bancs du dossier stundenlohn sont écartés, par prudence pour la paie) | — | verts, sauf wortlaut-532-stammdaten-fiche-pglite 16/17, **déjà rouge sans le patch** sur la pose n (non causé) |

L'idée de départ (import paresseux de fix403 dans `fuhrpark/repository.js`) n'est pas livrée : la mesure montre qu'elle ne répare rien.
