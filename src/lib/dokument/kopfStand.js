// ============================================================
//  EXT-17 · 28.10.2026 (R3.5.1, perf) — LES TÊTES ET LE NOMBRE DU MENU, UNE
//  LECTURE.
//
//  Au démarrage, le badge « Postfach » (`serverZaehlen`, offenePflicht) et les
//  compteurs LN du menu (`dokumenteKoepfe`) appelaient chacun SA porte, en
//  parallèle ; le serveur convertissait deux fois la même ligne (Staging,
//  1 159 fiches : 859 + 750 ms ; 57014 sous charge). La porte unique
//  `dokumente_koepfe_stand_lesen` (20261030240000/240100) rend les deux :
//  {liste, n, version, am}. Ici :
//   · une lecture EN VOL se partage (les deux lecteurs du démarrage) ;
//   · la dernière réponse est gardée avec sa `version` : un lecteur qui
//     connaît la version de la ligne (le badge, par `sKopf`) la reprend tant
//     qu'elle n'a pas bougé ; une écriture locale de state:dokumente l'efface ;
//   · rien n'est écrit (lecture STABLE).
//  Rendu : `undefined` = porte absente (serveur d'avant : chaque lecteur
//  reprend sa porte R3.4) ; `null` = je ne sais pas ; sinon la réponse.
// ============================================================
import { aufSchreiben } from "../storage.js";

export const KOPF_STAND_RPC = "dokumente_koepfe_stand_lesen";
const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js (sans import : ablage → serverZaehler → ici)

let tuerFehlt = false;
let laufend = null;     // promesse en vol
let letzter = null;     // { version, data, am }
let horcht = false;

const standardRpc = async (name) => (await import("../../supabase.js")).supabase.rpc(name);
const gueltig = (d) => !!d && typeof d === "object" && Object.prototype.hasOwnProperty.call(d, "liste")
  && Number.isInteger(d.n) && d.n >= 0;

function horchen() {
  if (horcht) return; horcht = true;
  try { aufSchreiben((key) => { if (key === DOKUMENTE_KEY) { letzter = null; laufend = null; } }); } catch { /* hors navigateur */ }
}

async function holen(rpc) {
  try {
    const { data, error, status } = await rpc(KOPF_STAND_RPC);
    if (error) {
      if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) { tuerFehlt = true; return undefined; }
      return null;
    }
    if (!gueltig(data)) return null;
    letzter = { version: data.version, data, am: Date.now() };
    return data;
  } catch { return null; }
}

/** La réponse de la porte unique. `version` (facultatif) : celle de la ligne
 *  connue de l'appelant — une réponse gardée de cette version est rendue sans
 *  requête. `frischMs` (facultatif) : une réponse gardée plus jeune est rendue
 *  (la première lecture du menu reprend celle du badge, comme celle du planFolger). */
export async function kopfStandLesen({ rpc = standardRpc, version, frischMs } = {}) {
  horchen();
  if (tuerFehlt) return undefined;
  if (letzter && ((version != null && letzter.version === version) || (frischMs > 0 && Date.now() - letzter.am < frischMs))) return letzter.data;
  if (laufend) return laufend;
  const p = holen(rpc);
  laufend = p;
  try { return await p; } finally { if (laufend === p) laufend = null; }
}

/** Pour les bancs. */
export function _kopfStandVergessen() { tuerFehlt = false; laufend = null; letzter = null; }
