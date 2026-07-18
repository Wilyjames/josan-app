// ============================================================
//  Bestätigung tri-état versionnée — logique pure (PLAN-V2 §2.2,
//  cahier §3). Fonctions testables sans React.
//
//  Modèle (superset RÉTROCOMPATIBLE de state:conf v1) :
//    state:conf  (v1, INCHANGÉ) : { "TAG_Name": "iso" | "iso|whatsapp" }
//        → une entrée = « Woche bestätigt » (projection semaine, la
//          source que lisent Cockpit / WhatsAppExport / Wochen-Abschluss).
//    state:conf2 (extension, clé À PART — aucun lecteur v1 ne la voit) :
//        { "TAG_Name": { ts, schichten: { "b0:t2:p1": {
//            st: 'bestaetigt'|'abgelehnt'|'pendeln',
//            ts: iso, quelle: 'app'|'whatsapp',
//            grund?: string,                  // motif optionnel du refus
//            v?: fingerprint, snap?: {d,u,b,t} // version confirmée (règle verte)
//        } } } }
//
//  Règle verte (P1) : « bestätigt » ne vaut qu'à la VERSION COURANTE du
//  Schicht. En KV la « version » est un fingerprint (datum|uhrzeit|ort|
//  treffpunkt) ; côté tables c'est schichten.version (comparée par le
//  backend). Divergence → statut dérivé 'geaendert' (orange, neu bestätigen).
// ============================================================
import { isoDay, dayDate } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";

export const wKey = (tag, name) => `${tag}_${name}`;
/** Clé stable d'un Einsatz dans conf2 (block/tag/pers — même identité que e.id). */
export const sKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

// ------------------------------------------------------------
//  Version KV : snapshot + fingerprint (date / heure / lieu)
// ------------------------------------------------------------
export function schnappschuss(e, monday) {
  const dd = monday ? dayDate(monday, e.tag) : null;
  return { d: dd ? isoDay(dd) : "", u: e.uhrzeit || "", b: e.baustelle || "", t: e.tp || "" };
}
export const fingerprint = (snap) =>
  snap ? `${snap.d}|${snap.u}|${snap.b}|${snap.t}` : "";
export const fingerprintVon = (e, monday) => fingerprint(schnappschuss(e, monday));

/** Liste ce qui a changé entre la version confirmée et l'actuelle —
 *  alimente le bandeau « Geändert — bitte neu bestätigen ». */
export function vergleicheSchnappschuss(alt, neu) {
  const out = [];
  if (!alt || !neu) return out;
  if (alt.d !== neu.d) out.push({ feld: "Datum", alt: alt.d, neu: neu.d });
  if (alt.u !== neu.u) out.push({ feld: "Uhrzeit", alt: alt.u, neu: neu.u });
  if (alt.b !== neu.b) out.push({ feld: "Ort", alt: alt.b, neu: neu.b });
  else if (alt.t !== neu.t) out.push({ feld: "Treffpunkt", alt: alt.t, neu: neu.t });
  return out;
}

// ------------------------------------------------------------
//  Rétrocompat : l'ANCIEN format state:conf reste lisible tel quel
// ------------------------------------------------------------
/** "iso" | "iso|whatsapp" → { st:'bestaetigt', ts, v:null } (sans version :
 *  comportement v1 exact, pas de détection de changement). */
export function leseLegacyConf(val) {
  if (!val || typeof val !== "string") return null;
  const [ts, quelle] = val.split("|");
  return { st: "bestaetigt", ts: ts || "", v: null, snap: null, quelle: quelle || "app" };
}

// ------------------------------------------------------------
//  Résolution du statut d'UN Einsatz
// ------------------------------------------------------------
/** Fusionne l'entrée v1 (semaine entière) et l'entrée tri-état (par Schicht).
 *  L'horodatage le plus récent fait foi ; un marquage v1 (dispo/WhatsApp)
 *  postérieur à un refus le supplante — et inversement. */
