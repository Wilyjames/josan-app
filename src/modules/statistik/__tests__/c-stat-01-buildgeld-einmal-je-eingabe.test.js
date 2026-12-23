// ============================================================
//  c-stat 01 (11.11.2026) — TRIER OU CHANGER DE PÉRIODE NE REFAIT PLUS
//  `buildGeld`.
//
//  `useRentabilitaet` (Statistik « Rentabilität je Baustelle », Lohn-Monat) et
//  `useFirmenErgebnisse` (Cockpit, Kosten & Erlöse) rangeaient `buildGeld` et la
//  rentabilité de la période dans le MÊME `useMemo` : un clic sur une colonne
//  de tri, « Monat → Jahr », une semaine de plus au Cockpit, ou une écriture du
//  Statistiker (une Zuordnung) relançaient `buildGeld` — qui ne lit ni la
//  période, ni le tri, ni les Kosten.
//  MESURÉ (54 semaines, 19 008 Einsätze, 5 000 positions de coûts ; machine
//  chargée) : `buildGeld` 3 447 ms ; la rentabilité d'une période 24 ms
//  (Woche), 26 ms (Monat), 90 ms (Jahr). Un clic de tri : ~3,5 s → ~0,1 s.
//  `firmenErgebnisse` partage déjà un `geld` entre douze périodes
//  (firmenkosten.js, PERF 03.11) : la réutilisation est la règle de la maison.
//
//  POURQUOI SANS DOM. La maison n'a ni jsdom ni happy-dom : le banc joue les
//  hooks comme des fonctions, avec un `useMemo` qui GARDE ses cases d'un rendu
//  au suivant (mêmes dépendances → même valeur), et compte les appels de
//  `buildGeld`. Les sorties sont comparées à celles du calcul direct.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";

const R = { slots: [], i: 0 };
const neuerLauf = () => { R.i = 0; };
vi.mock("react", async () => {
  const echt = await vi.importActual("react");
  const useMemo = (fn, deps) => {
    const n = R.i++; const alt = R.slots[n];
    if (alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, k) => Object.is(d, alt.deps[k]))) return alt.wert;
    const wert = fn(); R.slots[n] = { deps, wert }; return wert;
  };
  const useState = (init) => [typeof init === "function" ? init() : init, () => {}];
  const useEffect = () => {}; const useSyncExternalStore = (_, lesen) => lesen();   // lib/automatikTor.js lit sa porte par là
  return { ...echt, default: { ...echt.default, useMemo, useState, useEffect, useSyncExternalStore }, useMemo, useState, useEffect, useSyncExternalStore };
});
const Q = { daten: new Map() };
vi.mock("@tanstack/react-query", async () => {
  const echt = await vi.importActual("@tanstack/react-query");
  return { ...echt, useQuery: ({ queryKey }) => { const k = JSON.stringify(queryKey); if (!Q.daten.has(k)) Q.daten.set(k, { data: undefined, isLoading: false }); return Q.daten.get(k); } };
});
vi.mock("../lohnPforte.js", async () => ({ ...(await vi.importActual("../lohnPforte.js")), useLohnPforte: () => null }));
const ST = { wert: null };
vi.mock("../hooks.js", async () => ({ ...(await vi.importActual("../hooks.js")), useStatistik: () => ST.wert }));
const zaehler = { n: 0 };
vi.mock("../../../lib/geld.js", async () => {
  const echt = await vi.importActual("../../../lib/geld.js");
  return { ...echt, buildGeld: (...a) => { zaehler.n++; return echt.buildGeld(...a); } };
});

const { demoData } = await import("../../../lib/demoData.js");
const { normFin, buildGeld } = await import("../../../lib/geld.js");
const { useRentabilitaet } = await import("../components/StatistikBereich.jsx");
const { useFirmenErgebnisse } = await import("../useFirmenErgebnisse.js");
const { rentabilitaetGesamt, firmenErgebnisse, ohneLohnKeinGewinn } = await import("../firmenkosten.js");
const { FIRMEN_QUELLEN_QK } = await import("../firmenQuellen.js");

const ANKER = new Date("2026-11-06T10:00:00.000Z");
let W;
const stNeu = (mehr = {}) => ({ laedt: false, alleKosten: [], zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set(), ...mehr });
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(ANKER);
  const d = demoData(); const S = d.demoStates || {};
  W = { data: { weeks: d.weeks, stammdaten: d.stammdaten }, fin: normFin(S.finanzen || null), fuelwk: S.fuelwk || {},
    rechnreg: S.rechnreg || { stand: "", rows: [] }, ist: S.ist || {} };
  Q.daten.set(JSON.stringify(FIRMEN_QUELLEN_QK), { data: { antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: null }, isLoading: false });
});
afterAll(() => vi.useRealTimers());
const { _merkVergessen } = await import("../../../lib/merkPlaetze1223.js");   // 23.12 : buildGeld se partage aussi ENTRE les écrans ; chaque cas part sans mémoire
beforeEach(() => { _merkVergessen(); R.slots = []; zaehler.n = 0; ST.wert = stNeu(); });

