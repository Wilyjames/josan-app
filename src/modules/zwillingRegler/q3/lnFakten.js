// ============================================================
//  Z1 · Q3 (13.12.2026) — A7 : le LN-Prüfscore et le Postfach-Radar alimentent le maillon 5 « Nachgewiesen » EN HEURES
//  (clé zwilling:q3_konzept_1213). Constat du contre-audit : les deux publiaient dans la file, mais leurs faits
//  n'avaient ni chantier, ni jour, ni heures — le détail du maillon 5 (conceptReste/drill.js) ne pouvait pas les compter.
//  AN, chaque fait porte ce que l'assistant connaît déjà, sans nom de personne :
//   · LN-Prüfscore : le chantier (titre du Kasten), le jour du LN et les heures du plan de ce Kasten (`e.stunden`) ;
//   · Postfach-Radar : le chantier et les Schichten attendues (sid, jour, chantier ; au plus 50) — les heures se lisent
//     ensuite sur le plan (`schichtenDesFakts` → `betroffen`).
//  La file garde alors `stunden` et `betroffen` (zwillingZustand/zustand.js → q3/faktFelder.js, sous la même clé).
// ============================================================
import { q3An } from "./schalter.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";

const iso = (v) => { if (!v) return null; const s = String(v); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10); const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10); };
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.round(x * 10) / 10 : null);
import { BETROFFEN_MAX } from "./faktFelder.js";
export { BETROFFEN_MAX };

/** LN-Prüfscore : `konstate` = lnPruefscoreKonstate(scores) ; `scores` = [{ e, s }]. */
export function lnPruefMitStunden(konstate, scores) {
  if (!Array.isArray(konstate)) return konstate;
  const je = new Map((Array.isArray(scores) ? scores : []).filter((x) => x && x.e && x.e.key).map((x) => [`ln:${kurzHash(x.e.key)}`, x.e]));
  return konstate.map((k) => {
    const e = je.get(k && k.id);
    if (!e) return k;
    const h = zahl(e.stunden);
    return { ...k, daten: { ...k.daten, baustelle: e.title ? String(e.title).slice(0, 120) : null, tag: iso(e.dd), ...(h != null && h > 0 ? { stunden: h } : {}) } };
  });
}

/** Postfach-Radar : `konstate` = postfachRadarKonstate(deck) ; les attentes non couvertes, par chantier. */
export function postfachMitSchichten(konstate, deck) {
  if (!Array.isArray(konstate) || !deck || !Array.isArray(deck.erwartungen)) return konstate;
  const je = new Map();
  for (const e of deck.erwartungen) {
    if (!e || !e.bestaetigt || e.stand === "gedeckt" || e.stand === "ausnahme") continue;   // la même règle que postfachRadarKonstate
    const k = `baustelle:${kurzHash(String(e.baustelleKey || e.baustelle || "ohne"))}`;
    const g = je.get(k) || { baustelle: e.baustelle || null, betroffen: [] };
    if (g.betroffen.length < BETROFFEN_MAX) g.betroffen.push({ sid: e.sid ? String(e.sid) : null, tag: iso(e.datum), baustelle: e.baustelle || null });
    je.set(k, g);
  }
  return konstate.map((k) => { const g = je.get(k && k.id); return g ? { ...k, daten: { ...k.daten, baustelle: g.baustelle, betroffen: g.betroffen } } : k; });
}

/** Les hôtes : AN, les bâtisseurs enrichis ; AUS, ceux d'hier tels quels. */
export const lnPruefBauen = (bauen) => (q3An() ? (scores) => lnPruefMitStunden(bauen(scores), scores) : bauen);
export const postfachBauen = (bauen) => (q3An() ? (deck) => postfachMitSchichten(bauen(deck), deck) : bauen);
