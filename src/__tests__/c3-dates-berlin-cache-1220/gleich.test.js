// ============================================================
//  fix:dates_berlin_cache_1220 (20.12.2026) — LA MÊME SORTIE, AN et AUS. `berlinTeile` (et donc berlinInstant, qui
//  passe par lui) rend les mêmes six nombres sur : ① 100 000 instants tirés (graine fixe) de 2025 à 2027 ; ② chaque
//  seconde des deux heures autour des changements d'heure de mars et d'octobre 2025 à 2027 (02:00 et 03:00 murales) ;
//  ③ chaque minuit (Berlin et UTC) de 2025 à 2027 ; ④ les bords 1900–2199 et hors bornes (ancien chemin) ;
//  ⑤ berlinInstant sur les heures murales des bascules ; ⑥ AUS : la clé éteinte, la sortie est celle du formateur Intl.
//  Le banc tourne sous TZ=UTC et TZ=Europe/Berlin (le décalage ne dépend pas du fuseau du poste).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { berlinTeile, berlinInstant, datesSchalterLeserSetzen, datesSchalterAn, DATES_BERLIN_CACHE } from "../../lib/dates.js";

const setzen = (an) => datesSchalterLeserSetzen((k) => an && k === DATES_BERLIN_CACHE);
afterEach(() => datesSchalterLeserSetzen(null));
const FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const intl = (d) => { const p = {}; for (const t of FMT.formatToParts(d)) if (t.type !== "literal") p[t.type] = t.value; return { jahr: +p.year, monat: +p.month, tag: +p.day, stunde: +p.hour % 24, minute: +p.minute, sekunde: +p.second }; };
const beide = (liste, f = berlinTeile) => { setzen(false); const aus = liste.map((x) => f(x)); setzen(true); const an = liste.map((x) => f(x)); setzen(false); return { aus, an }; };
// graine fixe (mulberry32) : la même suite à chaque course
const zufall = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const VON = Date.UTC(2025, 0, 1), BIS = Date.UTC(2028, 0, 1);
// les bascules : dernier dimanche de mars et d'octobre, 01:00 UTC
const letzterSonntag = (j, m) => { const d = new Date(Date.UTC(j, m + 1, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return Date.UTC(j, m, d.getUTCDate(), 1); };
const BASCULES = [2025, 2026, 2027].flatMap((j) => [letzterSonntag(j, 2), letzterSonntag(j, 9)]);

describe("fix:dates_berlin_cache_1220 — même sortie AN et AUS", () => {
  it("⓪ la clé est lue : AUS sans lecteur, AN avec", () => {
    expect(datesSchalterAn(DATES_BERLIN_CACHE)).toBe(false);
    setzen(true); expect(datesSchalterAn(DATES_BERLIN_CACHE)).toBe(true);
  });
  it("① 100 000 instants de 2025 à 2027 (graine fixe), au milliseconde près", () => {
    const r = zufall(1220); const liste = Array.from({ length: 100000 }, () => new Date(VON + Math.floor(r() * (BIS - VON))));
    const { aus, an } = beide(liste);
    expect(an).toEqual(aus);
    expect(aus.slice(0, 50)).toEqual(liste.slice(0, 50).map(intl));
  }, 120000);
  it("② chaque seconde de 00:00 à 02:00 UTC les jours de bascule (mars et octobre, 2025–2027)", () => {
    const liste = BASCULES.flatMap((b) => Array.from({ length: 2 * 3600 + 1 }, (_, i) => new Date(b - 3600000 + i * 1000)));
    expect(liste.length).toBe(6 * 7201);
    const { aus, an } = beide(liste);
    expect(an).toEqual(aus);
    // témoin : la bascule est bien dedans (mars : 01:59:59 → 03:00:00 ; octobre : 02:59:59 → 02:00:00)
    const m = beide([new Date(BASCULES[0] - 1000), new Date(BASCULES[0])]).an; expect(m.map((t) => `${t.stunde}:${t.minute}:${t.sekunde}`)).toEqual(["1:59:59", "3:0:0"]);
    const o = beide([new Date(BASCULES[1] - 1000), new Date(BASCULES[1])]).an; expect(o.map((t) => `${t.stunde}:${t.minute}:${t.sekunde}`)).toEqual(["2:59:59", "2:0:0"]);
  }, 120000);
  it("③ chaque minuit de 2025 à 2027, Berlin et UTC, et la milliseconde d'avant", () => {
    const liste = [];
    for (let t = VON; t < BIS; t += 86400000) { liste.push(new Date(t), new Date(t - 1)); const b = berlinInstant(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth() + 1, new Date(t).getUTCDate()); liste.push(b, new Date(b.getTime() - 1)); }
    const { aus, an } = beide(liste);
    expect(an).toEqual(aus);
  }, 120000);
  it("④ les bords : 1900, 2199, hors bornes, entrées illisibles, chaînes et nombres", () => {
    const liste = [Date.UTC(1900, 0, 1), Date.UTC(1900, 0, 1) - 1, Date.UTC(1893, 3, 1), Date.UTC(1945, 4, 24, 1, 30), Date.UTC(1947, 5, 29, 1, 30), Date.UTC(2199, 11, 31, 23, 59, 59), Date.UTC(2200, 0, 1), Date.UTC(1980, 3, 6, 1)]
      .map((t) => new Date(t)).concat(["2026-12-14", "2026-03-29T01:30:00Z", 1765000000000, null, undefined, "kein Datum", new Date(NaN)]);
    const { aus, an } = beide(liste);
    expect(an).toEqual(aus);
  });
  it("⑤ berlinInstant sur les heures murales des bascules et 2 000 heures tirées", () => {
    const r = zufall(55); const args = [[2025, 3, 30, 2, 30], [2025, 3, 30, 3, 0], [2025, 10, 26, 2, 30], [2026, 3, 29, 2, 0], [2026, 10, 25, 2, 59, 59], [2027, 3, 28, 1, 59], [2027, 10, 31, 3, 0], [2026, 12, 32], [2026, 1, 1]];
    for (let i = 0; i < 2000; i++) args.push([2025 + Math.floor(r() * 3), 1 + Math.floor(r() * 12), 1 + Math.floor(r() * 28), Math.floor(r() * 24), Math.floor(r() * 60)]);
    const { aus, an } = beide(args, (a) => { const d = berlinInstant(...a); return d && d.getTime(); });
    expect(an).toEqual(aus);
  });
  it("⑥ AUS : la clé éteinte, berlinTeile rend la sortie du formateur Intl", () => {
    const r = zufall(7); const liste = Array.from({ length: 2000 }, () => new Date(VON + Math.floor(r() * (BIS - VON))));
    setzen(false); expect(liste.map((d) => berlinTeile(d))).toEqual(liste.map(intl));
  });
});