const hookRentab = useRentabilitaet, hookErgebnisse = useFirmenErgebnisse;   // joués comme des fonctions (voir l'en-tête) : pas des hooks de composant
const rentab = (st, mehr) => { neuerLauf(); return hookRentab({ ...W, st, ksAnfragen: [], periode: "monat", anker: ANKER, sortBy: "gewinn", ablegen: false, ...mehr }); };
const ohneTs = (g) => JSON.parse(JSON.stringify(g, (k, v) => (k === "ts" ? undefined : v instanceof Set ? [...v] : v)));

describe("c-stat 01 · useRentabilitaet — buildGeld une fois par jeu d'entrées", () => {
  it("⓪ le monde compte : des Einsätze, des lignes de rentabilité", () => {
    const r = rentab(stNeu());
    expect(r.geld.all.length).toBeGreaterThan(20);
    expect(r.res.zeilen.length).toBeGreaterThan(2);
    expect(zaehler.n).toBe(1);
  });

  it("① un clic de tri (gewinn → marge → name) : buildGeld n'est pas rejoué, les lignes sont celles du calcul direct", () => {
    const st = stNeu();
    const a = rentab(st);
    const b = rentab(st, { sortBy: "marge" });
    const c = rentab(st, { sortBy: "name" });
    expect(zaehler.n, "buildGeld").toBe(1);
    expect(b.geld).toBe(a.geld); expect(c.geld).toBe(a.geld);
    const direkt = rentabilitaetGesamt({ geld: buildGeld(W.data, W.fin, { fuelwk: W.fuelwk, rechnreg: W.rechnreg, ist: W.ist, befund: null, lohnZaehlt: null, schichtRechnung: undefined }), st, periode: "monat", anker: ANKER, sortBy: "marge" });
    expect(b.res.zeilen.map((z) => z.baustelle)).toEqual(direkt.zeilen.map((z) => z.baustelle));
    expect(c.res.zeilen.map((z) => z.baustelle)).not.toEqual(b.res.zeilen.map((z) => z.baustelle));
  });

  it("② Monat → Jahr → Woche : buildGeld n'est pas rejoué, chaque période rend son propre résultat", () => {
    const st = stNeu();
    const m = rentab(st), j = rentab(st, { periode: "jahr" }), w = rentab(st, { periode: "woche" });
    expect(zaehler.n, "buildGeld").toBe(1);
    expect(j.res.ankerKey).not.toBe(m.res.ankerKey); expect(w.res.ankerKey).not.toBe(m.res.ankerKey);
    expect(j.res.summe.kosten).toBeGreaterThanOrEqual(m.res.summe.kosten);
  });

  it("③ une écriture du Statistiker (nouvelle position de coûts) : la rentabilité suit, buildGeld n'est pas rejoué", () => {
    const a = rentab(stNeu());
    const bs = a.res.zeilen[0].baustelle;
    const b = rentab(stNeu({ alleKosten: [{ id: "x1", kategorie: "material", betrag: 777, datum: "2026-11-03", baustelle: bs, verteilungsregel: "direkt", eigen: true }] }));
    expect(zaehler.n, "buildGeld").toBe(1);
    const za = a.res.zeilen.find((z) => z.baustelle === bs), zb = b.res.zeilen.find((z) => z.baustelle === bs);
    expect(Math.round((zb.kosten - za.kosten) * 100)).toBe(77700);
  });

  it("④ une vraie entrée de buildGeld change (ist, fin, rechnreg, data) : il est rejoué, à chaque fois", () => {
    const st = stNeu();
    rentab(st);
    rentab(st, { ist: { ...W.ist } }); expect(zaehler.n).toBe(2);
    const fin2 = normFin(null);
    rentab(st, { fin: fin2 }); expect(zaehler.n).toBe(3);
    rentab(st, { fin: fin2, rechnreg: { stand: "", rows: [] } }); expect(zaehler.n).toBe(4);
    rentab(st, { fin: fin2, rechnreg: { stand: "", rows: [] }, data: { ...W.data } }); expect(zaehler.n).toBe(5);
    rentab(st, { fin: fin2, rechnreg: { stand: "", rows: [] }, data: { ...W.data }, sortBy: "name" }); expect(zaehler.n).toBe(6);
  });
});

