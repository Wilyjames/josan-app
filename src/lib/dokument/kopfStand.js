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
//
//  29.10.2026 · K3-BOOT-DOKU (Koordinator #36 6501695719) — UN LECTEUR SANS
//  VERSION NE RETÉLÉCHARGE PAS UN STAND INCHANGÉ. Staging r358 (master) : la
//  porte rendait 3,88 Mo au démarrage ET encore 3,88 Mo au repos, sans aucune
//  écriture de state:dokumente — les têtes du menu (`koepfe.js`) la demandent
//  sans `version`, et chaque invalidation de ["dokumente"] relançait tout le
//  stand. Désormais, quand une réponse est gardée pour CE compte, on demande
//  d'abord la tête de la ligne (`sKopf`, quelques octets) : même version et
//  même heure, la réponse gardée ; sinon (version neuve, écriture d'un autre
//  arrivée par le temps réel, tête inconnue, saisie en file), la porte comme
//  avant. Une réponse n'est jamais rendue à un autre compte que celui qui l'a
//  lue. Bank : src/__tests__/k3boot/k3-koepfe-stand-ohne-version.test.js
// ============================================================
import { aufSchreiben, sKopf, kontoAktuell } from "../storage.js";

export const KOPF_STAND_RPC = "dokumente_koepfe_stand_lesen";
const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js (sans import : ablage → serverZaehler → ici)

let tuerFehlt = false;
let laufend = null;     // promesse en vol
let letzter = null;     // { version, data, am, konto }
let horcht = false;
// K3-LN-MITTEL (Audit 12-8, K3-PRÜFER-D #36 6525035218 ②) : pourquoi la dernière lecture a rendu `null`.
// « netz » (exception, 5xx, 408, 429) = la porte est tombée ; « anders » (refus de droit, réponse
// invalide…) = elle a répondu. Le planFolger ne saute son passage que sur « netz ».
let letzteStoerung = null;
export const kopfStandStoerung = () => letzteStoerung;

const standardRpc = async (name) => (await import("../../supabase.js")).supabase.rpc(name);
const gueltig = (d) => !!d && typeof d === "object" && Object.prototype.hasOwnProperty.call(d, "liste")
  && Number.isInteger(d.n) && d.n >= 0;

function horchen() {
  if (horcht) return; horcht = true;
  try { aufSchreiben((key) => { if (key === DOKUMENTE_KEY) { letzter = null; laufend = null; } }); } catch { /* hors navigateur */ }
}

async function holen(rpc, konto) {
  letzteStoerung = null;
  try {
    const { data, error, status } = await rpc(KOPF_STAND_RPC);
    if (error) {
      if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) { tuerFehlt = true; return undefined; }
      letzteStoerung = istNetzStoerung(status) ? "netz" : "anders";
      return null;
    }
    if (!gueltig(data)) { letzteStoerung = "anders"; return null; }
    letzter = { version: data.version, data, am: Date.now(), konto };
    return data;
  } catch { letzteStoerung = "netz"; return null; }
}
/** Réseau ou serveur indisponible : 5xx, 408 (borne), 429 (trop de requêtes), ou pas de statut. */
export function istNetzStoerung(status) {
  const st = Number(status);
  return !Number.isFinite(st) || st === 0 || st >= 500 || st === 408 || st === 429;
}

/** La réponse de la porte unique. `version` (facultatif) : celle de la ligne
 *  connue de l'appelant — une réponse gardée de cette version est rendue sans
 *  requête. `frischMs` (facultatif) : une réponse gardée plus jeune est rendue
 *  (la première lecture du menu reprend celle du badge, comme celle du planFolger). */
export async function kopfStandLesen({ rpc = standardRpc, version, frischMs } = {}) {
  horchen();
  if (tuerFehlt) return undefined;
  const konto = kontoAktuell();
  if (letzter && letzter.konto !== konto) letzter = null;   // K3-BOOT-DOKU : jamais la réponse d'un autre compte
  if (letzter && ((version != null && letzter.version === version) || (frischMs > 0 && Date.now() - letzter.am < frischMs))) return letzter.data;
  if (laufend && laufend.konto === konto) return laufend.p;
  if (version == null && letzter && await unveraendert(letzter)) return letzter.data;
  const p = holen(rpc, konto);
  const e = { p, konto };
  laufend = e;
  try { return await p; } finally { if (laufend === e) laufend = null; }
}

// K3-BOOT-DOKU : la ligne porte-t-elle encore la version ET l'heure de la réponse gardée ?
const zeit = (x) => { const t = Date.parse(x); return Number.isFinite(t) ? t : String(x); };
async function unveraendert(alt) {
  const k = await sKopf(DOKUMENTE_KEY);
  if (letzter !== alt) return false;   // une écriture locale l'a effacée pendant la question
  if (!k || !k.da || k.v == null || k.v !== alt.version) return false;
  const am = alt.data && alt.data.am;
  return am == null || k.am == null ? am == null && k.am == null : zeit(am) === zeit(k.am);
}

/** Pour les bancs. */
export function _kopfStandVergessen() { tuerFehlt = false; laufend = null; letzter = null; letzteStoerung = null; }
