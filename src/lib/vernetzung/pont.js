// ============================================================
//  LOT 56 (18.12.2026, B) — LE PONT : un Ablauf fini À LA MAIN lance ses suites (V7), au niveau réglé, comme un Ablauf fini
//  par le Zwilling. Chargé seulement clé vernetzung:pont_1218 AN (pontHoerer.js · pontKarteGekommen), jamais avant.
//  Deux sources :
//    · le registre GÉNÉRÉ pont.gen.js (LOT 56) : pour 67 Abläufe, l'écrivain exclusif de leur dernier pas (Verlauf, RPC, dépôt) ;
//    · les tables PAR DOMAINE pontDomaenen/*.js (LOT 57 et suivants) : relues à la main, une ligne par Ablauf, avec la méthode
//      de dépôt (et sa condition quand la méthode sert plusieurs pas) ou le RPC ; et, quand la fin est une fonction exportée
//      (qu'on ne peut pas envelopper du dehors), un appel explicite pontEnde(ablauf, ref, objekt) dans le module.
//  Points de passage, chacun posé une fois :
//    · Verlauf : lib/verlauf.js · logEreignis appelle pontGemeldet("verlauf", aktion, entrée) ;
//    · RPC     : supabase.rpc enveloppé — la réponse sans erreur est signalée (la requête part UNE fois, rien d'autre change) ;
//    · commandes (LOT 58) : lib/befehle.js signale chaque commande écrite (pontGemeldet("befehl", nom, ctx, résultat)) ;
//    · dépôts  : les méthodes enveloppées sur l'objet exporté (le module chargé par l'app est le même) — une seule enveloppe
//      par méthode, plusieurs oreilles possibles.
//  Quand un écrivain réussit hors Zwilling : ereignisMelden({ art: "ablauf_ende", ref, ablauf, objekt }) pour chaque Ablauf
//  qu'il finit. Le reste est le chemin de V7 : niveau réglé (pupitre), plafond du geste, « kreis » ≤ 3, paie ≤ 3 avec Ja
//  (clé lohn AUS : rien), clé du domaine AUS : rien. Un échec, un refus, une exception : rien. Une fin de RETOUR
//  (PONT_RETOUR, LOT 57) : rien.
// ============================================================
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_LADER, PONT_RETOUR } from "./pont.gen.js";
import { ENDE } from "./ereignisse.gen.js";
import { PONT_DOMAENEN } from "./pontDomaenen/index.js";
import { ereignisMelden } from "./ereignis.js";
import { pontHoererSetzen, pontGemeldet, pontNehmen, pontUebernommen, zwillingAm } from "./pontHoerer.js"; import { wirkungLaden } from "./lauf.js"; import { DEPOT_ECHT } from "../depotTuer1225.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const einfach = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ["number", "string", "boolean"].includes(typeof v))) : {});
const TABELLE = Object.freeze({ verlauf: PONT_VERLAUF, rpc: PONT_RPC, repo: PONT_REPO });
const RETOUR = new Set(PONT_RETOUR);
/** Les Abläufe que cet écrivain finit (registre) ; « ende » : l'Ablauf nommé, s'il a une suite et que sa fin n'est pas un retour. */
export const pontZiele = (art, name) => (art === "ende"
  ? (Object.prototype.hasOwnProperty.call(ENDE, txt(name)) && !RETOUR.has(txt(name)) ? [txt(name)] : [])
  : [...((TABELLE[art] || {})[txt(name)] || [])].filter((a) => !RETOUR.has(a)));
/** Un résultat qui dit l'échec (formes des portes de l'app, dont la garde de seriellesRepository). */
export const gescheitert = (v) => !!v && typeof v === "object" && !Array.isArray(v)
  && (!!v.error || v.fehler === true || v.ok === false || v.lief === false || v.gesetzt === false || v.verweigert === true || v.still === true || (!!v.refus && typeof v.refus === "object"));   // LOT 59 : le refus des Ketten (kRefus)

/** La référence et l'objet de l'événement, selon le point de passage. */
export function pontObjekt(art, args, ergebnis) {
  let ref = ""; let objekt = {};
  if (art === "ende") {
    const a = args || {};
    objekt = einfach(a.objekt); ref = txt(a.ref);
  } else if (art === "verlauf") {
    const e = args || {};
    objekt = { ...einfach(e.details), ...(e.ref != null && typeof e.ref !== "object" ? { ref: e.ref } : {}) };
    ref = txt(typeof e.ref === "object" ? "" : e.ref) || txt(e.details && e.details.id) || txt(e.id);
  } else if (art === "rpc") {
    const a = args && typeof args === "object" ? args : {};
    objekt = { ...Object.fromEntries(Object.entries(einfach(a)).map(([k, v]) => [k.replace(/^p_/, ""), v])), ...einfach(ergebnis) };
    ref = txt(a.p_id) || txt(a.id) || txt(Object.values(einfach(a)).find((v) => typeof v === "string" && v)) || txt(ergebnis && ergebnis.id);
  } else {
    const erstes = Array.isArray(args) ? args[0] : undefined;
    const o = erstes && typeof erstes === "object" ? erstes : (erstes != null ? { id: erstes } : {});
    objekt = { ...einfach(o), ...einfach(ergebnis) };
    ref = txt(o.id) || txt(o.ref) || txt(o.schluessel) || txt(ergebnis && ergebnis.id);
  }
  return { ref, objekt };
}

