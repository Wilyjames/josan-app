// ============================================================
//  Repository Bestätigung — point de passage unique des réponses
//  du Mitarbeiter (PLAN-V2 §2.2 / §7 P2, cahier §3).
//
//  Interface : list(tag) / antwort({...}) / wocheBestaetigen({...})
//
//  Backends :
//    'kv'     → extension RÉTROCOMPATIBLE de state:conf :
//               · state:conf (v1) n'est JAMAIS écrit ici — la projection
//                 semaine (entrée = « Woche bestätigt ») reste écrite par le
//                 setConf legacy, seul écrivain historique de cette clé ;
//               · le tri-état par Schicht (+ version + horodatage) vit dans
//                 la clé À PART state:conf2 — l'ancien format reste lisible
//                 (une entrée v1 vaut « tout bestätigt », sans version).
//    'tables' → RPCs P2 (schicht_bestaetigen/_ablehnen/_pendeln,
//               woche_bestaetigen) appelées en plus du sidecar KV : le KV
//               reste le modèle de lecture tant que le mapping des ids
//               (zuweisung_id ↔ Einsatz) n'est pas câblé (P3).
//  Mode DÉMO : backend 'kv' sur la mémoire (sGet/sSet gèrent MEM) — le banc
//  de recette exerce EXACTEMENT le code de prod, seedé par
//  seedeDemoBestaetigung() avec les 4 états visibles.
// ============================================================
import { sGet, sSet, DEMO } from "../../lib/storage.js";
import { isoWeek } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { queryClient } from "../../data/queryClient.js";
import { fingerprint, schnappschuss, sKey, wKey, leseLegacyConf } from "./logic.js";

export const CONF_KEY = "state:conf";   // v1 — lecture seule ici
export const CONF2_KEY = "state:conf2"; // extension tri-état (sidecar)

export function bestaetigungBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("v2:read_from") === "tables")
      return "tables";
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// ============================================================
//  Backend KV
// ============================================================
const nurWoche = (o, tag) => {
  const out = {};
  for (const k in o || {}) if (k.startsWith(tag + "_")) out[k] = o[k];
  return out;
};

/** Matérialisation à la PREMIÈRE écriture : une confirmation v1 couvrait
 *  toute la semaine — on la déplie par Schicht pour qu'une réponse unitaire
 *  (p. ex. un refus) ne fasse pas retomber les AUTRES Schichten à « offen ». */
function materialisiereLegacy(schichten, legacyVal, alleSchichten) {
  const legacy = leseLegacyConf(legacyVal);
  if (!legacy || !alleSchichten) return schichten;
  const neu = { ...schichten };
  for (const s of alleSchichten) {
    if (!neu[s.schichtKey])
      neu[s.schichtKey] = { st: "bestaetigt", ts: legacy.ts, quelle: legacy.quelle,
        v: fingerprint(s.snap), snap: s.snap };
  }
  return neu;
}

const kv = {
  async list(tag) {
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    return { conf: nurWoche(conf, tag), conf2: nurWoche(conf2, tag) };
  },

  async antwort({ tag, name, schichtKey, status, grund, snap, quelle, alleSchichten }) {
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    const k = wKey(tag, name);
    const alt = conf2[k] || { schichten: {} };
    const schichten = materialisiereLegacy({ ...alt.schichten }, conf[k], alleSchichten);
    const ts = new Date().toISOString();
    const eintrag = { st: status, ts, quelle: quelle || "app" };
    if (status === "bestaetigt") { eintrag.v = fingerprint(snap); eintrag.snap = snap; }
    if (status === "abgelehnt" && grund) eintrag.grund = grund;
    schichten[schichtKey] = eintrag;
    await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ts, schichten } });
    return eintrag;
  },

  async wocheBestaetigen({ tag, name, faellige, alleSchichten }) {
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    const k = wKey(tag, name);
    const alt = conf2[k] || { schichten: {} };
    const schichten = materialisiereLegacy({ ...alt.schichten }, conf[k], alleSchichten);
    const ts = new Date().toISOString();
    for (const f of faellige || [])
      schichten[f.schichtKey] = { st: "bestaetigt", ts, quelle: "app",
        v: fingerprint(f.snap), snap: f.snap };
    await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ts, schichten } });
    return (faellige || []).length;
  },
};

// ============================================================
//  Backend TABLES — RPCs P2 (best-effort tant que les ids arrivent en P3)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

function isoJahrKw(mondayIso) {
  const m = new Date(mondayIso);
  if (isNaN(m)) return null;
  const donnerstag = new Date(m); donnerstag.setDate(m.getDate() + 3);
  return { jahr: donnerstag.getFullYear(), kw: isoWeek(m) };
}

