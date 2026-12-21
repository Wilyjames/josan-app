// ============================================================
//  11.11.2026 · M3.perf-team — LECTURE GROUPÉE DE L'OUVERTURE TEAM.
//
//  Mesure (boot-bank, prod 32j, CPU×4, RTT 250 ms, 6 connexions) : l'ouverture
//  de Team lance 18 lectures RPC dans la même dizaine de ms ; la file de 6
//  connexions les étale en 3 à 4 vagues de 250 ms. Aucune n'est en double.
//
//  LE REGROUPEUR : posé sur `supabase.rest.fetch` (la porte de toutes les RPC),
//  il retient FENSTER_MS les appels POST rest/v1/rpc/<porte> d'une liste
//  FERMÉE (PORTEN : nom → arguments admis), puis les envoie en UNE requête
//  `team_buendel_lesen` (migration de M3.perf-team, SECURITY INVOKER, un bloc par
//  appel). Chaque appelant reçoit une Response faite de SA part : le même corps
//  que la porte seule, ou son erreur (code, message) avec le statut PostgREST.
//
//  · Interrupteur read_from["lesen:team_buendel"] = "an" (AUS par défaut). Éteint :
//    la requête part telle quelle, rien n'est retenu — le chemin d'avant.
//  · Un seul appel dans la fenêtre : il part tel quel (pas de détour).
//  · La requête groupée échoue (RPC absente, 401, 500, réseau, réponse illisible) :
//    chaque appel repart SEUL, tel qu'il était — l'écran voit ce qu'il voyait.
//    RPC absente (404 / PGRST202 / 42883) : plus de regroupement dans cette page.
//  · Hors liste, arguments inconnus, en-têtes Prefer/Accept particuliers,
//    signal d'abandon, corps non textuel : la requête part telle quelle.
//  · Écritures : jamais retenues (aucune porte d'écriture dans la liste).
// ============================================================

export const BUENDEL_SCHALTER = "lesen:team_buendel";
export const BUENDEL_RPC = "team_buendel_lesen";
export const FENSTER_MS = 30;
export const MAX_AUFRUFE = 40;

/** Les portes admises et leurs arguments (pflicht = requis par la fonction, frei = défaut côté serveur).
 *  Miroir EXACT de la liste de la migration team_buendel_lesen (le banc les confronte). */
export const PORTEN = Object.freeze({
  alle_kanal_profil_lesen_schlank: { pflicht: [], frei: [] },
  alle_kanal_profil_lesen: { pflicht: [], frei: [] },
  team_anforderungen_lesen: { pflicht: [], frei: ["p_mit_zurueckgezogenen"] },
  team_eingaenge_lesen: { pflicht: [], frei: ["p_seit"] },
  dispo_team_konten: { pflicht: [], frei: [] },
  team_namen_lesen: { pflicht: ["p_quelle"], frei: ["p_gruppe"] },
  dispo_gruppe_seit_lesen: { pflicht: [], frei: ["p_seit"] },
  dispo_chat_angeheftet_lesen: { pflicht: [], frei: [] },
  dispo_chat_termine_lesen: { pflicht: ["p_faden"], frei: [] },
  team_alle_zitate: { pflicht: [], frei: ["p_seit"] },
  team_alle_geburtstage_heute: { pflicht: [], frei: [] },
  team_reaktionen_lesen: { pflicht: ["p_schluessel"], frei: [] },
  team_chat_merker_lesen: { pflicht: [], frei: [] },
  team_chat_archiv_lesen: { pflicht: [], frei: [] },
  dispo_dm_stumm_lesen: { pflicht: [], frei: [] },
  dispo_chat_umfragen_lesen: { pflicht: ["p_faden"], frei: [] },
  team_bearbeitet_lesen: { pflicht: ["p_quelle"], frei: ["p_gruppe"] },
  team_gruppen_meine_schlank: { pflicht: [], frei: [] },
  team_gruppen_meine: { pflicht: [], frei: [] },
  team_alle_lesen: { pflicht: [], frei: ["p_seit"] },
});

const RPC_URL = /^(.*\/rest\/v1\/rpc\/)([A-Za-z0-9_]+)$/;

function kopf(headers, name) {
  try {
    if (!headers) return "";
    if (typeof headers.get === "function") return headers.get(name) || "";
    const k = Object.keys(headers).find((x) => x.toLowerCase() === name);
    return k ? String(headers[k]) : "";
  } catch { return ""; }
}

