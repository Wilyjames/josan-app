// 24.12.2026 (Gegenprobe C5) — « bau nord » et « Bau Nord » sont la même Baustelle. Un nom tapé dans une Abteilung ouvrait sa propre ligne : tout le coût
//  sur l'une, tout le gain sur l'autre. Un coût prend l'écriture du plan ; un nom que le plan ne connaît pas reste tel quel. Clé `statistik:kosten_voll_1224`.
import { clean } from "../../lib/format.js";
import { kostenVollAn } from "./kostenVoll1224.js";

const form = (x) => clean(x).replace(/\s+/g, " ").toLowerCase(), MEMO = new WeakMap();
/** Les coûts, décisions et Baustellen au carburant payé, dans l'écriture du plan. Rien à changer : le même objet. */
export function wieImPlan(geld, st) {
  if (!st || typeof st !== "object" || !geld || !Array.isArray(geld.all) || !kostenVollAn()) return st;
  let je = MEMO.get(geld); if (!je) MEMO.set(geld, je = new WeakMap());
  if (!je.has(st)) je.set(st, angleichen(geld.all, st));
  return je.get(st);
}
function angleichen(einsaetze, st) {
  const genau = new Set(), plan = new Map(); for (const e of einsaetze) { const b = clean(e && e.baustelle); if (b) { genau.add(b); if (!plan.has(form(b))) plan.set(form(b), b); } }
  let neu = false; const n = (x) => { const b = clean(x); if (!b || genau.has(b)) return x; const p = plan.get(form(b)); if (!p) return x; neu = true; return p; };
  const einer = (k) => { if (!k) return k; const baustelle = n(k.baustelle), teile = Array.isArray(k.aufteilung) ? k.aufteilung.map((a) => { const b = a && n(a.baustelle); return a && b !== a.baustelle ? { ...a, baustelle: b } : a; }) : null, t = teile && teile.some((a, i) => a !== k.aufteilung[i]);
    return baustelle !== k.baustelle || t ? { ...k, baustelle, ...(t ? { aufteilung: teile } : {}) } : k; };
  const alleKosten = (st.alleKosten || []).map(einer), zuordnungen = Object.fromEntries(Object.entries(st.zuordnungen || {}).map(([k, d]) => [k, d && typeof d === "object" ? einer(d) : d])), echt = st.echterKraftstoff;
  const satz = echt instanceof Set ? new Set([...echt].map(n)) : echt;
  return neu ? { ...st, alleKosten, zuordnungen, echterKraftstoff: satz } : st;
}