describe("c-stat 01 · useFirmenErgebnisse — une semaine de plus au Cockpit ne refait pas buildGeld", () => {
  const P1 = [{ periode: "woche", anker: ANKER }, { periode: "monat", anker: ANKER }];
  const P2 = [{ periode: "woche", anker: new Date("2026-10-30T10:00:00.000Z") }, { periode: "jahr", anker: ANKER }];
  const lauf = (perioden) => { neuerLauf(); return hookErgebnisse({ ...W, perioden }); };

  it("① autres périodes, mêmes données : un seul buildGeld ; les résultats sont ceux de firmenErgebnisse", () => {
    const a = lauf(P1), b = lauf(P2);
    expect(zaehler.n, "buildGeld").toBe(1);
    expect(a).toHaveLength(2); expect(b).toHaveLength(2);
    zaehler.n = 0;
    const direkt = ohneLohnKeinGewinn(firmenErgebnisse({ ...W, st: ST.wert, quellen: Q.daten.get(JSON.stringify(FIRMEN_QUELLEN_QK)).data, lohnAgregate: undefined, perioden: P2, schichtRechnung: undefined, befund: null, lohnZaehlt: null }));
    expect(zaehler.n).toBe(1);
    expect(ohneTs(b.map((e) => e.res))).toEqual(ohneTs(direkt.map((e) => e.res)));
    expect(ohneTs(b[0].geld)).toEqual(ohneTs(direkt[0].geld));
  });

  it("② le Statistiker écrit (useStatistik rend un autre objet) : les résultats sont recalculés, buildGeld non", () => {
    const a = lauf(P1);
    ST.wert = stNeu({ alleKosten: [{ id: "x1", kategorie: "material", betrag: 500, datum: "2026-11-03", baustelle: null, verteilungsregel: "pro_kopf_tag", eigen: true }] });
    const b = lauf(P1);
    expect(zaehler.n, "buildGeld").toBe(1);
    expect(b).not.toBe(a);
    expect(Math.round((b[1].res.summe.kosten - a[1].res.summe.kosten) * 100)).toBe(50000);
  });

  it("③ pendant qu'une lecture est en route : aucun calcul (PERF 03.11 gardé), puis un seul buildGeld", () => {
    ST.wert = stNeu({ laedt: true });
    expect(lauf(P1)).toBeNull(); expect(zaehler.n).toBe(0);
    ST.wert = stNeu();
    expect(lauf(P1)).toHaveLength(2); expect(zaehler.n).toBe(1);
  });

  it("④ sans semaines ou sans périodes : null, aucun calcul", () => {
    neuerLauf(); expect(hookErgebnisse({ ...W, data: { weeks: [] }, perioden: P1 })).toBeNull();
    R.slots = []; expect(lauf([])).toBeNull();
    expect(zaehler.n).toBe(0);
  });
});

describe("23.12 · perf:app_tempo_1223 — les périodes en étapes", () => {
  it("les étapes rendent exactement ce que rend le calcul d'un bloc", async () => {
    const { firmenErgebnisseSchritte, firmenErgebnisSchritte, firmenErgebnis } = await import("../firmenkosten.js");
    const { inSchritten } = await import("../../../lib/inSchritten1223.js");
    const q = { ...W, st: stNeu(), quellen: Q.daten.get(JSON.stringify(FIRMEN_QUELLEN_QK)).data, befund: null, lohnZaehlt: null };
    const perioden = [{ periode: "woche", anker: ANKER }, { periode: "jahr", anker: ANKER }]; let n = 0; const o = { ms: 0, pause: async () => { n += 1; } };
    expect(ohneTs(await inSchritten(firmenErgebnisseSchritte({ ...q, perioden }), o))).toEqual(ohneTs(firmenErgebnisse({ ...q, perioden }))); expect(n).toBeGreaterThan(5);
    expect(ohneTs(await inSchritten(firmenErgebnisSchritte({ ...q, periode: "jahr", anker: ANKER }), o))).toEqual(ohneTs(firmenErgebnis({ ...q, periode: "jahr", anker: ANKER })));
  });
  it("AN : null tant que le calcul n'est pas fini (comme pendant une lecture) ; la place remplie : le même résultat, sans buildGeld", async () => {
    const { perfStartLeserSetzen } = await import("../../../lib/imLeerlauf.js"); const { reihePlatz } = await import("../geldGeteilt1223.js");
    const perioden = [{ periode: "monat", anker: ANKER }], lauf = () => { neuerLauf(); return hookErgebnisse({ ...W, perioden }); };
    const aus = lauf(); R.slots = []; _merkVergessen(); zaehler.n = 0; perfStartLeserSetzen((k) => k === "perf:app_tempo_1223");
    try {
      expect(lauf()).toBeNull(); expect(zaehler.n).toBe(0);
      const eingaben = R.slots.find((s) => Array.isArray(s.wert) && s.wert.length === 12).wert; reihePlatz(eingaben, () => aus);
      expect(lauf()).toBe(aus); expect(zaehler.n).toBe(0);
    } finally { perfStartLeserSetzen(null); }
  });
});
