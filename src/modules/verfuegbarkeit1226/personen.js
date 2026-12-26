// « Wer ist da? » · die Personen der Feuille, aus dem, was die App schon gelesen hat : Stammdaten, Anträge, eigenes Wort, Plan. Rein, ohne Netz.
//  Büro steht nicht darin (Einsatzbereich der Fiche) ; wer ausgetreten ist, auch nicht.
import { istBuero } from "../../lib/einsatzbereich.js";
import { allEinsaetzeGemerkt } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { deckendeAbwesenheit } from "../abwesenheit/deckung.js";
import { istWegAm } from "../abwesenheit/trittAn1224.js";
import { plusTage, tageDer } from "./form.js";

const txt = (x) => String(x == null ? "" : x).trim(), klein = (x) => txt(x).toLowerCase();

/** Letzter Tag im Plan vor `woche` und Zahl der Schichten in dieser Woche : je id, sonst je Name (nur wenn er einmalig ist). */
export function planSpur(weeks, woche, heute) {
  const m = new Map(), ende = plusTage(woche, 6);
  for (const e of allEinsaetzeGemerkt({ weeks: weeks || [] })) {
    const s = txt(e.maId) || klein(e.name), d = e.monday && Number.isInteger(+e.tag) ? isoDay(dayDate(e.monday, +e.tag)) : ""; if (!s || !d) continue;
    const x = m.get(s) || { letzte: null, imPlan: 0 }; if (d >= woche && d <= ende) x.imPlan++; if (d <= heute && (!x.letzte || d > x.letzte)) x.letzte = d; m.set(s, x);
  }
  return m;
}
export function personenVon({ mitarbeiter = [], antraege = [], freigaben = null, verf = null, weeks = null, woche, heute }) {
  const tage = tageDer(woche), spur = weeks ? planSpur(weeks, woche, heute) : new Map(), mal = new Map(), alle = (mitarbeiter || []).filter((m) => m && txt(m.id) && txt(m.name));
  for (const m of alle) mal.set(klein(m.name), (mal.get(klein(m.name)) || 0) + 1);
  return alle.filter((m) => !istBuero(m) && !istWegAm(m, woche, heute)).map((m) => {
    const id = txt(m.id), urlaub = [], krank = []; let abwesend = false;
    for (const t of tage) { const a = deckendeAbwesenheit({ antraege, freigaben, maId: id, name: m.name, iso: t }); if (a) { (a.typ === "krank" ? krank : urlaub).push(t); if (a.typ === "abwesend") abwesend = true; } }
    const eins = spur.get(id), zwei = mal.get(klein(m.name)) === 1 ? spur.get(klein(m.name)) : null, letzte = [eins && eins.letzte, zwei && zwei.letzte].filter(Boolean).sort().pop() || null;
    return { id, name: txt(m.name), funktion: txt(m.funktion), urlaub, krank, abwesend, selbst: (verf && verf[id]) || {}, letzte, imPlan: ((eins && eins.imPlan) || 0) + ((zwei && zwei.imPlan) || 0) };
  });
}
