// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4) — IN WELCHER ZEILE STEHT DIE PERSON HEUTE ?
//  Der Platz (letzte Zahl der schichtId) verschiebt sich, wenn im Plan eine Zeile gelöscht wird. Wer nur auf dem alten Platz
//  sucht, hält Anwesende für « nicht erschienen » und fordert ihr Fahrgeld zurück. Rein, ohne Import aus logic.js.
// ============================================================
import { clean } from "../../lib/format.js";

const klein = (x) => clean(x || "").toLowerCase();
/** Wer an diesem Tag wirklich zählt : « abgerechnet » vor « gemeldet », mit der dazugehörigen Kennung. */
const wer = (pd) => (!pd ? { name: "", id: "" } : clean(pd.abgerechnet) ? { name: clean(pd.abgerechnet), id: clean(pd.abMaId) } : { name: clean(pd.gemeldet), id: clean(pd.maId) });

/** { da, pi, name } : zuerst der alte Platz (wie immer), dann der ganze Kasten — Kennung vor Name. */
export function personZeile(b, d, pi, anfrage) {
  const zeilen = ((b && b.pers) || []).map((p) => wer(p && p.perDay && p.perDay[d]));
  const hier = zeilen[pi] || { name: "", id: "" };
  const name = klein(anfrage && anfrage.name), id = clean(anfrage && anfrage.maId);
  if (hier.name && (!name || klein(hier.name) === name)) return { da: true, pi, name: hier.name };
  let j = id ? zeilen.findIndex((z) => z.name && z.id === id) : -1;
  if (j < 0 && name) j = zeilen.findIndex((z) => klein(z.name) === name && (!id || !z.id));
  return j < 0 ? { da: false, pi, name: hier.name } : { da: true, pi: j, name: zeilen[j].name };
}
