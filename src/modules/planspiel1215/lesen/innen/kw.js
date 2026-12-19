// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — la semaine (KW) que les lecteurs d'intérieur reçoivent en argument.
//  Module PUR : aucune horloge ; tout en UTC (Date.UTC), donc identique en TZ=UTC et TZ=Europe/Berlin.
//  Forme acceptée : « 2026-W51 » (ISO 8601) ou une date « 2026-12-14 » (la KW qui la contient).
// ============================================================
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const KW = /^(\d{4})-W(\d{2})$/;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const TAG_MS = 86400000;

/** Le lundi (ms UTC) de la semaine ISO n de l'année j. */
function montagMs(j, n) {
  const jan4 = Date.UTC(j, 0, 4);
  const dow = (new Date(jan4).getUTCDay() + 6) % 7;   // lundi = 0
  return jan4 - dow * TAG_MS + (n - 1) * 7 * TAG_MS;
}

/** « 2026-12-14 » → « 2026-W51 » ; autre chose → null. */
export function kwVon(datum) {
  const d = typeof datum === "string" ? datum.slice(0, 10) : "";
  if (!TAG.test(d)) return null;
  const ms = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  if (!Number.isFinite(ms)) return null;
  const dow = (new Date(ms).getUTCDay() + 6) % 7;
  const donnerstag = ms + (3 - dow) * TAG_MS;           // la KW appartient à l'année de son jeudi
  const j = new Date(donnerstag).getUTCFullYear();
  const n = Math.floor((donnerstag - montagMs(j, 1)) / (7 * TAG_MS)) + 1;
  return `${j}-W${String(n).padStart(2, "0")}`;
}

/** « 2026-W51 » (ou une date) → { kw, von: lundi, bis: dimanche, tage: [7 dates] } ; illisible → null. */
export function kwGrenzen(kw) {
  const k = typeof kw === "string" && TAG.test(kw) ? kwVon(kw) : typeof kw === "string" ? kw.trim() : "";
  const m = KW.exec(k || "");
  if (!m) return null;
  const j = +m[1], n = +m[2];
  if (n < 1 || n > 53) return null;
  const mo = montagMs(j, n);
  if (kwVon(iso(mo)) !== k) return null;                // W53 d'une année qui n'en a pas
  const tage = Array.from({ length: 7 }, (_, i) => iso(mo + i * TAG_MS));
  return { kw: k, von: tage[0], bis: tage[6], tage };
}

/** Vrai si la date (ou l'horodatage ISO) tombe dans la KW donnée par kwGrenzen. */
export function inKw(datum, g) {
  if (!g || typeof datum !== "string") return false;
  const d = datum.slice(0, 10);
  return TAG.test(d) && d >= g.von && d <= g.bis;
}

/** Une période [von, bis] (dates) recoupe-t-elle la KW ? bis absent = ouverte. */
export function ueberlapptKw(von, bis, g) {
  if (!g) return false;
  const a = typeof von === "string" && TAG.test(von.slice(0, 10)) ? von.slice(0, 10) : null;
  const b = typeof bis === "string" && TAG.test(bis.slice(0, 10)) ? bis.slice(0, 10) : null;
  if (!a && !b) return false;
  return (!a || a <= g.bis) && (!b || b >= g.von);
}

/** Décalage de n semaines (le curseur KW de PLANSPIEL : −12 … +4). */
export function kwPlus(kw, n) {
  const g = kwGrenzen(kw);
  if (!g || !Number.isInteger(n)) return null;
  const [j, m, t] = g.von.split("-").map(Number);
  return kwVon(iso(Date.UTC(j, m - 1, t) + n * 7 * TAG_MS));
}

/** Le « Stand » d'un intérieur lu pour la KW du curseur : sa kw devient celle de la fenêtre lue ; sans curseur, inchangé. */
export function standKw(stand, g) {
  return stand && typeof stand === "object" && g && g.kw && stand.kw !== g.kw ? { ...stand, kw: g.kw } : stand;
}
