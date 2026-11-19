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
// ============================================================
//  LOT B2 · 03.11.2026 — LES TÊTES DEPUIS UN ZUG. `dokumente_koepfe_stand_seit`
//  (20261103171500) : première lecture = entière, avec son `zug` ; ensuite on
//  envoie ce zug et le serveur ne rend que les fiches changées (`neu`), retirées
//  (`weg`) et, si l'ordre a bougé, l'ordre (`ids`). La base du delta (`basis`)
//  survit à nos écritures (elle n'est jamais rendue telle quelle) ; un delta qui
//  ne colle pas (longueur, id inconnu) → lecture entière. Porte absente (serveur
//  d'avant), en erreur, réponse vide ou sans `ganz` → la porte unique d'EXT-17
//  comme avant (absente/refusée/sans `ganz` : plus redemandée).
//  Bank : src/__tests__/lot-b2/lotb2-koepfe-delta-pglite.test.js
// ============================================================
import { perfSchalterAn } from "../imLeerlauf.js";
import { aufSchreiben, sKopf, kontoAktuell, aufFicheGeschrieben } from "../storage.js"; import { kopfBasisLaden, kopfBasisMerken, kopfBasisGeneration, kopfGanzLaden, kopfGanzMerken } from "./kopfBasisGeraet.js";   // 15.11 lenteur : la base du delta survit à un rechargement

export const KOPF_STAND_RPC = "dokumente_koepfe_stand_lesen";
export const KOPF_FICHE_RPC = "dokumente_kopf_stand_fiche";   // K4-WELLE (20261031099600)
export const KOPF_SEIT_RPC = "dokumente_koepfe_stand_seit";   // LOT B2 (20261103171500)
const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js (sans import : ablage → serverZaehler → ici)

let tuerFehlt = false;
let laufend = null;     // promesse en vol
let letzter = null;     // { version, data, am, konto }
let horcht = false;
let seitTuerFehlt = false;   // LOT B2 : la porte delta manque (serveur d'avant)
let basis = null;       // LOT B2 : { konto, zug, ids, liste } — la base du delta
let geraetGefragt = null;   // 15.11 : le compte pour lequel la base gardée sur l'appareil a déjà été demandée (une fois par chargement)
// Vereinigung (K3-QCM-2, Nachzug auf r363.3m): die Naht der Welle und der
// Störungsgrund des Trains sind zwei verschiedene Dinge am selben Modul —
// die eine sagt, woher der Kopf kommt, der andere, warum die letzte Lesung
// null war. Keiner ersetzt den anderen, beide bleiben.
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

const FEHLT = Symbol("seitFehlt");
const istFehlend = (error, status) => status === 404 || /PGRST202|42883/.test(String((error && error.code) || ""));

/** LOT B2 : les têtes depuis le zug de `basis` ; FEHLT = prendre la porte d'EXT-17. */
async function holenSeit(rpc, konto) {
  //  15.11.2026 · lenteur — au premier passage d'un chargement, la base gardée sur l'appareil (kopfBasisGeraet.js)
  //  remplace la base absente : le serveur ne rend alors que le delta, plus la liste entière (2,2 Mo en prod).
  if (!(basis && basis.konto === konto) && geraetGefragt !== konto && konto != null) {
    geraetGefragt = konto;
    try { const g = await kopfBasisLaden(konto); if (g && !(basis && basis.konto === konto) && kontoAktuell() === konto) basis = g; } catch { /* le chemin d'avant */ }
  }
  const b = basis && basis.konto === konto && basis.zug != null ? basis : null; const generation = kopfBasisGeneration();   // 15.11 (verdict CTRL) : la génération de l'appareil AVANT la requête — une sortie pendant le vol la fait avancer
  for (const zug of b ? [b.zug, null] : [null]) {
    const { data, error, status } = await rpc(KOPF_SEIT_RPC, { p_zug: zug });
    if (error) {
      // absente ou refusée (4xx) : plus redemandée ; réseau : cette fois seulement — la porte d'EXT-17 répond
      if (istFehlend(error, status) || !istNetzStoerung(status)) seitTuerFehlt = true;
      return FEHLT;
    }
    if (!data || typeof data !== "object" || typeof data.ganz !== "boolean") { if (data) seitTuerFehlt = true; return FEHLT; }
    let liste = null;
    if (data.ganz) { if (gueltig(data)) liste = data.liste; else { letzteStoerung = "anders"; return null; } }
    else if (zug != null) liste = mischen(b, data);
    if (!liste || !Number.isInteger(data.n) || data.n < 0) continue;   // le delta ne colle pas : lecture entière
    const ids = liste.map((k) => (k && typeof k === "object" ? String(k.id) : null));
    basis = data.zug != null && ids.every((x) => x != null) ? { konto, zug: data.zug, ids, liste } : null; if (basis && !(b && b.zug === basis.zug) && kontoAktuell() === konto) kopfBasisMerken(basis, { generation });   // 15.11 : gardée sur l'appareil quand le zug a bougé — jamais pour un compte qui n'est plus connecté (réponse arrivée après la sortie)
    const out = { liste, n: data.n, version: data.version, am: data.am };
    letzter = { version: out.version, data: out, am: Date.now(), konto }; if (!basis && data.ganz && kontoAktuell() === konto && ganzGeraetAn()) kopfGanzMerken(konto, out, { generation });   /* 19.11 hf-lenteur-2-7 (CTRL 0epc, M3 xzqt) : clé AUS = rien n'est écrit sur l'appareil */   // 18.11 lenteur : réponse entière SANS zug → gardée sur l'appareil (voir ganzVomGeraet, au pied)
    return out;
  }
  basis = null;
  letzteStoerung = "anders";
  return null;
}

