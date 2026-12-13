// ============================================================
//  Z1 · LIGNE 90 (13.12.2026) — LE PRÉ-PLAN D'UN NOUVEAU CHANTIER (concept ch. 6 « Einsatzsteuerung » : « plan pour
//  nouveau chantier »). Clé zwilling:concept_reste_1213 — AUS : rien n'est calculé, rien n'est rendu.
//
//  Pur : ni React, ni réseau, rien n'est écrit. Quatre semaines LUES DANS LE PLAN EXISTANT, à partir de la semaine du
//  jour donné :
//   · le vivier = les personnes que le plan porte sur les 4 semaines AVANT ce jour ou sur les 4 semaines lues
//     (maId quand la case le porte, sinon le nom) ; sa fonction = la dernière lue dans le plan ;
//   · par semaine (lundi → vendredi) : les jours-personnes déjà planifiés, le plus petit nombre de personnes libres
//     sur un jour ouvré, et les personnes libres les CINQ jours (celles qu'un nouveau chantier peut prendre sans
//     rien défaire) ;
//   · la couverture de la Sollbesetzung du chantier d'origine, fonction par fonction : combien de personnes libres
//     toute la semaine portent cette fonction (ou sa seconde fonction), contre combien il en faut.
//  Ce que ce calcul NE lit PAS, et que l'écran dit : les absences, les formations, le dossier personnel, le repos
//  ArbZG (la Machbarkeit les juge, lib/zwilling/machbarkeit.js). Aucune donnée de paie, aucun montant.
//  Une Schicht annulée (storniert) n'occupe personne.
// ============================================================
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { namensSchluessel, clean } from "../../../lib/format.js";
import { istStorniert } from "../../../lib/istStorniert.js";
import { sollNormalisieren } from "../../../lib/sollBesetzung.js";
import { normFunktion } from "../../../lib/funktionen.js";

export const VORPLAN_WOCHEN = 4;
const txt = (v) => clean(v == null ? "" : String(v));
const fn = (f) => normFunktion(f) || txt(f);

/** Le lundi (jour ISO) de la semaine d'un jour ISO ; autre chose : null. */
export function montagVon(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const wd = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wd);
  return d.toISOString().slice(0, 10);
}
/** Jour ISO + n jours (calcul en UTC : aucun décalage d'heure d'été). */
export function plusTage(iso, n) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n));
  return d.toISOString().slice(0, 10);
}
/** Numéro de semaine ISO d'un lundi ISO. */
export function kwVon(montag) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(montag));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + 3));   // jeudi de la semaine
  const j1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
}

const schluessel = (e) => (txt(e.maId) ? "id:" + txt(e.maId) : "n:" + namensSchluessel(e.name));

/** Les Schichten du plan, par jour ISO : Map(jour → [{ k, name, funktion, zweit }]). Storniert exclu. */
function planNachTag(weeks) {
  const out = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      if (!e || !txt(e.name) || istStorniert(e.status)) continue;
      const tag = isoDay(dayDate(w.monday, e.tag));
      if (!tag) continue;
      if (!out.has(tag)) out.set(tag, []);
      out.get(tag).push({ k: schluessel(e), name: txt(e.name), funktion: fn(e.funktion), zweit: fn(e.zweitfunktion) });
    }
  }
  return out;
}

/**
 * @param weeks  les semaines du plan (lues par l'écran)
 * @param ab     le jour ISO de départ (la semaine qui le contient est la première des quatre)
 * @param soll   la Sollbesetzung du chantier d'origine (`[{ funktion, anzahl }]`, brute ou normalisée) ou null
 * @returns { wochen: [{ kw, von, bis, geplant, freiMin, freiImmer: [{ name, funktion }], deckung: [{ funktion, anzahl,
 *            frei, gedeckt }] | null }], vivier, soll } — ou null sans jour de départ lisible
 */
export function vorplanNeueBaustelle(weeks, { ab = "", soll = null, wochen = VORPLAN_WOCHEN } = {}) {
  const start = montagVon(ab);
  if (!start) return null;
  const tage = planNachTag(weeks);
  const n = Math.max(1, Math.min(8, Math.trunc(Number(wochen)) || VORPLAN_WOCHEN));
  const vonVivier = plusTage(start, -28), bisVivier = plusTage(start, n * 7 - 1);
  // le vivier : la dernière fonction lue (jour le plus récent, puis ordre du plan)
  const vivier = new Map();
  for (const tag of [...tages(tage)].sort()) {
    if (tag < vonVivier || tag > bisVivier) continue;
    for (const p of tage.get(tag)) vivier.set(p.k, { name: p.name, funktion: p.funktion || (vivier.get(p.k) || {}).funktion || "", zweit: p.zweit || (vivier.get(p.k) || {}).zweit || "" });
  }
  const s = sollNormalisieren(soll);
  const out = [];
  for (let i = 0; i < n; i++) {
    const mo = plusTage(start, i * 7);
    const werktage = [0, 1, 2, 3, 4].map((d) => plusTage(mo, d));
    let geplant = 0, freiMin = null;
    const immer = new Set(vivier.keys());
    for (const t of werktage) {
      const belegt = new Set((tage.get(t) || []).map((p) => p.k));
      geplant += belegt.size;
      let frei = 0;
      for (const k of vivier.keys()) { if (belegt.has(k)) immer.delete(k); else frei++; }
      freiMin = freiMin == null ? frei : Math.min(freiMin, frei);
    }
    const freiImmer = [...immer].map((k) => vivier.get(k)).sort((a, b) => a.name.localeCompare(b.name, "de"));
    const deckung = s ? s.map(({ funktion, anzahl }) => {
      const frei = freiImmer.filter((p) => p.funktion === funktion || p.zweit === funktion).length;
      return { funktion, anzahl, frei, gedeckt: frei >= anzahl };
    }) : null;
    out.push({ kw: kwVon(mo), von: mo, bis: plusTage(mo, 4), geplant, freiMin: freiMin == null ? 0 : freiMin,
      freiImmer: freiImmer.map((p) => ({ name: p.name, funktion: p.funktion })), deckung });
  }
  return { wochen: out, vivier: vivier.size, soll: s };
}
function tages(m) { return m.keys(); }
