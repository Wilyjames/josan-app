// ============================================================
//  06.11.2026 · AUDIT-KOSTEN K08 — LA CARTE FINANZEN (legacy FinanzenView)
//  LIT LE CARBURANT COMME LA STATISTIK : « PAYÉ, SINON ESTIMATION ».
//
//  La carte agrégeait `G.fuelBy` (l'estimation hebdomadaire `fuelwk`) et
//  rien d'autre. Or la Statistik (décision du 26.10, hooks.js
//  `baustellenMitEchtemKraftstoff`, logic.js `rentabilitaetJeBaustelle`)
//  fait taire l'estimation d'un chantier dont le carburant RÉELLEMENT versé
//  est connu, et compte le versé à sa place. Deux écrans, deux Kraftstoff
//  pour le même chantier, le même mois.
//
//  La carte agrège PAR EINSATZ (Tag, Baustelle, Funktion, Kunde). Une
//  position de carburant porte un chantier et un jour : elle se répartit
//  sur les Einsätze de CE chantier CE jour, au prorata des minutes (la
//  règle de `buildGeld` pour l'estimation) ; à défaut, sur ceux du même
//  chantier la même semaine ISO. Une position qu'aucun Einsatz du plan ne
//  porte ne se fabrique pas sur un autre chantier.
//  Rend une fonction `(einsatz) → euros`.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";

function wocheVon(tag) {
  const d = new Date(String(tag || "").slice(0, 10) + "T12:00:00Z");
  if (isNaN(d)) return "";
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function kraftstoffJeEinsatz(G, st) {
  const echter = st && st.echterKraftstoff instanceof Set ? st.echterKraftstoff : new Set();
  const fuelBy = (G && G.fuelBy) || {};
  const valid = (G && G.valid) || [];
  const netz = (e) => (G && G.netBy && G.netBy[e.id]) || e.net || 0;
  const jeBaustelle = new Map();
  for (const e of valid) {
    const bs = clean(e && e.baustelle);
    if (!bs) continue;
    if (!jeBaustelle.has(bs)) jeBaustelle.set(bs, []);
    jeBaustelle.get(bs).push(e);
  }
  const echtBy = {};
  for (const p of (st && st.abgeleiteteKosten) || []) {
    if (!p || p.kategorie !== "kraftstoff" || !clean(p.baustelle) || !Number.isFinite(+p.betrag)) continue;
    const alle = jeBaustelle.get(clean(p.baustelle)) || [];
    let ziel = alle.filter((e) => isoDay(e.date) === p.datum);
    if (!ziel.length) { const w = wocheVon(p.datum); ziel = w ? alle.filter((e) => wocheVon(isoDay(e.date)) === w) : []; }
    const tot = ziel.reduce((s, e) => s + netz(e), 0);
    if (!(tot > 0)) continue;
    for (const e of ziel) echtBy[e.id] = (echtBy[e.id] || 0) + (+p.betrag) * netz(e) / tot;
  }
  const istEcht = (e) => echter.has(e && e.baustelle) || echter.has(clean(e && e.baustelle));
  return (e) => (istEcht(e) ? (echtBy[e.id] || 0) : (fuelBy[e.id] || 0));
}
