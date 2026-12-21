// fix:dates_berlin_cache_1220 (n°123/124, hotfix « l'app est devenue lente ») — berlinTeile garde le décalage de Berlin par heure UTC.
// Preuve : AN = AUS, à l'identique (toEqual + même JSON), sur 120 000 instants tirés (graine fixe) et sur tous les cas limites
// (bascules de mars et d'octobre 2025–2027 à la milliseconde, minuits, fins d'année, bornes de la plage rapide, hors plage, illisibles),
// et pour berlinInstant (qui passe par berlinTeile) sur des heures murales tirées, y compris les heures absentes et doubles.
import { describe, it, expect, afterEach } from "vitest";
import { berlinTeile, berlinInstant, DATES_BERLIN_CACHE, _berlinCacheZuruecksetzen } from "../dates.js";
import { schalterLeserSetzen } from "../schalterKarte.js";

const mit = (an) => { schalterLeserSetzen(() => (an === undefined ? {} : { [DATES_BERLIN_CACHE]: an })); _berlinCacheZuruecksetzen(); };
afterEach(() => { schalterLeserSetzen(null); _berlinCacheZuruecksetzen(); });

/** Générateur à graine (mulberry32) : mêmes tirages à chaque passage, en UTC comme à Berlin. */
function zufall(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const H = 3600000, M = 60000;
/** Les deux bascules de chaque année : dernier dimanche de mars et d'octobre, 01:00 UTC. */
const bascule = (j, monat) => { const d = new Date(Date.UTC(j, monat, 31, 1)); while (d.getUTCMonth() !== monat) d.setUTCDate(d.getUTCDate() - 1); while (d.getUTCDay() !== 0) d.setUTCDate(d.getUTCDate() - 1); return d.getTime(); };

function grenzen() {
  const out = [];
  for (const j of [2024, 2025, 2026, 2027, 2028]) for (const m of [2, 9]) {
    const b = bascule(j, m);
    for (const dx of [-H - 1, -H, -H + 1, -M, -1000, -1, 0, 1, 999, 1000, M, H - 1, H, H + 1, 2 * H, -2 * H, 30 * M, -30 * M]) out.push(b + dx);
  }
  for (const j of [2024, 2025, 2026, 2027, 2028]) for (let m = 0; m < 12; m++) for (const d of [1, 15, 28]) {
    const z = Date.UTC(j, m, d);
    for (const dx of [-2 * H - 1, -2 * H, -H - 1, -H, -1, 0, 1, 22 * H, 23 * H - 1, 23 * H, 24 * H - 1]) out.push(z + dx);   // minuits UTC et de Berlin (±1 h, ±2 h)
  }
  for (const t of [Date.UTC(1981, 0, 1) - 1, Date.UTC(1981, 0, 1), Date.UTC(2099, 11, 31, 23, 59, 59, 999), Date.UTC(2100, 0, 1), Date.UTC(1970, 0, 1), 0, -1, -86400000 * 400, Date.UTC(1945, 4, 8), Date.UTC(1980, 3, 6, 1), Date.UTC(2200, 6, 1), 8.64e15, -8.64e15]) out.push(t);
  return out;
}
const beide = (x) => { mit(undefined); const aus = berlinTeile(x); mit("aus"); const aus2 = berlinTeile(x); mit("an"); const an = berlinTeile(x); return { aus, aus2, an }; };

describe("① AUS = le code d'hier ; AN = AUS à l'identique", () => {
  it("cas limites : bascules 2024–2028 à la milliseconde, minuits, fins d'année, bornes, hors plage", () => {
    const g = grenzen(); expect(g.length).toBeGreaterThan(1000);
    const ecarts = [];
    for (const t of g) { const { aus, aus2, an } = beide(new Date(t)); expect(aus2).toEqual(aus); if (JSON.stringify(an) !== JSON.stringify(aus)) ecarts.push([t, aus, an]); }
    expect(ecarts).toEqual([]);
  });
  it("les deux bascules lues comme hier : 02:00 → 03:00 en mars, 03:00 → 02:00 en octobre (2026)", () => {
    mit("an");
    const m = bascule(2026, 2), o = bascule(2026, 9);
    expect(berlinTeile(new Date(m - 1))).toEqual({ jahr: 2026, monat: 3, tag: 29, stunde: 1, minute: 59, sekunde: 59 });
    expect(berlinTeile(new Date(m))).toEqual({ jahr: 2026, monat: 3, tag: 29, stunde: 3, minute: 0, sekunde: 0 });
    expect(berlinTeile(new Date(o - 1))).toEqual({ jahr: 2026, monat: 10, tag: 25, stunde: 2, minute: 59, sekunde: 59 });
    expect(berlinTeile(new Date(o))).toEqual({ jahr: 2026, monat: 10, tag: 25, stunde: 2, minute: 0, sekunde: 0 });
  });
  it("120 000 instants tirés (2024–2028, à la milliseconde) : AN = AUS", () => {
    const r = zufall(20261220), von = Date.UTC(2024, 0, 1), span = Date.UTC(2029, 0, 1) - von;
    const ts = Array.from({ length: 120000 }, () => von + Math.floor(r() * span));
    mit("aus"); const aus = ts.map((t) => berlinTeile(new Date(t)));
    mit("an"); const an = ts.map((t) => berlinTeile(new Date(t)));
    const ecarts = []; for (let i = 0; i < ts.length; i++) if (JSON.stringify(an[i]) !== JSON.stringify(aus[i])) ecarts.push(ts[i]);
    expect(ecarts).toEqual([]);
  });
  it("10 000 instants tirés sur toute la plage rapide (1981–2099) et autour : AN = AUS", () => {
    const r = zufall(124), von = Date.UTC(1975, 0, 1), span = Date.UTC(2110, 0, 1) - von;
    const ts = Array.from({ length: 10000 }, () => von + Math.floor(r() * span));
    mit("aus"); const aus = ts.map((t) => berlinTeile(new Date(t)));
    mit("an"); const an = ts.map((t) => berlinTeile(new Date(t)));
    expect(an).toEqual(aus);
  });
  it("entrées non Date (chaîne ISO, jour nu, nombre) et illisibles : même réponse", () => {
    for (const x of ["2026-03-29T00:59:59Z", "2026-10-25T01:00:00Z", "2026-12-20", "2026-12-20T00:00:00+01:00", Date.UTC(2026, 9, 25, 0, 30), "", null, undefined, "kein Datum", NaN, new Date(NaN)]) {
      const { aus, an } = beide(x); expect(an).toEqual(aus);
    }
  });
});

describe("② berlinInstant (deux passes par berlinTeile) : AN = AUS", () => {
  it("heures murales tirées 2024–2028, plus les heures absentes (mars 02:xx) et doubles (octobre 02:xx)", () => {
    const r = zufall(7), cas = [];
    for (let i = 0; i < 20000; i++) cas.push([2024 + Math.floor(r() * 5), 1 + Math.floor(r() * 12), 1 + Math.floor(r() * 28), Math.floor(r() * 24), Math.floor(r() * 60), Math.floor(r() * 60), Math.floor(r() * 1000)]);
    for (const j of [2025, 2026, 2027]) for (const [mo, tg] of [[3, new Date(bascule(j, 2)).getUTCDate()], [10, new Date(bascule(j, 9)).getUTCDate()]]) for (const st of [0, 1, 2, 3, 4]) for (const mi of [0, 1, 30, 59]) cas.push([j, mo, tg, st, mi, 0, 0]);
    for (const c of [[2026, 12, 32], [2026, 13, 1], [2026, 1, 0, 24], [2026, 2, 29], [NaN, 1, 1], [2026, "x", 1]]) cas.push(c);
    mit("aus"); const aus = cas.map((c) => { const d = berlinInstant(...c); return d ? d.getTime() : d; });
    mit("an"); const an = cas.map((c) => { const d = berlinInstant(...c); return d ? d.getTime() : d; });
    expect(an).toEqual(aus);
  });
});

describe("③ la clé : lue au plus une fois par seconde, illisible = AUS", () => {
  it("lecteur absent, valeur ≠ « an » ou lecteur qui jette : le chemin d'hier", () => {
    let rufe = 0;
    schalterLeserSetzen(() => { rufe++; return { [DATES_BERLIN_CACHE]: "an" }; }); _berlinCacheZuruecksetzen();
    for (let i = 0; i < 1000; i++) berlinTeile(new Date(Date.UTC(2026, 0, 1) + i * 1000));
    expect(rufe).toBe(1);   // une lecture de la carte pour 1 000 appels
    for (const w of ["AN", "1", "ein", true]) { schalterLeserSetzen(() => ({ [DATES_BERLIN_CACHE]: w })); _berlinCacheZuruecksetzen(); expect(berlinTeile(new Date(Date.UTC(2026, 9, 25, 1)))).toEqual({ jahr: 2026, monat: 10, tag: 25, stunde: 2, minute: 0, sekunde: 0 }); }
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _berlinCacheZuruecksetzen();
    expect(berlinTeile(new Date(Date.UTC(2026, 2, 29, 1)))).toEqual({ jahr: 2026, monat: 3, tag: 29, stunde: 3, minute: 0, sekunde: 0 });
  });
  it("mesure (information, sans seuil) : 200 000 appels AN et AUS", () => {
    const ts = Array.from({ length: 200000 }, (_, i) => new Date(Date.UTC(2026, 11, 14) + i * 37000));
    mit("aus"); let t0 = performance.now(); for (const d of ts) berlinTeile(d); const aus = performance.now() - t0;
    mit("an"); t0 = performance.now(); for (const d of ts) berlinTeile(d); const an = performance.now() - t0;
    console.log(`[dates-berlin-cache-1220] berlinTeile × 200 000 : AUS ${aus.toFixed(0)} ms, AN ${an.toFixed(0)} ms (×${(aus / an).toFixed(1)})`);
    expect(an).toBeGreaterThan(0);
  });
});