let folge = 0;
/** Le pont entend un écrivain réussi : signal de fin de chaque Ablauf qu'il finit. */
export async function pontMelden(art, name, args, ergebnis, melden = ereignisMelden) {
  const ziele = pontZiele(art, name);
  if (!ziele.length || gescheitert(ergebnis)) return [];
  const { ref, objekt } = pontObjekt(art, args, ergebnis);
  folge += 1;
  const r = `hand:${ref || `${art}:${name}:${Date.now()}:${folge}`}`.slice(0, 200);
  const aus = [];
  for (const ablauf of ziele) aus.push({ ablauf, ergebnis: await melden({ art: "ablauf_ende", ref: r, ablauf, objekt }) });
  return aus;
}

/** Une enveloppe par fonction, plusieurs oreilles : l'appel part tel quel, la valeur revient telle quelle ; à la réussite,
 *  chaque oreille reçoit (args, valeur, vonZwilling) — le Zwilling lu AU MOMENT DE L'APPEL. */
function umhuellen(f, ohr) {
  if (typeof f !== "function") return f;
  if (f.__pont) { f.__pont.push(ohr); return f; }
  const ohren = [ohr];
  const h = function pontHuelle(...args) {
    const z = zwillingAm();
    const wert = f.apply(this, args);
    const fertig = (v) => { if (gescheitert(v)) return; for (const o of ohren) { try { o(args, v, z); } catch { /* jamais vers le geste */ } } };
    if (wert && typeof wert.then === "function") wert.then(fertig, () => {}); else fertig(wert);
    return wert;
  };
  h.__pont = ohren;
  return h;
}

/** L'oreille d'une ligne de table de domaine : sa condition, sa référence, son objet (rien si `geheim`). */
const domaenenOhr = (e) => (args, wert, z) => {
  if (e.wenn && !e.wenn(args, wert)) return;
  let ref = ""; try { ref = txt(e.ref ? e.ref(args, wert) : ""); } catch { ref = ""; }
  const { objekt } = e.geheim ? { objekt: {} } : pontObjekt("repo", args, wert);
  pontGemeldet("ende", e.ablauf, { ref: ref || (e.geheim ? e.ablauf : ""), objekt }, undefined, z);
};

/** LOT 58 : les commandes (lib/befehle.js · ausfuehren, après l'écriture réussie) → les lignes `befehl` des tables de domaine.
 *  Une ligne : { ablauf, befehl, wenn?(ctx, ergebnis), ref?(ctx, ergebnis), geheim? }. → les signaux partis */
export async function befehlMelden(name, ctx, ergebnis, domaenen = PONT_DOMAENEN, melden = ereignisMelden) {
  if (gescheitert(ergebnis)) return [];
  const aus = [];
  for (const zeilen of Object.values(domaenen)) for (const e of zeilen) {
    if (e.befehl !== name) continue;
    try { if (e.wenn && !e.wenn(ctx || {}, ergebnis)) continue; } catch { continue; }
    let ref = ""; try { ref = txt(e.ref ? e.ref(ctx || {}, ergebnis) : ""); } catch { ref = ""; }
    const objekt = e.geheim ? {} : { ...einfach(ctx), ...einfach(ergebnis) };
    delete objekt.befehl; delete objekt.bereich;
    aus.push(...(await pontMelden("ende", e.ablauf, { ref, objekt }, undefined, melden)));
  }
  return aus;
}

/** Les RPC suivis : ceux du registre et ceux des tables de domaine. */
function rpcOhren(domaenen) {
  const m = new Map();
  for (const name of Object.keys(PONT_RPC)) m.set(name, [(args, data, z) => pontGemeldet("rpc", name, args, data, z)]);
  for (const zeilen of Object.values(domaenen)) for (const e of zeilen) if (e.rpc) { if (!m.has(e.rpc)) m.set(e.rpc, []); m.get(e.rpc).push(domaenenOhr(e)); }
  return m;
}

