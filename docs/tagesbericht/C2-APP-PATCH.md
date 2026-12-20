# Tagesbericht · C2 — les sources des règles neuves de la file (patch à poser par le porteur du jeton)

**Concept v7 §4 « C »**, lot C2 (axe T2 §4.3) : six familles de faits entrent dans la file des décisions
(`src/lib/entscheidungen.js`, `C2_REGELN`), chacune sous SA clé `entscheidungen:*`. Leurs sources viennent d'UN hook neuf,
`src/hooks/useC2Quellen.js`, que la coque étale dans le monde de la file (`menueWeltBau`). **Pourquoi un patch :**
`src/legacy/App.jsx` se prend par jeton (M8) ; App.jsx n'est PAS édité sur `m3/tb-c2c4`.

**TROIS lignes remplacées, aucune insertion** (le fichier garde ses 22520 lignes). Aucune ne touche une ligne d'A10, A12,
AERSATZ ou C (717, 4037, 4041, 6126, 6127) : l'ordre de pose avec eux est libre. `enteteModell.js`, `AuthGate.jsx`,
`roles.js`, `styles.js` : aucun changement.

**Toutes clés C2 absentes = hier au bit près** : le hook ne lance aucune requête (`enabled: false`) et rend le MÊME objet
gelé vide (`C2_LEER`) à chaque rendu ; `...C2_LEER` n'ajoute aucune clé au monde, et la dépendance `c2Menue` ne change
jamais → `menueWelt`, les pastilles et la file sont ceux d'hier (banc `src/lib/__tests__/c2-quellen.test.jsx`).
Clé AN : les faits arrivent dans la file (Entscheidungsfeld, Kompass, Wochenvorrat), **jamais dans une pastille de menu**
(`pastille: false`, concept « zéro pastille neuve »).

Contrôle : `TZ=Europe/Berlin npx vitest run src/lib/__tests__/c2-quellen.test.jsx --maxWorkers=1` (③ : chaque « avant »
est la ligne vivante, chaque « après » n'ajoute que le texte nommé).

## Ligne 200

L'import du hook, collé après celui de `useMinutenTakt` (même ligne, le commentaire de fin reste).

#### avant

~~~~text
import StabilesFeld from "../components/StabilesFeld.jsx";import { wocheAendern } from "../lib/wocheEntwurf.js";import { weekEinsaetzeGemerkt as weekEinsaetze } from "../lib/weekEinsaetzeCache.js";import { leerlaufNach } from "../lib/leerlauf.js";import { GemerkterTeil } from "../hooks/GemerkterTeil.js";import { useMinutenTakt } from "../hooks/useMinutenTakt.js";   /* PERF 03.11 : une frappe ne copie que le chemin touché */
~~~~

#### après

~~~~text
import StabilesFeld from "../components/StabilesFeld.jsx";import { wocheAendern } from "../lib/wocheEntwurf.js";import { weekEinsaetzeGemerkt as weekEinsaetze } from "../lib/weekEinsaetzeCache.js";import { leerlaufNach } from "../lib/leerlauf.js";import { GemerkterTeil } from "../hooks/GemerkterTeil.js";import { useMinutenTakt } from "../hooks/useMinutenTakt.js";import { useC2Quellen } from "../hooks/useC2Quellen.js";   /* PERF 03.11 : une frappe ne copie que le chemin touché */
~~~~

## Ligne 4524

Le hook (au même niveau que les autres hooks du composant, avant `useMemo` de la ligne 4575) et l'étalement de ses sources EN TÊTE du monde : les clés d'hier, écrites après, gardent leur valeur.

#### avant

~~~~text
  const menueWeltBau=(jetztIso)=>weltFuerKoordination({   /* PERF 03.11 : le bâtisseur, rejoué par le tic avec l heure neuve */
~~~~

#### après

~~~~text
  const c2Menue=useC2Quellen({drole,week,data});const menueWeltBau=(jetztIso)=>weltFuerKoordination({...c2Menue,   /* PERF 03.11 : le bâtisseur, rejoué par le tic avec l heure neuve */
~~~~

## Ligne 4577

La dépendance du `useMemo` de `menueWelt` (fin de la liste ; `C2_LEER` ne change jamais tant que les clés sont absentes).

#### avant

~~~~text
    dokVeilleSchale,radarMenue,koSchale.gelesen,koSchale.entscheidungen,qmMenue,minuteTick]);
~~~~

#### après

~~~~text
    dokVeilleSchale,radarMenue,koSchale.gelesen,koSchale.entscheidungen,qmMenue,minuteTick,c2Menue]);
~~~~
