// ============================================================
//  25.12.2026 (COORD, 03:34) — « 8 Personen ohne Stundensatz: Kosten zu niedrig », mit dem Knopf, der es löst.
//  Wer Stunden hat und keinen Satz, kostet in der Statistik 0 €. Dieselben Personen wie firmenkosten.js#lohnOhneSatz ; hier mit dem Monat, in dem der Satz zuerst fehlt.
//  Namen sieht nur, wer « Stundenlöhne » im Menü hat. PUR.
// ============================================================
import { namensSchluessel } from "../../lib/format.js"; import { ansichtenVon } from "../../lib/roles.js"; import { berlinTag } from "../../lib/dates.js"; import { lohnStamm } from "../../lib/lohn.js"; import { inPeriode } from "./logic.js"; import { namenGrund, namenGrundWort } from "./namenGrund1225.js";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const tagVon = (d) => (d instanceof Date ? berlinTag(d) : String(d || "").slice(0, 10));
export const namenSichtbar = (drole) => { try { return !!drole && (ansichtenVon(drole) || []).includes("loehne"); } catch { return false; } };

/** → [{ id, name, grund, hinweis }] für components/loesen, oder null : keine Namen für dieses Profil, oder niemand. */
export function ohneSatzDinge({ geld, sd, drole, periode, anker }) {
  if (!namenSichtbar(drole) || !geld) return null; const net = geld.netBy || {}, rate = geld.rateBy || {}, je = new Map();
  for (const e of geld.all || []) {
    if (!e || !(+net[e.id] > 0) || +rate[e.id] > 0 || !inPeriode(e.date || e.datum, periode, anker)) continue;
    const k = namensSchluessel(e.name), t = tagVon(e.date || e.datum), x = je.get(k); if (!x) je.set(k, { name: e.name, maId: e.maId || null, tag: t, n: 1 }); else { x.n += 1; if (t < x.tag) x.tag = t; }
  }
  const l = [...je].map(([k, x]) => {
    const st = lohnStamm(sd, x.name), ma = st && st.ma, m = x.tag.slice(0, 7);
    const g = ma ? null : namenGrund(sd, x.name, x.maId), seit = `seit ${MONATE[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
    return ma ? { id: `lohnschritt:satz:${ma.id}:${m}-01`, name: ma.name || x.name, grund: "Stundensatz fehlt", hinweis: st.ausgeschieden ? `nicht mehr im Personal, ${seit}` : seit, n: x.n }
      : { id: `lohnschritt:satzperson:${k}`, name: x.name, grund: g.grund === "schreibweise" ? "Name anders geschrieben" : g.grund === "firma" ? "Firma" : "Name nicht im Personal", hinweis: namenGrundWort(g), n: x.n };
  });
  return l.length ? l.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "de")).map(({ n: _n, ...d }) => d) : null;
}
export const ohneSatzSatz = (n, t = (s) => s) => `${n} ${t(+n === 1 ? "Person ohne Stundensatz: Kosten zu niedrig" : "Personen ohne Stundensatz: Kosten zu niedrig")}`;
