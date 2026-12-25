// ============================================================
//  25.12.2026 · T2 — « ABLEHNEN » UND « ZURÜCKNEHMEN » EINES URLAUBS ODER EINER KRANKMELDUNG : ein Satz in der Frage, die es schon gibt. PUR.
//  Er sagt nur, was im gelesenen Wochenplan steht : wo die Person eingeteilt bleibt, und wo ein Ersatz für sie steht und stehen bleibt.
//  Eine Woche ist nicht gelesen, nichts Kommendes, oder zwilling:folgen_vor_geste_1224 aus : "" ; die Frage ist die von gestern.
// ============================================================
import { berlinTag, dayDate, DAYS_S, isoDay } from "../../lib/dates.js";
import { gleicherName } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { folgenVorGesteAn } from "./schalter.js";

const txt = (x) => (x == null ? "" : String(x)).trim(), L = (x) => (Array.isArray(x) ? x : []);
const wann = (e) => `${DAYS_S[e.tag]} ${e.iso.slice(8)}.${e.iso.slice(5, 7)}. ${txt(e.baustelle)}`.trim();
const liste = (l) => { const w = [...new Set(l.map(wann))]; return w.length > 3 ? `${w.slice(0, 3).join(", ")} und ${w.length - 3} weitere` : w.join(", "); };

/** Die kommenden Schichten im Zeitraum : `selbst` (die Person steht im Plan), `ersatz` (jemand anders steht für sie im Plan). */
export function planImZeitraum(antrag, weeks, heute = berlinTag(new Date())) {
  const a = antrag || {}, von = txt(a.von).slice(0, 10), bis = txt(a.bis || a.von).slice(0, 10), selbst = [], ersatz = [];
  if (!/^\d{4}-\d\d-\d\d$/.test(von) || bis < von || !(a.maId || txt(a.name))) return { selbst, ersatz };
  for (const w of L(weeks)) {
    if (!w || !w.monday || isoDay(dayDate(w.monday, 6)) < von || isoDay(dayDate(w.monday, 0)) > bis) continue;
    for (const e of weekEinsaetze(w)) {
      const iso = isoDay(dayDate(w.monday, e.tag)); if (iso < von || iso > bis || iso < heute || txt(e.status) === "Storniert") continue;
      if (a.maId && e.maId ? txt(e.maId) === txt(a.maId) : gleicherName(e.name, a.name)) selbst.push({ ...e, iso });
      else if (e.ab && e.gm && gleicherName(e.gm, a.name)) ersatz.push({ ...e, iso });
    }
  }
  const nach = (x, y) => (x.iso < y.iso ? -1 : x.iso > y.iso ? 1 : 0); return { selbst: selbst.sort(nach), ersatz: ersatz.sort(nach) };
}
const ersatzSatz = (l) => { const je = new Map(); for (const e of l) je.set(e.name, [...(je.get(e.name) || []), e]); return [...je].map(([n, x]) => `${n} übernimmt weiter: ${liste(x)}.`).join(" "); };

/** Vor « Ablehnen » : die Person bleibt eingeteilt. */
export function satzVorAblehnen(antrag, weeks, heute) {
  if (!folgenVorGesteAn() || !antrag || !["urlaub", "krank"].includes(antrag.typ)) return "";
  const { selbst, ersatz } = planImZeitraum(antrag, weeks, heute);
  return [selbst.length ? `${txt(antrag.name)} bleibt im Plan: ${liste(selbst)}.` : "", ersatzSatz(ersatz)].filter(Boolean).join(" ");
}
/** Vor « Entscheidung zurücknehmen » und « stornieren » einer Genehmigung : wo die Person im Plan steht, und wo der Ersatz trotzdem stehen bleibt. */
export function satzVorZurueck(antrag, weeks, heute) {
  if (!folgenVorGesteAn() || !antrag || antrag.status !== "genehmigt" || !["urlaub", "krank"].includes(antrag.typ)) return "";
  const { selbst, ersatz } = planImZeitraum(antrag, weeks, heute);
  return [selbst.length ? `${txt(antrag.name)} steht weiter im Plan: ${liste(selbst)}.` : "", ersatzSatz(ersatz)].filter(Boolean).join(" ");
}
/** Vor « Zurücknehmen » einer Freigabe : wer für diese Person eingesprungen ist, bleibt eingeteilt. */
export function satzFreigabeZurueck(f, weeks, heute) {
  if (!folgenVorGesteAn() || !f || f.status !== "freigegeben") return "";
  return ersatzSatz(planImZeitraum({ maId: f.maId, name: f.maName, von: f.von, bis: f.bis }, weeks, heute).ersatz);
}
/** Die Schichten eines Weges (« <Woche>|<Kasten>|<Tag> ») als Sachen des Zwillings. */
export const wegSachen = (ids, weeks) => L(ids).flatMap((id) => { const [w, b, d] = String(id).split("|"), x = L(weeks).find((y) => y && String(y.tag) === w); return x && x.monday ? [{ id: `schicht:${isoDay(dayDate(x.monday, 0))}:${b}-${d}`, name: txt((L((L(x.blocks)[+b] || {}).titles))[+d]), tag: isoDay(dayDate(x.monday, +d)) }] : []; });
