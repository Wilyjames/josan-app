// WILY · DER LETZTE KILOMETERSTAND EINES FAHRZEUGS (Z1, 26.12.2026) : aus dem Übergabeprotokoll oder aus dem Eintrag « Kilometerstand 45.200 km » (der jüngere gilt). PUR.
import { letztesProtokoll } from "../../modules/fuhrpark/logic.js"; import { berlinTag } from "../dates.js";
const txt = (v) => String(v == null ? "" : v).trim(), tag = (v) => { const s = txt(v); return /T/u.test(s) ? berlinTag(new Date(s)) : s.slice(0, 10); }, FORM = /^Kilometerstand (\d{1,3}(?:\.\d{3})*|\d+) km$/u;
/** → { km, am, eintrag } | null. `eintrag` : vom Büro eingetragen, nicht aus einem Protokoll. */
export function kmStandAus(q, fahrzeugId) {
  const p = letztesProtokoll((q || {}).protokolle || [], fahrzeugId), n = p && p.km != null && p.km !== "" ? Number(p.km) : NaN, l = Number.isFinite(n) ? [{ km: n, am: tag(p.zeitpunkt || p.ts || p.createdAt), eintrag: false }] : [];
  for (const e of (q || {}).ereignisse || []) { const m = e && !e.deletedAt && !e.geloescht && e.fahrzeugId === fahrzeugId && FORM.exec(txt(e.beschreibung)); if (m) l.push({ km: Number(m[1].replace(/\./gu, "")), am: tag(e.datum), eintrag: true }); }
  return l.sort((a, b) => b.am.localeCompare(a.am) || b.km - a.km)[0] || null;
}