export function statusFuer(e, monday, legacyVal, eintrag) {
  const legacy = leseLegacyConf(legacyVal);
  let E = eintrag || null;
  if (!E) E = legacy;
  // Last-write-wins SYMÉTRIQUE (Wortlaut 18.07 : la dernière décision gagne,
  // quelle que soit la source) : l'entrée à l'horodatage le plus récent fait foi.
  else if (legacy && String(legacy.ts || "") > String(E.ts || "")) E = legacy;
  if (!E) return { st: "offen", ts: null };

  if (E.st === "bestaetigt") {
    // Règle verte : bestätigt vaut à la version confirmée.
    if (E.aktuelleVersion != null && E.v != null && String(E.v) !== String(E.aktuelleVersion))
      return { ...E, st: "geaendert", aenderungen: E.aenderungen || [] };
    if (E.v != null && E.snap) {
      const neu = schnappschuss(e, monday);
      if (fingerprint(neu) !== E.v)
        return { ...E, st: "geaendert", aenderungen: vergleicheSchnappschuss(E.snap, neu) };
    }
    return { ...E, st: "bestaetigt" };
  }
  return E; // pendeln / abgelehnt (avec grund éventuel)
}

/** Statuts de TOUTE la semaine : Map e.id → statut résolu.
 *  Les Einsätze non zählenden (storniert / Ausfall) sont exclus — pas de
 *  Bestätigung possible (aligné sur la RPC qui refuse un Schicht storniert). */
export function wochenStatus(week, conf, conf2) {
  const map = new Map();
  if (!week) return map;
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt) continue;
    const wk = conf2 && conf2[wKey(week.tag, e.name)];
    const proSchicht = (wk && wk.schichten) || {};
    // clé exacte (kv, avec pers) puis clé sans pers (backend tables, P3)
    const eintrag = proSchicht[sKey(e)] || proSchicht[`b${e.block}:t${e.tag}`] || null;
    map.set(e.id, statusFuer(e, week.monday, conf && conf[wKey(week.tag, e.name)], eintrag));
  }
  return map;
}

// ------------------------------------------------------------
//  Agrégats / projections
// ------------------------------------------------------------
export const FARBE = { bestaetigt: "gruen", pendeln: "orange", geaendert: "orange", abgelehnt: "rot", offen: "rot" };
export const farbeFuer = (st) => FARBE[st] || "rot";

const zaehlende = (week, name) =>
  weekEinsaetze(week).filter((e) => e.wirk.zaehlt && (!name || e.name === name));

/** Projection v1 : state:conf[TAG_Name] n'existe que si TOUS les Einsätze
 *  zählenden du MA sont verts (bestätigt à la version courante). */
export function legacyProjektion(week, name, statusMap) {
  const eigene = zaehlende(week, name);
  return eigene.length > 0 && eigene.every((e) => (statusMap.get(e.id) || {}).st === "bestaetigt");
}

/** Einsätze du MA encore à répondre (offen/pendeln) — « Ganze Woche
 *  bestätigen » ne prend QUE ceux-là (aligné sur la RPC woche_bestaetigen :
 *  un Schicht geändert se re-confirme individuellement, en connaissance). */
export const offeneVon = (week, name, statusMap) =>
  zaehlende(week, name).filter((e) => ["offen", "pendeln"].includes((statusMap.get(e.id) || { st: "offen" }).st));

export const geaenderteVon = (week, name, statusMap) =>
  zaehlende(week, name).filter((e) => (statusMap.get(e.id) || {}).st === "geaendert");

export const abgelehnteVon = (week, name, statusMap) =>
  zaehlende(week, name).filter((e) => (statusMap.get(e.id) || {}).st === "abgelehnt");

/** Tous les Einsätze zählenden du MA, prêts pour le repository
 *  (matérialisation d'une confirmation v1 / « Ganze Woche »). */
export const alleSchichtenVon = (week, name) =>
  zaehlende(week, name).map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));

/** Bilan Dispo de la semaine : MA tout-verts / MA planifiés + minutes
 *  bestätigt (règle verte : SEUL le vert compte dans les heures bestätigt —
 *  les totaux existants computeWeek/Lohn ne lisent PAS conf et restent
 *  strictement inchangés). */
export function wochenBilanz(week, statusMap) {
  const proName = new Map();
  let minuten = 0;
  if (!week) return { gruen: 0, gesamt: 0, minuten: 0 };
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt) continue;
    const st = (statusMap.get(e.id) || { st: "offen" }).st;
    if (!proName.has(e.name)) proName.set(e.name, []);
    proName.get(e.name).push(st);
    if (st === "bestaetigt") minuten += e.net;
  }
  let gruen = 0;
  for (const stati of proName.values()) if (stati.every((s) => s === "bestaetigt")) gruen++;
  return { gruen, gesamt: proName.size, minuten };
}
