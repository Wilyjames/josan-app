// A1 (23.12.2026) — les Schichten qu'une personne absente tient encore, à partir d'aujourd'hui. Pur.
import { clean, gleicherName } from "../../lib/format.js";
import { dayDate, isoDay, heuteIso } from "../../lib/dates.js";
import { geplanteSchicht } from "../../lib/woche.js";

export function offeneErsatzSchichten({ antrag, einsaetze = [], wochen = [], heute = heuteIso() }) {
  const von = clean(antrag && antrag.von).slice(0, 10), bis = clean((antrag && (antrag.bis || antrag.von)) || "").slice(0, 10);
  if (!von || !bis || bis < heute) return [];
  return einsaetze.filter((e) => e && geplanteSchicht(e) && gleicherName(e.name, antrag.name))
    .map((e) => ({ datum: isoDay(dayDate(e.monday, e.tag)) || "", tag: e.tag, bi: e.block, weekTag: (wochen[e.wi] || {}).tag || null, baustelle: clean(e.baustelle), uhrzeit: clean(e.uhrzeit) }))
    .filter((s) => s.datum >= von && s.datum <= bis && s.datum >= heute && s.weekTag)
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.uhrzeit.localeCompare(b.uhrzeit));
}
