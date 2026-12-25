// A1 (24.12.2026, Schlüssel erfahrung:lehre_wirkt_1224), herausgelöst von ZWILLING-SMART-4 — die Lehre einer Baustelle, REIN: kein Speicher, kein Bildschirm (auch der Worker zielPlan1224/dreiPlaene.worker.js liest das).
import { lehreFuerVorschlag } from "../../lib/erfahrung/lehreWirkt1224.js";

const klein = (v) => String(v == null ? "" : v).trim().toLowerCase();
//  Dieselbe Antwort wie lageQuellen.js `baustellenDerWoche` (ein Tag mit Kunde, nicht storniert, ist immer ein Einsatz), ohne lib/woche.js und die Lohnabrechnung mitzuladen (Wache c2-vergleich-ng-1219).
/** Der Kunde einer Baustelle: aus der jüngsten Woche, die ihn nennt. `wochen` : Wochen in der Form des Hauses, die jüngste zuerst. */
export function kundeVon(wochen, baustelle) {
  const n = klein(baustelle); if (!n) return "";
  for (const w of Array.isArray(wochen) ? wochen : [wochen]) for (const b of (w && Array.isArray(w.blocks) ? w.blocks : [])) {
    if (!b || klein((b.titles || []).find(Boolean)) !== n) continue;
    const t = (Array.isArray(b.days) ? b.days : []).find((d) => d && String(d.status ?? "").trim() !== "Storniert" && String(d.kunde ?? "").trim()); if (t) return String(t.kunde).trim();
  }
  return "";
}
export const lehreAmOrt = (lehren, wochen, baustelle, o = {}) => (Array.isArray(lehren) && lehren.length ? lehreFuerVorschlag(lehren, { ...o, kunde: kundeVon(wochen, baustelle) }) : null);
