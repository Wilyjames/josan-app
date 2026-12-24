// A1 + SMART-4 (24.12.2026) — die Lehre am Ort, rein: auch der Worker der drei Pläne liest sie (kein Speicher, keine Sitzung hier).
import { lehreFuerVorschlag } from "../../lib/erfahrung/lehreWirkt1224.js";
import { baustellenDerWoche } from "./lageQuellen.js";

const klein = (v) => String(v == null ? "" : v).trim().toLowerCase();
/** Der Kunde einer Baustelle: aus der jüngsten Woche, die ihn nennt. `wochen` : Wochen in der Form des Hauses, die jüngste zuerst. */
export function kundeVon(wochen, baustelle) {
  const n = klein(baustelle); if (!n) return "";
  for (const w of Array.isArray(wochen) ? wochen : [wochen]) { const b = baustellenDerWoche(w).find((x) => klein(x.name) === n && x.kunde); if (b) return b.kunde; }
  return "";
}
export const lehreAmOrt = (lehren, wochen, baustelle, o = {}) => (Array.isArray(lehren) && lehren.length ? lehreFuerVorschlag(lehren, { ...o, kunde: kundeVon(wochen, baustelle) }) : null);
