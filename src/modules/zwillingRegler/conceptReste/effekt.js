// ============================================================
//  Z1 · C16 (13.12.2026) — LE TRI PAR EFFET, PARTOUT (concept ch. 5, geste 3 : « toute liste se range par heures en jeu,
//  pas par date de création » ; clé zwilling:concept_reste_1213).
//
//  Les heures en jeu d'un fait sont MESURÉES sur le plan, jamais estimées à partir de rien :
//   · le fait porte déjà `stunden`                       → elles ;
//   · il nomme une Schicht (`sid`)                       → les heures planifiées de cette Schicht (de cette personne si
//                                                           le fait la nomme) ;
//   · il nomme les objets touchés (`betroffen`)          → la somme des Schichten nommées ;
//   · il nomme une personne                              → ses heures planifiées à partir du jour du fait (ou d'aujourd'hui) :
//                                                           un Nachweis qui expire bloque des heures FUTURES ;
//   · il nomme un chantier et un jour                    → les heures de ce chantier ce jour-là ;
//   · rien de tout cela                                  → null (« heures inconnues ») : rangé après, jamais un zéro.
//  Chaque heure n'est comptée qu'une fois par fait. Pur : ni React, ni réseau.
// ============================================================
import { gleicherName, clean } from "../../../lib/format.js";
import { faktTrifft } from "../stundenKette.js";   // MESURE · ligne 49 : le lecteur de la chaîne (HF1)
import { schichtenAusBezug } from "./stundenBezug.js";
import { messungAn } from "../messung/schalter.js";
import { grenzenL7An } from "../grenzenL7/schalter.js";   // L7 (13.12) : tri secondaire des lignes « ohne Stundenwert »

const txt = (v) => clean(v == null ? "" : String(v));
const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (x) => { const n = Number(x); return Number.isFinite(n) ? n : null; };

/** Les Schichten du plan qu'un fait touche (déduplication par id). */
export function schichtenDesFakts(e, schichten = [], { heute = "" } = {}) {
  if (!e || !Array.isArray(schichten) || !schichten.length) return [];
  const geplant = schichten.filter((s) => s.geplant);
  const person = txt(e.person);
  const passtPerson = (s) => !person || gleicherName(s.name, person);
  const ab = txt(e.tag).slice(0, 10) || txt(heute).slice(0, 10);
  let treffer = [];
  if (txt(e.sid)) treffer = geplant.filter((s) => s.sid === txt(e.sid) && passtPerson(s));
  if (!treffer.length && Array.isArray(e.betroffen) && e.betroffen.length) {
    for (const b of e.betroffen) {
      if (!b || typeof b !== "object") continue;
      const bp = txt(b.person || b.name);
      treffer.push(...geplant.filter((s) => (txt(b.sid) ? s.sid === txt(b.sid) : true)
        && (!txt(b.tag) || s.iso === txt(b.tag).slice(0, 10)) && (!txt(b.baustelle) || s.baustelle === txt(b.baustelle))
        && (!bp || gleicherName(s.name, bp)) && (txt(b.sid) || txt(b.tag) || bp)));
    }
  }
  if (!treffer.length && person && !txt(e.sid)) {
    treffer = geplant.filter((s) => gleicherName(s.name, person) && (!ab || s.iso >= ab) && (!txt(e.baustelle) || s.baustelle === txt(e.baustelle)));
  }
  if (!treffer.length && !person && txt(e.baustelle) && txt(e.tag)) {
    treffer = geplant.filter((s) => s.baustelle === txt(e.baustelle) && s.iso === txt(e.tag).slice(0, 10));
  }
  const seen = new Set();
  return treffer.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
}

/**
 * MESURE · ligne 49 (clé zwilling:messung_alles_1213) — « trois actions triées par heures débloquées » : le Leitstand
 * (leitstand/ziele.js#stundenVoll, HF1 ligne 44) et le Kompass / Radar / bande (ce fichier) mesuraient les heures d'un même
 * fait de deux façons. Sous la clé : UN lecteur, celui de la chaîne — `faktTrifft` (sid, chantier + jour, betroffen,
 * personne) sur les Schichten planifiées ; chaque Schicht comptée une fois. Le fait qui porte ses heures garde les siennes.
 */
function schichtenNachKette(e, schichten = []) {
  if (!e || !Array.isArray(schichten)) return [];
  const seen = new Set();
  return schichten.filter((s) => s && s.geplant && faktTrifft(e, { ...s, e: { name: s.name } }, true))
    .filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
}

/** hotfix:chiffres_einsatz_1215 : les Schichten que `stundenFuerFakt` lit pour ce fait (le même lecteur), pour compter chacune une fois. */
export function schichtenFuerFakt(e, schichten = [], opt = {}) { const t = messungAn() ? schichtenNachKette(e, schichten) : schichtenDesFakts(e, schichten, opt); return t.length ? t : schichtenAusBezug(e, schichten, { heute: txt(opt.heute).slice(0, 10), ...(opt.bezug || {}) }) || []; }

