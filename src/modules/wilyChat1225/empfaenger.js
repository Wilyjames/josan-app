// 26.12.2026 (ZWILLING-SMART-4, ordre de COORD) — VOR DEM JA STEHT DA, AN WIE VIELE ES GEHT. PUR.
//  `q.an` : { zahl } (die anderen, ohne mich) | { laden: async () => Zahl | null } (der Server zählt) ; fehlt bei einem Chat zu zweit. Eine Zahl, die niemand kennt, wird nie geraten : « alle in diesem Chat ».
import { weekEinsaetze } from "../../lib/woche.js";
const ganz = (n) => (Number.isInteger(n) && n >= 0 ? n : null);
/** Die Mitglieder einer Gruppe ohne mich ; ohne Liste : unbekannt. */
export const andere = (mitglieder) => ({ zahl: Array.isArray(mitglieder) && mitglieder.length ? mitglieder.filter((m) => !(m && m.ich === true)).length - (mitglieder.some((m) => m && m.ich === true) ? 0 : 1) : null });
/** « Alle Mitarbeiter » : der Zähler des Servers (Disposition + Baustelle) zählt mich mit. */
export const andereImZaehler = (z) => { const a = z && ganz(z.dispo), b = z && ganz(z.baustelle); return { zahl: a == null || b == null || a + b < 1 ? null : a + b - 1 }; };
const personen = (n, tt) => `${n} ${tt(n === 1 ? "Person" : "Personen")}`;
export const anWen = (zahl, tt = (s) => s) => (zahl === undefined ? tt("Wird gezählt …") : zahl === null ? tt("Geht an alle in diesem Chat.") : zahl === 0 ? tt("Außer dir liest hier gerade niemand mit.") : `${tt("Geht an")} ${personen(zahl, tt)}.`);
export const jaWort = (zahl, tt = (s) => s) => (zahl === undefined || zahl === 0 ? tt("Ja, in den Chat schreiben") : zahl === null ? tt("Ja, an alle schreiben") : `${tt("Ja, an")} ${personen(zahl, tt)} ${tt("schreiben")}`);
/** App : die Namen der anderen, die dieses Gerät kennt (Stammdaten und Plan). Liest eine Gruppe mit, bleibt draußen, was einen davon nennt (post.js). */
export function namenIm(data, ich) {
  const l = new Set(((data && data.stammdaten && data.stammdaten.mitarbeiter) || []).map((m) => m && m.name)); for (const w of (data && data.weeks) || []) for (const e of weekEinsaetze(w)) l.add(e.name);
  const ohne = String(ich || "").trim(); return [...l].filter((n) => typeof n === "string" && n.trim() && n.trim() !== ohne);
}
