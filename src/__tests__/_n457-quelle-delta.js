// M8 · nuit 22.11.2026 · lot n°457 (Heute et nav MA jugent le Sakra au maId, clé ma:sakra_maid_1121, AUS) — DELTA NOMMÉ
// des bancs qui lisent le texte d'App.jsx. Sous AUS ou sans maId, `istSakraRolle` rend exactement `istSakra(data,name)`
// (banc du lot : src/__tests__/m8-nuit-1121/sakra-heute-maid.test.js). Comme _n148-quelle-delta.js : le banc ramène CES
// endroits, et SEULEMENT eux, à leur forme d'avant, puis juge comme hier. Chaque `neu` doit se trouver EXACTEMENT `anzahl`
// fois, sinon le banc tombe. Lecteur : src/modules/maTabbar/__tests__/ma-nav-rolle.test.jsx ①.
export const N457_QUELLE = [
  { neu: 'import { istSakra, istLnPflichtig, lnKey, lnRecMitInhalt } from "../modules/ln/logic.js"; import { istSakraRolle } from "../lib/sakraMaId.js";',
    alt: 'import { istSakra, istLnPflichtig, lnKey, lnRecMitInhalt } from "../modules/ln/logic.js";', anzahl: 1 },
  { neu: 'rolle={istSakraRolle(data,name,me&&me.id)?tt("Sakra"):""}',
    alt: 'rolle={istSakra(data,name)?tt("Sakra"):""}', anzahl: 1 },
];
/** Ramène chaque `neu` à son `alt` ; lève si un `neu` n'apparaît pas exactement `anzahl` fois. */
export function mitN457Delta(text, liste = N457_QUELLE) {
  let t = text;
  for (const { neu, alt, anzahl } of liste) {
    const n = t.split(neu).length - 1;
    if (n !== anzahl) throw new Error(`delta n°457 : « ${neu.slice(0, 60)} » trouvé ${n}× (attendu ${anzahl}×)`);
    t = t.split(neu).join(alt);
  }
  return t;
}
