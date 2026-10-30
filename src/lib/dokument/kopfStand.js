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
import { aufSchreiben, sKopf, kontoAktuell, aufFicheGeschrieben } from "../storage.js";

export const KOPF_STAND_RPC = "dokumente_koepfe_stand_lesen";
export const KOPF_FICHE_RPC = "dokumente_kopf_stand_fiche";   // K4-WELLE (20261031099600)
const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js (sans import : ablage → serverZaehler → ici)

let tuerFehlt = false;
let laufend = null;     // promesse en vol
let letzter = null;     // { version, data, am, konto }
let horcht = false;
// NACHZUG r363.3m (K4-RETTUNG-BAU) : LES DEUX COTES RESTENT, ils ne parlent pas
// de la meme chose. La branche tient la NAHT (la tete de notre fiche, demandee au
// serveur) ; le train tient la raison du dernier `null` (K3-LN-MITTEL). Aucun des
// deux ne lit l etat de l autre.
let naht = null;        // K4-WELLE : { p, konto } — la tête de NOTRE fiche, demandée au serveur
let nahtTuerFehlt = false;
let nahtRpc = null;     // pour les bancs
// K3-LN-MITTEL (Audit 12-8, K3-PRÜFER-D #36 6525035218 ②) : pourquoi la dernière lecture a rendu `null`.
// « netz » (exception, 5xx, 408, 429) = la porte est tombée ; « anders » (refus de droit, réponse
// invalide…) = elle a répondu. Le planFolger ne saute son passage que sur « netz ».
let letzteStoerung = null;
export const kopfStandStoerung = () => letzteStoerung;

const standardRpc = async (name, args) => (await import("../../supabase.js")).supabase.rpc(name, args);
const gueltig = (d) => !!d && typeof d === "object" && Object.prototype.hasOwnProperty.call(d, "liste")
  && Number.isInteger(d.n) && d.n >= 0;

function horchen() {
  if (horcht) return; horcht = true;
  try { aufSchreiben((key) => { if (key === DOKUMENTE_KEY) { letzter = null; laufend = null; } }); } catch { /* hors navigateur */ }
  try { aufFicheGeschrieben(ficheGeschrieben); } catch { /* hors navigateur */ }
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
  if (naht && naht.konto === konto) await naht.p;   // K4-WELLE : la tête de notre fiche arrive (ou rien : lecture entière)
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

// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Audit 33 H2 ;
//  Auflagen K4-PRÜFER-W #43 6521578784) — APRÈS NOTRE FICHE, LA TÊTE DE CETTE
//  FICHE SEULE, DU SERVEUR ; LE STAND ENTIER NE REDESCEND PAS.
//
//  Staging : 3,88 Mo du stand ENTIER après chaque écriture de state:dokumente
//  (têtes du menu montées : master, chefin, teamleiter, lnb, qm). Quand
//  l'écriture est la NÔTRE et passe par `dokument_setzen` (une fiche, `r.teil`),
//  on demande au serveur la tête de CETTE fiche telle qu'il la tient
//  (`dokumente_kopf_stand_fiche`, 20261031099600 : stand à jour, ids uniques),
//  avec le nombre et le stempel (version, heure) de la ligne. Rien n'est
//  recalculé ici : une fiche que la garde du MA (trg_15) a recousue en silence
//  (Kundenmodus, appareil MA — hotfix 20261031099500) arrive telle que le
//  serveur la porte (R1). L'heure vient du serveur (R2 : pas de fenêtre).
//  On recoud seulement si : même compte ; le stand gardé est celui de la
//  version d'avant (`letzter.version === vor`) ; la version d'après vaut
//  exactement avant + 1 (personne entre deux) ; le serveur la confirme ; la
//  place est la même (ou ajoutée en fin). Sinon : rien, lecture entière comme
//  avant. Bank : src/__tests__/k4-welle/k4-welle-koepfe-delta.test.js,
//  …/k4-welle-kopf-stand-fiche-pglite.test.js
// ============================================================
function ficheGeschrieben({ key, dok, vor, nach, konto } = {}) {
  if (key !== DOKUMENTE_KEY || nahtTuerFehlt || !letzter || !dok || typeof dok.id !== "string" || !dok.id) return;
  const basis = letzter;
  if (basis.konto !== konto || vor == null || basis.version !== vor || nach !== vor + 1) return;
  const e = { konto, p: naehen(basis, String(dok.id), nach, konto) };
  naht = e;
  e.p.then(() => { if (naht === e) naht = null; });
}

async function naehen(basis, id, nach, konto) {
  try {
    const { data, error, status } = await (nahtRpc || standardRpc)(KOPF_FICHE_RPC, { p_id: id });
    if (error) { if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) nahtTuerFehlt = true; return null; }
    const alt = basis.data && basis.data.liste;
    if (!data || data.frisch !== true || data.version !== nach || !Array.isArray(alt)) return null;
    if (!Number.isInteger(data.n) || data.n < 0 || !Number.isInteger(data.pos) || !Number.isInteger(data.laenge)) return null;
    const L = alt.length;
    if (!(data.pos < L ? data.laenge === L : data.pos === L && data.laenge === L + 1)) return null;
    if (kontoAktuell() !== konto || (letzter && letzter !== basis && letzter.version >= nach)) return null;
    const liste = alt.slice(); liste[data.pos] = data.kopf;
    letzter = { version: nach, data: { ...basis.data, liste, n: data.n, version: nach, am: data.am }, am: Date.now(), konto };
    return letzter.data;
  } catch { return null; }
}

/** Pour les bancs. */
// NACHZUG r363.3m : OUBLIER, C EST TOUT OUBLIER. Les deux cotes ont ajoute un etat,
// donc la remise a zero des bancs porte LES DEUX — sinon un banc herite de l autre.
export function _kopfStandVergessen() { tuerFehlt = false; laufend = null; letzter = null; naht = null; nahtTuerFehlt = false; letzteStoerung = null; }
export function _kopfStandNahtRpc(fn) { nahtRpc = typeof fn === "function" ? fn : null; }
