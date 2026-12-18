// ============================================================
//  LOT 56 (18.12.2026, B) — LE PONT : un Ablauf fini À LA MAIN lance ses suites (V7), au niveau réglé, comme un Ablauf fini
//  par le Zwilling. Chargé seulement clé vernetzung:pont_1218 AN (pontHoerer.js · pontKarteGekommen), jamais avant.
//  Le registre pont.gen.js (généré de la dissection) dit, pour 92 Abläufe, quel écrivain fait leur dernier pas — exclusif,
//  un seul par Ablauf, jamais la paie. Trois points de passage, chacun posé une fois :
//    · Verlauf : lib/verlauf.js · logEreignis appelle pontGemeldet("verlauf", aktion, entrée) ;
//    · RPC     : supabase.rpc enveloppé — la réponse sans erreur est signalée (la requête part UNE fois, rien d'autre change) ;
//    · dépôts  : les méthodes du registre enveloppées sur l'objet exporté (le module chargé par l'app est le même).
//  Quand un écrivain réussit hors Zwilling : ereignisMelden({ art: "ablauf_ende", ref, ablauf, objekt }) pour chaque Ablauf
//  qu'il finit. Le reste est le chemin de V7 : niveau réglé (pupitre), plafond du geste, « kreis » ≤ 3, paie ≤ 3 avec Ja
//  (clé lohn AUS : rien), clé du domaine AUS : rien. Un échec, un refus, une exception : rien n'est signalé.
// ============================================================
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_LADER } from "./pont.gen.js";
import { ereignisMelden } from "./ereignis.js";
import { pontHoererSetzen, pontGemeldet, zwillingAm } from "./pontHoerer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const einfach = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ["number", "string", "boolean"].includes(typeof v))) : {});
const TABELLE = Object.freeze({ verlauf: PONT_VERLAUF, rpc: PONT_RPC, repo: PONT_REPO });
/** Les Abläufe que cet écrivain finit (registre). */
export const pontZiele = (art, name) => [...((TABELLE[art] || {})[txt(name)] || [])];
/** Un résultat qui dit l'échec (forme des portes de l'app). */
const gescheitert = (v) => !!v && typeof v === "object" && (v.error || v.fehler === true || v.ok === false || v.lief === false);

/** La référence et l'objet de l'événement, selon le point de passage. */
export function pontObjekt(art, args, ergebnis) {
  let ref = ""; let objekt = {};
  if (art === "verlauf") {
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

/** Enveloppe une fonction : l'appel part tel quel ; sa réussite est signalée (Zwilling lu AU MOMENT DE L'APPEL). */
function umhuellen(f, art, name, nachricht = (args, wert) => [args, wert]) {
  if (typeof f !== "function" || f.__pont) return f;
  const h = function pontHuelle(...args) {
    const z = zwillingAm();
    const wert = f.apply(this, args);
    if (wert && typeof wert.then === "function") wert.then((v) => { if (!gescheitert(v)) pontGemeldet(art, name, ...nachricht(args, v), z); }, () => {});
    else if (!gescheitert(wert)) pontGemeldet(art, name, ...nachricht(args, wert), z);
    return wert;
  };
  h.__pont = true;
  return h;
}

/** supabase.rpc : la réponse passe par `then` de la requête — on observe ce `then` sans relancer la requête. */
export function rpcUmhuellen(client) {
  if (!client || typeof client.rpc !== "function" || client.rpc.__pont) return false;
  const orig = client.rpc;
  const h = function pontRpc(name, args, ...rest) {
    const z = zwillingAm();
    const q = orig.call(this, name, args, ...rest);
    if (!Object.prototype.hasOwnProperty.call(PONT_RPC, name) || !q || typeof q.then !== "function") return q;
    const then = q.then.bind(q);
    q.then = (ok, nein) => then((r) => { if (r && !r.error) pontGemeldet("rpc", name, args, r.data, z); return ok ? ok(r) : r; }, nein);
    return q;
  };
  h.__pont = true;
  client.rpc = h;
  return true;
}

/** Les dépôts du registre : chaque méthode retenue, enveloppée sur l'objet exporté. → { gesetzt, fehlt } */
export async function repoUmhuellen(lader = PONT_LADER) {
  let gesetzt = 0; const fehlt = [];
  for (const schluessel of Object.keys(PONT_REPO)) {
    const [objName, methode] = schluessel.split(".");
    try {
      const mod = lader[objName] ? await lader[objName]() : null;
      const obj = mod && mod[objName];
      if (!obj || typeof obj[methode] !== "function" || Object.isFrozen(obj)) { fehlt.push(schluessel); continue; }
      obj[methode] = umhuellen(obj[methode], "repo", schluessel, (args, wert) => [args, wert]);
      gesetzt += 1;
    } catch { fehlt.push(schluessel); }
  }
  return { gesetzt, fehlt };
}

/** Installation (une fois, clé AN) : l'oreille, puis RPC et dépôts. */
export async function pontInstallieren({ lader = PONT_LADER, client = null, melden = ereignisMelden } = {}) {
  pontHoererSetzen((art, name, args, ergebnis) => pontMelden(art, name, args, ergebnis, melden));
  let rpc = false;
  try { const c = client || (await import("../../supabase.js")).supabase; rpc = rpcUmhuellen(c); } catch { rpc = false; }
  const repo = await repoUmhuellen(lader);
  return { rpc, ...repo };
}
