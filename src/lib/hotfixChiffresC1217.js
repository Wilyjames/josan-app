// ============================================================
//  REPRISE 17.12.2026 (C8) — FIX-CHIFFRES LOT 11 · clé `hotfix:chiffres_c_1217` (AUS par défaut ; client seulement).
//  Fiche : docs/schalter/hotfix-chiffres-c-1217.md. Audit 1 (docs/audit-1216/1-CHIFFRES.md), les cosmétiques C3 à C12, et
//  `TempoKarte` « Am meisten verliert » branché sur LA règle du goulot (engpassEinheitlich, lot 10).
//  Fonctions PURES, jamais d'exception ; les appelants ne viennent ici que clé AN. AUS : l'écran d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const CHIFFRES_C_1217_SCHALTER = "hotfix:chiffres_c_1217";
export function chiffresC1217An() {
  try { return schalterAn(CHIFFRES_C_1217_SCHALTER) === true; } catch { return false; }
}

const fin = (v) => v != null && v !== "" && Number.isFinite(Number(v));
/** Un nombre à l'allemande : virgule, séparateur de milliers, `stellen` décimales au plus ; "—" sans nombre. */
export function deZahl(v, stellen = 1) {
  if (!fin(v)) return "—";
  try { return Number(v).toLocaleString("de-DE", { maximumFractionDigits: stellen }); } catch { return String(v); }
}
/** Des heures : « 7,5 Std. » (jamais « h »). */
export const deStd = (v, stellen = 1) => `${deZahl(v, stellen)} Std.`;

const BERLIN = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }); } catch { return null; } })();
/** Le jour de Berlin (AAAA-MM-JJ) d'un instant : un horodatage avec heure est lu dans son fuseau puis ramené à Berlin ;
 *  une date seule (AAAA-MM-JJ) reste telle quelle ; null sans date. C11 : un cas créé à 00:30 (Berlin) = 23:30Z la veille. */
export function berlinTagAus(v) {
  const s = String(v == null ? "" : v).trim();
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  if (!m) return null;
  if (!/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(s) || !BERLIN) return m[1];
  const iso = s.replace(" ", "T");
  const t = Date.parse(/([zZ]|[+-]\d{2}:?\d{2})$/.test(iso) ? iso : `${iso}Z`);
  if (!Number.isFinite(t)) return m[1];
  try { return BERLIN.format(new Date(t)); } catch { return m[1]; }
}
/** C7 : « heute » à Berlin (l'horloge est passée en paramètre). */
export const heuteBerlin = (jetzt = new Date()) => berlinTagAus(new Date(jetzt).toISOString()) || "";

/** C6 : « 18.11.–16.12. » (« 18.11.2026–02.01.2027 » si les années diffèrent) ; "" sans dates lisibles. */
export function zeitraumKurz(von, bis) {
  const a = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(von || "")), b = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(bis || ""));
  if (!a || !b) return "";
  return a[1] === b[1] ? `${a[3]}.${a[2]}.–${b[3]}.${b[2]}.` : `${a[3]}.${a[2]}.${a[1]}–${b[3]}.${b[2]}.${b[1]}`;
}

/** C4 : une valeur de Soll dans SON unité (faelle → Fall/Fälle, stunden → Std.) ; null : unité inconnue (l'appelant garde la sienne). */
export function sollEinheitText(wert, einheit) {
  const w = deZahl(wert, 1);
  if (einheit === "faelle") return `${w} ${Number(wert) === 1 ? "Fall" : "Fälle"}`;
  if (einheit === "stunden") return `${w} Std.`;
  return null;
}

/** C12 : le poids d'un signal du cockpit métier — `anzahl` lu tel quel quand il est donné (0 compte 0), 1 s'il manque. */
export const signalGewicht = (anzahl) => (Number.isFinite(anzahl) ? Math.max(0, anzahl) : 1);

/** C9 : « Soll seit n Wochen nie erreicht » (n mesuré, 8 à 12). */
export const nieErreichtText = (wochen) => `Soll seit ${fin(wochen) ? Number(wochen) : 8} Wochen nie erreicht`;
