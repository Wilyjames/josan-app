// P1 · 24.12.2026 — les mots du pas suivant d'un projet sans Schicht (components/SchrittZumPlan.jsx). PUR.
import { tt } from "../../i18n.js";

const txt = (v) => (v == null ? "" : String(v).trim());
/** Ce qui rattache une Schicht à ce projet, dans les mots de l'écran ; vide : rien encore. */
export function planMerkmale(projekt) {
  const p = projekt || {}, anrs = (p.anrs || []).map(txt).filter(Boolean), orte = (p.baustellen || []).map(txt).filter(Boolean);
  return [txt(p.pnr) && `${tt("Projekt-Nr.")} ${txt(p.pnr)}`, anrs.length && `${tt("A-Nr")} ${anrs.join(", ")}`, orte.length && `${tt("Baustelle")} ${orte.join(", ")}`].filter(Boolean);
}
export const schrittText = (projekt) => { const m = planMerkmale(projekt);
  return m.length ? `${tt("Nächster Schritt: im Wochenplan eine Schicht anlegen mit")} ${m.join(` ${tt("oder")} `)}.` : tt("Nächster Schritt: Projekt-Nr., A-Nummer oder Baustelle im Projekt eintragen, dann eine Schicht damit im Wochenplan anlegen."); };
