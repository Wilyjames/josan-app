// ============================================================
//  PLANSPIEL 1222 · MOTOR — les mots et les formes communs du morceau motor/ (clé planspiel:plan_konzept_1222).
//  PUR : ni React, ni réseau, ni horloge (`jetzt` est toujours donné). Non lu = null + « nicht gelesen », jamais 0.
//  Les places du schéma sont celles de l'état commun (stand.glieder[nr 1–7], stand.bedingungen[key]).
// ============================================================
import { GLIEDER, BEDINGUNGEN } from "../../../../zwillingRegler/stundenKette.js";
import PULT from "../../../lesen/pupitre.gen.json";

export const NICHT_GELESEN = "nicht gelesen";
export const MIN = 60000, STUNDE = 60 * MIN, TAG = 24 * STUNDE;
export const txt = (v) => (v == null ? "" : String(v).trim());
export const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
export const arr = (v) => (Array.isArray(v) ? v : null);
export const ganz = (v) => (Number.isInteger(v) && v >= 0 ? v : null);
export const zeitMs = (v) => { const s = txt(v); if (!s) return null; const t = Date.parse(s); return Number.isFinite(t) ? t : null; };
export const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

const F = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
// Intl est lent (0,05 ms) et la même minute revient trois fois par ligne : chaque minute n'est formatée qu'une fois (épreuve des moteurs, 25.12.2026 : 5 000 pas, 886 ms avant)
const TEILE = new Map();
function teile(ms) {
  const k = Math.floor(ms / MIN); let t = TEILE.get(k); if (t) return t;
  t = Object.fromEntries(F.formatToParts(new Date(ms)).map((p) => [p.type, p.value])); if (TEILE.size >= 20000) TEILE.clear(); TEILE.set(k, t); return t;
}
/** TT.MM.JJJJ (Berlin) ; un jour nu « AAAA-MM-JJ » reste ce jour. */
export function datumDe(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(v)); if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  const t = typeof v === "number" ? v : zeitMs(v); if (t == null) return NICHT_GELESEN;
  const p = teile(t); return `${p.day}.${p.month}.${p.year}`;
}
export function uhrDe(v) { const t = typeof v === "number" ? v : zeitMs(v); if (t == null) return NICHT_GELESEN; const p = teile(t); return `${p.hour}:${p.minute}`; }
export const zeitDe = (v) => { const t = typeof v === "number" ? v : zeitMs(v); return t == null ? NICHT_GELESEN : `${datumDe(t)}, ${uhrDe(t)} Uhr`; };
/** Le jour de Berlin « AAAA-MM-JJ » d'un instant. */
export const tagIso = (ms) => { const p = teile(ms); return `${p.year}-${p.month}-${p.day}`; };
export const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / TAG);
/** « 45 Min. », « 3 Std. », « 2 Tagen ». */
export function dauerDe(ms) {
  const m = Math.max(0, Math.round(ms / MIN));
  if (m < 90) return `${m} Min.`;
  if (m < 48 * 60) return `${Math.round(m / 60)} Std.`;
  return `${Math.round(m / 1440)} Tagen`;
}

/** Une place du schéma, avec l'id de la scène (« g5 », « bed.fahrt ») ; inconnue → null. */
export function platz(art, wert) {
  if (art === "glied") { const g = GLIEDER.find((x) => x.nr === wert); return g ? { id: `g${g.nr}`, art, nr: g.nr, name: g.label, profil: g.profil } : null; }
  const b = BEDINGUNGEN.find((x) => x.key === wert); return b ? { id: `bed.${b.key}`, art: "bedingung", key: b.key, name: b.label, profil: b.profil } : null;
}
export const PLAETZE = Object.freeze([...GLIEDER.map((g) => platz("glied", g.nr)), ...BEDINGUNGEN.map((b) => platz("bedingung", b.key))]);
export const REGEL_PLATZ = new Map(BEDINGUNGEN.flatMap((b) => b.regeln.map((r) => [r, b.key])));

/** Les mots d'un garde-fou (les mêmes que la Netz-Steuerung). */
export const SCHUTZ_WORT = Object.freeze({ paie: "Lohn", person: "Entscheidung über eine Person", signatur: "Unterschrift", kunde: "geht zum Kunden", geld: "Geld",
  irreversibel: "nicht umkehrbar", extra: "zusätzlich geschützt", plan: "Wochenplan", neu: "neu, noch nicht eingestuft" });
export const schutzWort = (s) => SCHUTZ_WORT[txt(s)] || "geschützt";
export const AKTION_WORT = Object.freeze({ starten: "Ablauf starten", schliessen: "Schritt schließen", weitergeben: "Weitergeben", erinnern: "Erinnern" });
export const PALIER_WORT = Object.freeze({ 1: "zuständige Person", 2: "Vertretung", 3: "Leitung", 4: "Geschäftsführung" });

const pult = (id) => (Object.prototype.hasOwnProperty.call(PULT.ablaeufe, id) ? PULT.ablaeufe[id] : null);
/** Le nom d'un Ablauf : le modèle lu, le catalogue de l'app, le relevé ; sinon dit « ohne Namen ». */
export function ablaufName(id, { modelle = null, elemente = null } = {}) {
  const k = txt(id); if (!k) return null;
  const m = (arr(modelle) || []).find((x) => obj(x) && x.id === k); if (m && txt(m.name)) return titelRein(m.name);
  const p = pult(k); if (p) return titelRein(p.t);
  const e = obj(elemente) ? elemente[`abl.${k}`] : null; if (e && txt(e.name)) return txt(e.name);
  return "Ablauf ohne lesbaren Namen";
}
export const istLohnAblauf = (id) => { const p = pult(txt(id)); return !!(p && p.p === 1) || /(^|[._])lohn/i.test(txt(id)); };
export const istAbwesenheit = (...t) => /abwesen|krank|urlaub|arbeitsunf/i.test(t.map(txt).join(" "));
export function schrittName(ablauf, schritt) { const p = pult(txt(ablauf)); const s = p && p.s.find((x) => x[0] === txt(schritt)); return s ? titelRein(s[1]) || null : null; }
/** Un titre du catalogue, lisible : ni « <Name> », ni parenthèse technique à la fin, ni choix séparés par « / ». */
export function titelRein(v) {
  let s = txt(v).replace(/\s*\([^()]*\)\s*$/, "");
  s = s.replace(/^<[^>]+>:\s*(.+)$/, (_, r) => `Rückmeldung eines Mitarbeiters: ${r}`).replace(/<[^>]+>/g, "Mitarbeiter");
  s = s.replace(/: ([^:]+ \/ [^:]+)$/, (_, r) => { const t = r.split(" / "); return `: ${t.slice(0, -1).join(", ")} oder ${t[t.length - 1]}`; });
  return s.replace(/\s+/g, " ").trim();
}