/** supabase.rpc : la réponse passe par `then` de la requête — on observe ce `then` sans relancer la requête. */
export function rpcUmhuellen(client, domaenen = PONT_DOMAENEN) {
  if (!client || typeof client.rpc !== "function" || client.rpc.__pont) return false;
  const ohren = rpcOhren(domaenen);
  const orig = client.rpc;
  const h = function pontRpc(name, args, ...rest) {
    const z = zwillingAm();
    const q = orig.call(this, name, args, ...rest);
    if (!ohren.has(name) || !q || typeof q.then !== "function") return q;
    const then = q.then.bind(q);
    q.then = (ok, nein) => then((r) => { if (r && !r.error) for (const o of ohren.get(name)) { try { o(args, r.data, z); } catch { /* rien */ } } return ok ? ok(r) : r; }, nein);
    return q;
  };
  h.__pont = true;
  client.rpc = h; pontUebernommen(client, "rpc");
  return true;
}

/** Les dépôts : le registre (PONT_REPO) et les tables de domaine. → { gesetzt, fehlt } */
export async function repoUmhuellen(lader = PONT_LADER, domaenen = PONT_DOMAENEN) {
  let gesetzt = 0; const fehlt = [], ohren = new Map();   // ohren : dépôt → méthode → oreilles, pour ce qui attendait dans la file (pontHoerer.js)
  const setzen = async (laden, objName, methode, ohr, name) => {
    try {
      const mod = laden ? await laden() : null;
      let obj = mod && mod[objName]; const echt = obj && obj[DEPOT_ECHT]; if (echt) obj = await echt();   // K7 25.12 : une porte (depotTuer1225.js) : attendre le vrai dépôt, sinon ses gestes restaient muets toute la session
      if (!obj || typeof obj[methode] !== "function" || Object.isFrozen(obj)) { fehlt.push(name); return; }
      if (!ohren.has(obj)) ohren.set(obj, new Map()); const m = ohren.get(obj); m.set(methode, [...(m.get(methode) || []), ohr]);
      gesetzt += 1;
    } catch { fehlt.push(name); }
  };
  for (const schluessel of Object.keys(PONT_REPO)) {
    const [objName, methode] = schluessel.split(".");
    await setzen(lader[objName], objName, methode, (args, wert, z) => pontGemeldet("repo", schluessel, args, wert, z), schluessel);
  }
  for (const zeilen of Object.values(domaenen)) for (const e of zeilen) {
    if (!e.objekt) continue;
    await setzen(e.lader, e.objekt, e.methode, domaenenOhr(e), `${e.ablauf} (${e.objekt}.${e.methode})`);
  }
  // D'un seul trait, quand tout est connu : jusque-là l'enveloppe du début entend, à partir d'ici celle du pont ; aucun appel entre les deux.
  for (const [obj, m] of ohren) for (const [methode, liste] of m) { for (const ohr of liste) obj[methode] = umhuellen(obj[methode], ohr); pontUebernommen(obj, methode); }
  pontNehmen("depot", ({ objekt, methode, args, wert }) => { if (gescheitert(wert)) return; const m = ohren.get(objekt); for (const o of (m && m.get(methode)) || []) { try { o(args, wert, false); } catch { /* rien */ } } });
  return { gesetzt, fehlt };
}

/** K7 25.12 : les gestes des suites (wirkung/) ne descendent qu'avec le premier passage du lanceur, une vingtaine de secondes après l'ouverture ; avant, un signal finissait en « ohne_geste ».
 *  Ils viennent donc d'abord, une fois ; une clé allumée entre-temps est prise au signal suivant (wirkungLaden ne reprend pas ce qu'il a). */
let laedt = Promise.resolve();
export const meldenMitGesten = (e, porten) => { laedt = laedt.then(() => (porten ? porten.laden : wirkungLaden)()).catch(() => {}); return laedt.then(() => (porten ? porten.melden : ereignisMelden)(e)); };

/** Installation (une fois, clé AN) : l'oreille, puis RPC et dépôts ; chacun prend d'abord ce qui l'attendait. */
export async function pontInstallieren({ lader = PONT_LADER, client = null, melden = (e) => meldenMitGesten(e), domaenen = PONT_DOMAENEN } = {}) {
  pontHoererSetzen((art, name, args, ergebnis) => (art === "befehl" ? befehlMelden(name, args, ergebnis, domaenen, melden) : pontMelden(art, name, args, ergebnis, melden)));
  let rpc = false;
  try { const c = client || (await import("../../supabase.js")).supabase; rpc = rpcUmhuellen(c, domaenen); const O = rpcOhren(domaenen); pontNehmen("rpc", ({ name, args, wert }) => { for (const o of O.get(name) || []) { try { o(args, wert, false); } catch { /* rien */ } } }); } catch { rpc = false; }
  const repo = await repoUmhuellen(lader, domaenen);
  return { rpc, ...repo };
}
