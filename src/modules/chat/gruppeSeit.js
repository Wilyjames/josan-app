// ============================================================
//  10.11.2026 · SERVEUR RAPIDE — LE GROUPE DISPO NE SE RELIT PLUS EN ENTIER.
//  le propriétaire : « Rien dans le serveur ne doit provoquer la lenteur. »
//
//  MESURÉ (PGlite, 300 messages, 38 membres) : dispo_gruppe_lesen rend 1,5 Mo à chaque
//  lecture — tous les messages et un Vermerk par (message × membre) — et le groupe est relu
//  à chaque envoi, à chaque signal, à chaque retour sur l'onglet et toutes les 60 s.
//
//  ICI (lecteur TOLÉRANT, posé AVANT la migration 20261110110900) :
//   · la première lecture est complète (dispo_gruppe_seit_lesen(null)) et rend 'stand',
//     l'heure du SERVEUR ; les suivantes ne demandent que ce qui a changé depuis ce 'stand'
//     — messages créés, RETIRÉS, MODIFIÉS ou cochés, Vermerke posés ou lus — et le fusionnent
//     avec ce que l'onglet tient déjà (par id ; par (message, profil) pour un Vermerk) ;
//   · une lecture complète revient au moins toutes les dix minutes, à chaque changement de
//     compte et après toute erreur (filet : la fusion ne peut pas dériver longtemps) ;
//   · si le serveur ne connaît pas (encore) la fonction : dispoGruppeSchlank, EXACTEMENT
//     comme avant, et on ne réessaie que dix minutes plus tard ;
//   · ce que cette fonction rend a la forme d'AVANT (ni 'stand' ni 'teil', `gruppe.bild`
//     rempli) : aucun écran ne change, dans les deux états.
// ============================================================
import { funktionFehlt, bilderEinsetzen, dispoGruppeSchlank, SCHLANK_WIEDER_MS } from "./bilderSchlank.js";

export const VOLL_MS = 10 * 60_000;   // une lecture complète au moins à cet intervalle
const RPC = "dispo_gruppe_seit_lesen";

let lager = null;      // { wer, roh, stand, vollAm } — la dernière lecture complète (fusionnée) de CE compte
let fehltBis = 0;      // « la fonction manque » : pas de nouvel essai avant

const liste = (x) => (Array.isArray(x) ? x : []);
const hat = (o, k) => !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);
const nachTs = (a, b) => (String(a.ts) < String(b.ts) ? -1 : String(a.ts) > String(b.ts) ? 1 : 0);
const vKey = (v) => String(v.n) + "\u0000" + String(v.p);

/** La lecture complète d'avant + ce qui a changé depuis = la lecture complète de maintenant.
 *  Messages par id (le neuf remplace), dans l'ordre du serveur (ts) ; Vermerke par (message, profil) ;
 *  tout le reste (réactions, membres, groupe, stumm) vient entier dans chaque réponse. */
export function gruppeFusion(alt, teil) {
  const jeId = new Map();
  for (const n of liste(alt && alt.nachrichten)) if (n && n.id) jeId.set(n.id, n);
  for (const n of liste(teil && teil.nachrichten)) if (n && n.id) jeId.set(n.id, n);
  const jeV = new Map();
  for (const v of liste(alt && alt.vermerke)) if (v && v.n) jeV.set(vKey(v), v);
  for (const v of liste(teil && teil.vermerke)) if (v && v.n) jeV.set(vKey(v), v);
  return { ...alt, ...teil, nachrichten: [...jeId.values()].sort(nachTs), vermerke: [...jeV.values()] };
}

const ohne = (o, ...weg) => Object.fromEntries(Object.entries(o).filter(([k]) => !weg.includes(k)));
const ohneMarken = (r) => ohne(r, "stand", "teil");
async function mitFoto(roh) {
  if (!hat(roh.gruppe, "bild_v")) return roh;
  const fotos = await bilderEinsetzen([{ ort: "dispo", v: roh.gruppe.bild_v }]);
  return { ...roh, gruppe: { ...ohne(roh.gruppe, "bild_v"), bild: fotos.dispo || null } };
}

/** dispo_gruppe_lesen, dans sa forme d'avant — en ne demandant au serveur que ce qui a changé.
 *  `wer` : le compte de l'onglet (une autre valeur = une lecture complète). */
export async function dispoGruppeSeit(rpc, wer = "", jetzt = Date.now()) {
  if (fehltBis > jetzt) return dispoGruppeSchlank(rpc, jetzt);
  const kennt = lager && lager.wer === wer && jetzt >= lager.vollAm && jetzt - lager.vollAm < VOLL_MS ? lager : null;
  let r;
  try { r = await rpc(RPC, { p_seit: kennt ? kennt.stand : null }); }
  catch (e) {
    lager = null;                                   // après une erreur : la prochaine lecture est complète
    if (!funktionFehlt(e)) throw e;
    fehltBis = jetzt + SCHLANK_WIEDER_MS;
    return dispoGruppeSchlank(rpc, jetzt);
  }
  if (!r || typeof r !== "object") { lager = null; return r; }   // non-membre : null, comme avant
  if (r.teil === true && !kennt) { lager = null; return dispoGruppeSchlank(rpc, jetzt); }   // une part sans base : jamais fusionnée à vide
  const roh = ohneMarken(r.teil === true ? gruppeFusion(kennt.roh, r) : r);
  lager = typeof r.stand === "string" && r.stand
    ? { wer, roh, stand: r.stand, vollAm: r.teil === true ? kennt.vollAm : jetzt } : null;
  return mitFoto(roh);
}

/** L'onglet oublie le groupe (déconnexion, changement de compte). */
export function gruppeSeitVergessen() { lager = null; }
/** Pour les bancs : tout oublier, « manque » compris. */
export function _gruppeSeitZuruecksetzen() { lager = null; fehltBis = 0; }