/** Les heures en jeu d'un fait : { h, quelle: "fakt"|"plan", schichten } ou null (inconnues). */
export function stundenFuerFakt(e, schichten = [], opt = {}) {
  if (!e) return null;
  const eigen = zahl(e.stunden);
  if (eigen != null && eigen >= 0) return { h: R1(eigen), quelle: "fakt", schichten: null };
  const t = messungAn() ? schichtenNachKette(e, schichten) : schichtenDesFakts(e, schichten, opt);
  if (!t.length) { const b = schichtenAusBezug(e, schichten, { heute: txt(opt.heute).slice(0, 10), ...(opt.bezug || {}) }); return b ? { h: R1(b.reduce((a, s) => a + (s.stunden || 0), 0)), quelle: "plan", schichten: b.length } : null; }   // N6 24.12
  return { h: R1(t.reduce((a, s) => a + (s.stunden || 0), 0)), quelle: "plan", schichten: t.length };
}

/** La liste annotée : chaque fait reçoit `imSpiel` ({ h, quelle, schichten } | null). L'original n'est pas modifié. */
export function mitStunden(liste = [], schichten = [], opt = {}) {
  return (Array.isArray(liste) ? liste : []).map((e) => (e && typeof e === "object" ? { ...e, imSpiel: stundenFuerFakt(e, schichten, opt) } : e));
}

/**
 * Le tri par effet, générique, pour n'importe quelle liste d'un module.
 * @param liste   les lignes
 * @param stunden (ligne) → nombre | null   — les heures en jeu de la ligne (null : inconnues, rangées après)
 * @param danach  (a, b) → nombre           — l'ordre d'avant, gardé à heures égales (stable)
 */
export function nachEffektSortieren(liste = [], stunden = (x) => (x && x.imSpiel ? x.imSpiel.h : null), danach = () => 0) {
  const l7 = grenzenL7An();   // L7 (13.12) : les lignes sans heures exactes, rangées par échéance puis ancienneté ; AUS : hier
  return (Array.isArray(liste) ? liste : []).map((x, i) => { const roh = stunden(x); const ohne = l7 && (roh == null || roh === "" || zahl(roh) == null); return { x, i, h: ohne ? null : zahl(roh), ohne }; })
    .sort((a, b) => ((b.h ?? -1) - (a.h ?? -1)) || (a.ohne && b.ohne ? ohneStundenOrdnung(a.x, b.x) : 0) || danach(a.x, b.x) || (a.i - b.i))
    .map((y) => y.x);
}

// ------------------------------------------------------------
//  Z1 · L7 (13.12.2026, clé zwilling:grenzen_l7_1213) — le TRI SECONDAIRE HONNÊTE des lignes « ohne Stundenwert ».
//  Aucune heure n'est inventée : une ligne sans heures exactes reste après toutes celles qui en ont. Entre elles seulement :
//   1. l'échéance la plus proche d'abord (la date que la ligne porte déjà : frist, faellig, faelligAm, deadline) ;
//   2. puis la plus ancienne d'abord (seit, erste_am, ersteAm, createdAt, created_at, eingang) ;
//   3. une ligne sans date reste après celles qui en ont, dans l'ordre d'avant (tri stable).
//  Une date illisible compte comme absente. Le Lohn n'est pas concerné : la bande de paie ne passe pas par ce tri.
// ------------------------------------------------------------
const FAELLIG_FELDER = Object.freeze(["frist", "faellig", "faelligAm", "deadline"]);
const ALT_FELDER = Object.freeze(["seit", "erste_am", "ersteAm", "createdAt", "created_at", "eingang"]);
function datumMs(x, felder) {
  if (!x || typeof x !== "object") return null;
  for (const f of felder) {
    const v = x[f];
    if (v == null || v === "") continue;
    const t = v instanceof Date ? v.getTime() : Date.parse(String(v));
    if (Number.isFinite(t)) return t;
  }
  return null;
}
const frueher = (a, b) => (a == null ? (b == null ? 0 : 1) : b == null ? -1 : a - b);
/** Les deux lignes sans heures exactes : échéance, puis ancienneté (0 : rien ne les départage). */
export function ohneStundenOrdnung(a, b) {
  return frueher(datumMs(a, FAELLIG_FELDER), datumMs(b, FAELLIG_FELDER)) || frueher(datumMs(a, ALT_FELDER), datumMs(b, ALT_FELDER));
}

/** La somme des heures CONNUES d'une liste annotée (null si aucune n'est connue). */
export function summeImSpiel(liste = []) {
  const h = (Array.isArray(liste) ? liste : []).map((x) => (x && x.imSpiel ? x.imSpiel.h : null)).filter((x) => x != null);
  return h.length ? R1(h.reduce((a, b) => a + b, 0)) : null;
}
