// ============================================================
//  LAUF 4 · LES LOIS DE L'APP, LUES CHEZ LEUR AUTEUR (lot M7).
//
//  Un invariant qui RECOPIE la règle qu'il contrôle ne contrôle plus rien : il
//  compare l'app à une seconde arithmétique, et c'est la copie qui dérive
//  ([[une-loi-ecrite-en-arithmetique-derive]]). Le moteur importe donc les
//  fonctions de l'app elles-mêmes, et seulement celles dont la clôture
//  d'imports ne touche NI le stockage, NI Supabase, NI React :
//
//    src/lib/woche.js            weekEinsaetze, schnappschuss, fingerprint
//    src/lib/lohn.js             istEinsatz, netMinutes
//    src/lib/diagnose.js         diagnose (les douze contrôles du §13.2)
//    src/modules/antraege/timeline.js      vorschussRest (l'autorité du §7)
//    src/modules/bestaetigung/logic.js     statusFuer, sKey, wKey
//
//  CE QUI N'EST PAS IMPORTÉ, ET POURQUOI :
//   · `weekToRows` (data/repositories/planung.js) — son module tire
//     `storage.js` et `queryClient`. Il s'INJECTE : `pruefen(welt, { gesetze:
//     { weekToRows } })`. Sans lui, l'invariant des deux mondes dit
//     `ohne_gegenstand` au lieu de deviner.
//   · `bettKonflikte` (unterkunft/logic.js) — même raison (`lib/geo.js`). Seule
//     sa borne de dates est reprise, dans `welt.mjs#zeitraumBeruehrt`, avec sa
//     référence.
//
//  `woche.js` porte un état de module (`setDurchfuehrung`) que `weekEinsaetze`
//  lit : `mitDurchfuehrung` le pose pour la durée d'une lecture et le repose
//  comme il l'a trouvé — un moteur ne laisse pas de traces dans ce qu'il lit.
// ============================================================
import { weekEinsaetze, schnappschuss, fingerprint, gleicherFingerprint, setDurchfuehrung }
  from "../../../../src/lib/woche.js";
import { istEinsatz, netMinutes } from "../../../../src/lib/lohn.js";
import { diagnose } from "../../../../src/lib/diagnose.js";
import { vorschussRest } from "../../../../src/modules/antraege/timeline.js";
import { statusFuer, sKey, wKey } from "../../../../src/modules/bestaetigung/logic.js";

export const GESETZE = Object.freeze({
  weekEinsaetze, schnappschuss, fingerprint, gleicherFingerprint,
  istEinsatz, netMinutes, diagnose, vorschussRest, statusFuer, sKey, wKey,
});

/** D'où vient chaque loi — le rapport le dit, pour qu'on sache où aller
 *  quand un invariant devient rouge. */
export const HERKUNFT = Object.freeze({
  weekEinsaetze: "src/lib/woche.js:776",
  schnappschuss: "src/lib/woche.js:79",
  fingerprint: "src/lib/woche.js:81",
  istEinsatz: "src/lib/lohn.js:621",
  netMinutes: "src/lib/lohn.js",
  diagnose: "src/lib/diagnose.js:54",
  vorschussRest: "src/modules/antraege/timeline.js:240",
  statusFuer: "src/modules/bestaetigung/logic.js:159",
  weekToRows: "src/data/repositories/planung.js:227 (injecté)",
});

/** Lit une semaine avec l'état de `durchfuehrung` du monde posé, puis le
 *  repose. Jamais de `finally` oublié : si la loi jette, l'état revient. */
export function mitDurchfuehrung(durch, fn) {
  setDurchfuehrung(durch && typeof durch === "object" ? durch : {});
  try { return fn(); }
  finally { setDurchfuehrung({}); }
}
