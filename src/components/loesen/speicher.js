// ============================================================
//  25.12.2026 · DER ZWILLING LÖST — was die App gerade schon hält, für dingVon.js. KEINE Lesung : der Plan (Wilys Haus), der Zwischenspeicher der Seiten, die Personenlage.
//  `total(regel)` : die Sachen hinter einem reinen Zähler, mit der Regel, die ihn gezählt hat → { n, dinge } ; null : nicht gelesen. Gerechnet erst, wenn eine Zeile danach fragt.
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { berlinTag, berlinTagPlus, dayDate, isoDay } from "../../lib/dates.js";
import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js";
import { geplanteSchicht } from "../../lib/woche.js";
import { hausJetzt } from "../../lib/zwilling/loesen/haus.js";
import { abwesenheitUnentschieden } from "../../modules/abwesenheit/logic.js";
import { personenLage } from "../../modules/abwesenheit/trittAn1224.js";
import { belegFehlt } from "../../modules/kraftstoff/logic.js";
import { dossierGelesen } from "../../modules/verwaltung/dossierGelesen.js";
import { nichtPlanbar } from "../../modules/verwaltung/logic.js";
import { nurBeantwortet } from "../../modules/verwaltung/medizinUrteil.js";
import { schichtKette } from "../../modules/zwillingZustand/objektSchluessel1213.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";
import { zusagenStand } from "./zusagenStand.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim(), klein = (x) => s(x).toLowerCase();
export const montagIso = (w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };
const person = (id, name) => ({ ...(s(id) ? { leute: [s(id)] } : {}), ...(s(name) ? { namen: [s(name)] } : {}) });
const anfragen = () => { const q = queryClient.getQueryData(["kraftstoff", "leitstand"]); return q && Array.isArray(q.anfragen) ? q.anfragen : null; };
const anfrageDing = (a) => ({ id: `anfrage:${a.id}`, name: s((a.schichtInfo && a.schichtInfo.baustelle) || a.baustelle) || s(a.maName || a.name) || "Tankanfrage", ...person(a.maId || a.mitarbeiterId, a.maName || a.name) });
const ausAnfragen = (gilt) => { const l = anfragen(); if (!l) return null; const r = l.filter((a) => a && gilt(a)); return { n: r.length, dinge: r.filter((a) => s(a.id)).map(anfrageDing) }; };

const TOTAL = {
  kraftstoff_offen: () => ausAnfragen((a) => a.status === "eingereicht"),   // kraftstoff/logic.js#kraftstoffOffenZahl
  beleg_fehlt: () => ausAnfragen((a) => belegFehlt(a)),                     // kraftstoff/logic.js#belegeFehlenZahl
  /** useUnbestaetigt : das Abzeichen zählt Personen, dazu Rückmeldungen und Fälle. Nur wenn es genau diese Personen sind, sind ihre Schichten die Sachen. */
  schicht_unbestaetigt({ woche }) {
    const z = woche && zusagenStand(woche.tag); if (!z) return null; const montag = montagIso(woche), je = new Map();
    for (const x of z.zeilen) for (const e of [...L(x.offen), ...L(x.pendeln), ...L(x.geaendert)]) {
      const id = `schicht:${montag}:${e.block}-${e.tag}`, d = je.get(id) || { id, name: s(e.baustelle), leute: [], namen: [] };
      if (!d.namen.some((n) => klein(n) === klein(e.name))) { d.namen.push(s(e.name)); if (s(e.maId)) d.leute.push(s(e.maId)); } je.set(id, d);
    }
    const alle = z.zeilen.every((x) => !L(x.abgelehnt).length); return alle && z.badge === z.zeilen.length ? { n: z.badge, dinge: [...je.values()].map((d) => (d.leute.length === d.namen.length ? d : { ...d, leute: [] })) } : null;
  },
  /** App.jsx#menueWeltBau, `abwesenheitOffen` : Anträge ohne Entscheidung, deren Tage auf eine geplante Schicht dieser Woche fallen. */
  abwesenheit_offen({ woche }) {
    const l = personenLage().antraege; if (!Array.isArray(l) || !woche) return null; const E = weekEinsaetzeGemerkt(woche).filter((e) => e && geplanteSchicht(e)), tag = (e) => { const d = dayDate(woche.monday, e.tag); return d ? isoDay(d) : ""; };
    const r = l.filter((a) => a && (a.typ === "urlaub" || a.typ === "krank") && abwesenheitUnentschieden(a.status) && !a.deletedAt && a.von).filter((a) => {
      const von = s(a.von).slice(0, 10), bis = s(a.bis || a.von).slice(0, 10), ma = s(a.maId || a.mitarbeiterId); return E.some((e) => (s(e.maId) && ma ? s(e.maId) === ma : klein(e.name) === klein(a.name)) && tag(e) >= von && tag(e) <= bis); });
    return { n: r.length, dinge: r.filter((a) => s(a.id)).map((a) => ({ id: `abwesenheit:${a.id}`, name: "Abwesenheit", tag: s(a.von).slice(0, 10) })) };   // Datenschutz : weder Name noch Art stehen in der Zeile
  },
  /** verwaltung/radarSchale.js#maNichtPlanbar */
  ma_nicht_planbar({ data }) {
    const vw = queryClient.getQueryData(["verwaltung", "uebersicht"]), sd = data && data.stammdaten; if (!sd || !dossierGelesen(vw) || !Array.isArray(vw.maDokumente) || !Array.isArray(vw.dokumentTypen)) return null;
    const l = nurBeantwortet(nichtPlanbar(sd.mitarbeiter || [], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, new Date(), sd)); return l ? { n: l.length, dinge: l.filter((x) => s(x.id)).map((x) => ({ id: `kompass:ma_nicht_planbar:${x.id}`, name: s(x.name), ...person(x.id, x.name) })) } : null;
  },
};

/** Die Schicht im Plan, deren Kennwert ein Fakt nennt (zwillingRegler/conceptReste/stundenBezug.js#ausfallSchicht : dieselbe Suche). */
function mitKennwert(weeks, wert) {
  for (const w of L(weeks)) for (const [bi, b] of L(w && w.blocks).entries()) for (let d = 0; d < 7; d++) if (kurzHash(schichtKette(w.tag, bi, d)) === wert) { const t = dayDate(w.monday, d); return t ? { w, b, bi, d, tag: isoDay(t) } : null; }
  return null;
}
/** Der Speicher dieses Augenblicks : { weeks, heute, montagHeute, montag(week), mitKennwert(wert), total(regel) }. */
export function memJetzt(jetzt = new Date()) {
  let data = null; try { const h = hausJetzt(), w = h && (typeof h.welt === "function" ? h.welt() : h.welt); data = (w && w.data) || null; } catch { /* der Plan ist nicht da */ }
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null, heute = berlinTag(jetzt), montagHeute = berlinTagPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)), je = new Map();
  const woche = L(weeks).find((w) => montagIso(w) === montagHeute) || null;
  return { weeks, heute, montagHeute, montag: montagIso, mitKennwert: (wert) => mitKennwert(weeks, wert), total(regel) { if (!je.has(regel)) { let r = null; try { r = TOTAL[regel] ? TOTAL[regel]({ woche, data }) : null; } catch (e) { console.warn("[zwilling-loesen]", regel, e && e.message); } je.set(regel, r); } return je.get(regel); } };
}
