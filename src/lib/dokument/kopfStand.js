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
const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js (sans import : ablage → serverZaehler → ici)

let tuerFehlt = false;
let laufend = null;     // promesse en vol
let letzter = null;     // { version, data, am, konto }
let horcht = false;
let geflickt = null;   // K4-WELLE : le `letzter` recousu après NOTRE fiche — la notification d'écriture qui suit ne l'efface pas
let kopfRegel = null;  // `dokumentKopf` (koepfe.js, posée par lui : pas d'import, koepfe → ici)

const standardRpc = async (name) => (await import("../../supabase.js")).supabase.rpc(name);
const gueltig = (d) => !!d && typeof d === "object" && Object.prototype.hasOwnProperty.call(d, "liste")
  && Number.isInteger(d.n) && d.n >= 0;

function horchen() {
  if (horcht) return; horcht = true;
  try { aufSchreiben((key) => { if (key === DOKUMENTE_KEY) { const schonen = !!geflickt && letzter === geflickt; geflickt = null; laufend = null; if (!schonen) letzter = null; } }); } catch { /* hors navigateur */ }
  try { aufFicheGeschrieben(ficheEinnaehen); } catch { /* hors navigateur */ }
}

async function holen(rpc, konto) {
  try {
    const { data, error, status } = await rpc(KOPF_STAND_RPC);
    if (error) {
      if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) { tuerFehlt = true; return undefined; }
      return null;
    }
    if (!gueltig(data)) return null;
    letzter = { version: data.version, data, am: Date.now(), konto };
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
  if (alt.amOffen) { alt.amOffen = false; alt.data = { ...alt.data, am: k.am == null ? null : k.am }; return true; }   // K4-WELLE : recousu après notre fiche — l'heure de la ligne est apprise au premier regard, comparée aux suivants
  const am = alt.data && alt.data.am;
  return am == null || k.am == null ? am == null && k.am == null : zeit(am) === zeit(k.am);
}

// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Audit 33 H2) —
//  APRÈS NOTRE FICHE, LA TÊTE SE RECOUD ICI ; LE STAND NE REDESCEND PAS.
//
//  Staging : 3,88 Mo du stand ENTIER après chaque écriture de state:dokumente
//  (master, chefin, teamleiter, lnb, qm : les têtes du menu sont montées).
//  Quand l'écriture est la NÔTRE et passe par `dokument_setzen` (une fiche),
//  le client sait tout ce que trg_97 calcule : la fiche, la version d'avant,
//  celle d'après. Si la version d'après vaut exactement celle d'avant + 1
//  (personne entre deux) et que le stand gardé est celui de la version d'avant,
//  la tête de la fiche est remplacée (ou ajoutée) avec la MÊME règle
//  (`dokumentKopf`, `dokument_offene_pflicht` mot pour mot) ; le lecteur suivant
//  ne demande que la tête de la ligne (`sKopf`, quelques octets). Sinon (cas
//  « fiche », autre compte, id doublé, règle absente) : rien, et la lecture
//  entière comme avant. Aucune migration.
//  Bank : src/__tests__/k4-welle/k4-welle-koepfe-delta.test.js
// ============================================================
/** Posée par koepfe.js (la règle de tête de 20261030350100). */
export function kopfRegelSetzen(fn) { kopfRegel = typeof fn === "function" ? fn : null; }

// public.dokument_offene_pflicht (20261030240000), mot pour mot ; btrim n'ôte que les espaces
const sqlTrim = (s) => s.replace(/^ +| +$/g, "");
const sqlText = (v) => (v == null ? "" : typeof v === "string" ? v : JSON.stringify(v));
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function pflichtWahr(p) {
  if (typeof p === "boolean") return p;
  if (typeof p === "string") return p !== "";
  if (typeof p === "number") return p !== 0;
  return !!p && typeof p === "object";
}
export function kopfPflichtOffen(d) {
  if (!istObjekt(d) || !Array.isArray(d.zuErgaenzen)) return false;
  return d.zuErgaenzen.some((x) => istObjekt(x)
    && (sqlTrim(sqlText(x.feld)) !== "" || sqlTrim(sqlText(x.label)) !== "")
    && pflichtWahr(x.pflicht)
    && !(istObjekt(x.quittung) && sqlTrim(sqlText(x.quittung.motiv)) !== ""));
}

function ficheEinnaehen({ key, dok, vor, nach, konto } = {}) {
  if (key !== DOKUMENTE_KEY || !kopfRegel || !letzter || !istObjekt(dok) || typeof dok.id !== "string") return;
  if (letzter.konto !== konto || vor == null || letzter.version !== vor || nach !== vor + 1) return;
  const alt = letzter.data && letzter.data.liste;
  if (!Array.isArray(alt) || !Number.isInteger(letzter.data.n)) return;
  const treffer = [];
  alt.forEach((e, i) => { if (istObjekt(e) && e.id != null && String(e.id) === dok.id) treffer.push(i); });
  if (treffer.length > 1) return;   // id doublé : le serveur recalcule tout, nous aussi
  const kopf = kopfRegel(dok);
  const neuFlag = kopfPflichtOffen(dok);
  const liste = alt.slice();
  let n = letzter.data.n + (neuFlag ? 1 : 0);
  if (treffer.length) { if (kopfPflichtOffen(alt[treffer[0]])) n -= 1; liste[treffer[0]] = kopf; } else liste.push(kopf);
  letzter = { version: nach, data: { ...letzter.data, liste, n, version: nach, am: null }, am: Date.now(), konto, amOffen: true };
  geflickt = letzter;
}

/** Pour les bancs. */
export function _kopfStandVergessen() { tuerFehlt = false; laufend = null; letzter = null; geflickt = null; }