async function rpcAntwort({ zuweisungId, status, grund }) {
  if (!zuweisungId) {
    console.warn("[bestaetigung] RPC übersprungen — zuweisung_id fehlt (Mapping kommt mit P3)");
    return null;
  }
  const supabase = await sb();
  const fn = status === "bestaetigt" ? "schicht_bestaetigen"
    : status === "abgelehnt" ? "schicht_ablehnen" : "schicht_pendeln";
  const args = { p_zuweisung_id: zuweisungId, p_request_id: uid() };
  if (fn === "schicht_ablehnen") args.p_grund = grund || null;
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(fn + ": " + error.message);
  return data;
}

async function rpcWoche({ monday }) {
  const jk = isoJahrKw(monday);
  if (!jk) return null;
  const supabase = await sb();
  const { data, error } = await supabase.rpc("woche_bestaetigen",
    { p_jahr: jk.jahr, p_kw: jk.kw, p_request_id: uid() });
  if (error) throw new Error("woche_bestaetigen: " + error.message);
  return data;
}

// ============================================================
//  Façade
// ============================================================
export const bestaetigungRepository = {
  /** { conf, conf2 } de la semaine `tag` (formes v1 + extension). */
  async list(tag) { return kv.list(tag); },

  /** Réponse unitaire du MA. 'tables' : RPC en plus (best-effort), le
   *  sidecar KV reste le modèle de lecture jusqu'au câblage P3. */
  async antwort(args) {
    if (bestaetigungBackend() === "tables")
      await rpcAntwort(args).catch((e) => console.error("[bestaetigung] RPC", e));
    return kv.antwort(args);
  },

  /** « Ganze Woche bestätigen » — uniquement offen/pendeln (comme la RPC). */
  async wocheBestaetigen(args) {
    if (bestaetigungBackend() === "tables")
      await rpcWoche(args).catch((e) => console.error("[bestaetigung] RPC", e));
    return kv.wocheBestaetigen(args);
  },

  /** « Bestätigung zurücknehmen » (Dispo, vue WhatsApp) : efface AUSSI le
   *  tri-état du MA pour la semaine — sinon une réponse matérialisée
   *  garderait la semaine verte alors que l'entrée v1 vient d'être retirée. */
  async zuruecknehmen(tag, name) {
    const conf2 = await sGet(CONF2_KEY, {});
    const k = wKey(tag, name);
    if (!(k in conf2)) return;
    const neu = { ...conf2 };
    delete neu[k];
    await sSet(CONF2_KEY, neu);
  },
};

// ============================================================
//  Seed DÉMO — la semaine courante montre les 4 états (recette) :
//    Daniel Hebinger  → bestätigt (vert, cohérent avec state:conf seedé)
//    Teddy Noumsi     → pendeln (orange)
//    Mesut Akbas      → abgelehnt + motif (rouge — colle à sa Krankmeldung)
//    Franck Nami      → bestätigt sur une ANCIENNE version → geändert (orange,
//                       bandeau « Geändert » : Uhrzeit puis Ort modifiés)
//    Bertan Bogazkaya → aucune réponse → offen (rouge « non répondu »)
// ============================================================
export function seedeDemoBestaetigung(week, jetzt = new Date()) {
  if (!week || !week.tag) return;
  const vor = (h) => new Date(jetzt.getTime() - h * 3600000).toISOString();
  const E = weekEinsaetze(week).filter((e) => e.wirk.zaehlt);
  const conf2 = {};
  const setz = (name, st, extra = {}, ts = vor(5)) => {
    const eigene = E.filter((e) => e.name === name);
    if (!eigene.length) return;
    const schichten = {};
    for (const e of eigene) {
      const snap = schnappschuss(e, week.monday);
      const eintrag = { st, ts, quelle: "app", ...extra };
      if (st === "bestaetigt") { eintrag.v = fingerprint(snap); eintrag.snap = snap; }
      schichten[sKey(e)] = eintrag;
    }
    conf2[wKey(week.tag, name)] = { ts, schichten };
  };
  setz("Daniel Hebinger", "bestaetigt", {}, vor(26));
  setz("Teddy Noumsi", "pendeln", {}, vor(3));
  setz("Mesut Akbas", "abgelehnt", { grund: "Bin krank — AU kommt" }, vor(2));
  // Franck Nami : confirmé AVANT la modification du plan → geändert.
  const fn = E.filter((e) => e.name === "Franck Nami");
  if (fn.length) {
    const schichten = {};
    fn.forEach((e, i) => {
      const alt = schnappschuss(e, week.monday);
      if (i === 0) alt.u = "06:00-14:00";              // Uhrzeit geändert
      else if (i === 1) alt.b = alt.b + " (Süd)";      // Ort geändert
      schichten[sKey(e)] = { st: "bestaetigt", ts: vor(30), quelle: "app",
        v: fingerprint(alt), snap: alt };
    });
    conf2[wKey(week.tag, "Franck Nami")] = { ts: vor(30), schichten };
  }
  // Bertan Bogazkaya : volontairement absent → offen.
  sSet(CONF2_KEY, conf2);
  try { queryClient.invalidateQueries({ queryKey: ["bestaetigung"] }); } catch { /* hors React */ }
}