/** Applique un delta à la base ; null = il ne colle pas. */
function mischen(b, d) {
  if (!b || !Array.isArray(d.neu) || !Array.isArray(d.weg) || !Number.isInteger(d.laenge)) return null;
  const map = new Map(b.ids.map((id, i) => [id, b.liste[i]]));
  for (const id of d.weg) map.delete(String(id));
  for (const e of d.neu) {
    if (!e || typeof e !== "object" || e.kopf == null) return null;
    const id = String(e.id);
    if (!Array.isArray(d.ids) && !map.has(id)) return null;   // une fiche nouvelle vient avec l'ordre
    map.set(id, e.kopf);
  }
  if (!Array.isArray(d.ids) && d.weg.length) return null;
  const ids = Array.isArray(d.ids) ? d.ids.map(String) : b.ids;
  if (ids.length !== d.laenge) return null;
  const liste = new Array(ids.length);
  for (let i = 0; i < ids.length; i++) { const k = map.get(ids[i]); if (k === undefined) return null; liste[i] = k; }
  return liste;
}

async function holen(rpc, konto) {
  letzteStoerung = null; { const g = await ganzVomGeraet(konto); if (g) return g; }
  if (!seitTuerFehlt) {
    try {
      const r = await holenSeit(rpc, konto);
      if (r !== FEHLT) return r;
    } catch { letzteStoerung = "netz"; return null; }
    letzteStoerung = null;
  }
  try {
    const { data, error, status } = await rpc(KOPF_STAND_RPC);
    if (error) {
      if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) { tuerFehlt = true; return undefined; }
      letzteStoerung = istNetzStoerung(status) ? "netz" : "anders";
      return null;
    }
    if (!gueltig(data)) { letzteStoerung = "anders"; return null; }
    letzter = { version: data.version, data, am: Date.now(), konto }; if (kontoAktuell() === konto && ganzGeraetAn()) kopfGanzMerken(konto, data);   // 19.11 hf-lenteur-2-7 : clé AUS = aucune copie entière sur l'appareil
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
// Vereinigung: das Vergessen muss ALLES vergessen, sonst trägt eine Bank den
// Rest der vorigen in sich — die Naht der Welle und den Störungsgrund des
// Trains.
export function _kopfStandVergessen() { ganzGefragt = null; tuerFehlt = false; laufend = null; letzter = null; naht = null; nahtTuerFehlt = false; letzteStoerung = null; seitTuerFehlt = false; basis = null; geraetGefragt = null; }
export function _kopfStandNahtRpc(fn) { nahtRpc = typeof fn === "function" ? fn : null; }

// ============================================================
//  18.11.2026 · LENTEUR (M3.lent) — AU DÉMARRAGE À FROID, LA RÉPONSE ENTIÈRE GARDÉE SUR L'APPAREIL SERT SI LA LIGNE
//  N'A PAS BOUGÉ. Voir le pied de kopfBasisGeraet.js : la réponse est une fonction pure de la ligne (version, heure).
//  Une fois par compte et par chargement, quand aucune réponse ni base n'est en mémoire : la copie de l'appareil,
//  puis la TÊTE de la ligne (`sKopf`, sous la RLS de l'appelant). Version et heure identiques → la copie devient
//  `letzter`, la porte n'est pas appelée. Tête absente (droit retiré, ligne partie), version ou heure différentes,
//  compte changé pendant la question : `null`, le chemin d'avant, mot pour mot.
// ============================================================
let ganzGefragt = null;
export const GANZ_GERAET_SCHALTER = "perf:koepfe_ganz_geraet";
function ganzGeraetAn() { try { return !!perfSchalterAn(GANZ_GERAET_SCHALTER); } catch { return false; } }
async function ganzVomGeraet(konto) {
  if (!ganzGeraetAn()) return null;   // perf:koepfe_ganz_geraet, AUS par défaut (M3, 18.11 : sujet de droits → sous clé)
  if (konto == null || ganzGefragt === konto || letzter || (basis && basis.konto === konto)) return null;
  ganzGefragt = konto;
  try {
    const g = await kopfGanzLaden(konto);
    if (!g || letzter || kontoAktuell() !== konto) return null;
    const k = await sKopf(DOKUMENTE_KEY);
    if (letzter || kontoAktuell() !== konto || !k || !k.da || k.v == null || k.v !== g.version) return null;
    const am = g.data.am;
    if (!(am == null || k.am == null ? am == null && k.am == null : zeit(am) === zeit(k.am))) return null;
    letzter = { version: g.version, data: g.data, am: Date.now(), konto };
    return g.data;
  } catch { return null; }
}
/** Pour les bancs. */
export function _ganzGefragtVergessen() { ganzGefragt = null; }