/** L'appel est-il regroupable ? → { basis, name, args } ou null. */
export function buendelbar(u, o) {
  if (typeof u !== "string" || !o || String(o.method || "").toUpperCase() !== "POST" || o.signal) return null;
  const m = RPC_URL.exec(u);
  if (!m || !Object.prototype.hasOwnProperty.call(PORTEN, m[2])) return null;
  const prefer = kopf(o.headers, "prefer"), accept = kopf(o.headers, "accept");
  if (prefer && prefer !== "return=representation" && prefer !== "return=minimal") return null;
  if (accept && !/^application\/json\b/i.test(accept) && accept !== "*/*") return null;
  let args = {};
  if (o.body != null && o.body !== "") {
    if (typeof o.body !== "string") return null;
    try { args = JSON.parse(o.body); } catch { return null; }
    if (args === null) args = {};
    if (typeof args !== "object" || Array.isArray(args)) return null;
  }
  const p = PORTEN[m[2]];
  const keys = Object.keys(args);
  if (!p.pflicht.every((k) => keys.includes(k))) return null;
  if (!keys.every((k) => p.pflicht.includes(k) || p.frei.includes(k))) return null;
  return { basis: m[1], name: m[2], args };
}

// PostgREST : statut HTTP d'une erreur SQL (le client ne lit que `error`, on garde le même).
export function statusFuer(code) {
  const c = String(code || "");
  if (c === "42501") return 403;
  if (c === "42883" || c === "42P01") return 404;
  if (c === "P0002") return 404;
  if (c.startsWith("23")) return 409;
  if (c === "57014") return 500;
  return 400;
}

const JSON_KOPF = { "content-type": "application/json; charset=utf-8" };

/** La part d'un appel dans la réponse groupée → une Response comme celle de la porte seule. */
export function antwortFuer(teil) {
  if (teil && teil.ok === true) return new Response(JSON.stringify(teil.d === undefined ? null : teil.d), { status: 200, headers: JSON_KOPF });
  const t = teil || {};
  return new Response(JSON.stringify({ code: t.code || "", message: t.message || "", details: t.details ?? null, hint: t.hint ?? null }),
    { status: statusFuer(t.code), headers: JSON_KOPF });
}

const istFehlend = (status, text) => status === 404 || /PGRST202|42883|Could not find the function/.test(String(text || ""));

/** Enveloppe `f` (supabase.rest.fetch). `an()` lit l'interrupteur ; `fenster` en ms. */
export function teamBuendelFetch(f, { an = () => false, fenster = FENSTER_MS, uhr = (fn, ms) => setTimeout(fn, ms) } = {}) {
  let warte = [];
  let fehlt = false;
  const einzeln = (z) => { Promise.resolve().then(() => f(z.u, z.o)).then(z.ok, z.nein); };
  const los = async () => {
    const zug = warte; warte = [];
    if (zug.length === 1 || fehlt) { zug.forEach(einzeln); return; }
    const erst = zug[0];
    const body = JSON.stringify({ p_aufrufe: zug.map((z) => ({ f: z.b.name, a: z.b.args })) });
    let teile = null;
    try {
      const res = await f(erst.b.basis + BUENDEL_RPC, { ...erst.o, body });
      const text = await res.text();
      if (!res.ok) { if (istFehlend(res.status, text)) fehlt = true; }
      else { const j = JSON.parse(text); if (Array.isArray(j) && j.length === zug.length) teile = j; }
    } catch { teile = null; }
    if (!teile) { zug.forEach(einzeln); return; }
    zug.forEach((z, i) => z.ok(antwortFuer(teile[i])));
  };
  return (u, o) => {
    let b = null;
    try { b = !fehlt && an() ? buendelbar(u, o) : null; } catch { b = null; }
    if (!b) return f(u, o);
    return new Promise((ok, nein) => {
      warte.push({ u, o, b, ok, nein });
      if (warte.length >= MAX_AUFRUFE) { los(); return; }
      if (warte.length === 1) uhr(los, fenster);
    });
  };
}

let eingebaut = null;
/** Pose le regroupeur sur le client Supabase de l'app (une fois). L'interrupteur se lit à chaque appel. */
export function teamBuendelEinbauen() {
  if (eingebaut) return eingebaut;
  eingebaut = Promise.all([import("../../supabase.js"), import("../../data/backendFlag.js")]).then(([{ supabase }, { schalterAn }]) => {
    const rest = supabase && supabase.rest;
    if (!rest || typeof rest.fetch !== "function" || rest.fetch.__teamBuendel) return false;
    const neu = teamBuendelFetch(rest.fetch, { an: () => schalterAn(BUENDEL_SCHALTER) });
    neu.__teamBuendel = true;
    rest.fetch = neu;
    return true;
  }).catch(() => false);
  return eingebaut;
}
