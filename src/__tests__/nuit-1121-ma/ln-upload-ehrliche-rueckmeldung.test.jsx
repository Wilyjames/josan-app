// 21.11.2026 · nuit 1121 · M8.ma — « LN HOCHGELADEN — DANKE! » SE DISAIT SANS LE VERDICT DE L'ÉCRITURE.
//  Le travailleur dépose son Leistungsnachweis depuis la carte du Plan (ma/MaPlan.jsx upLn → setLnState d'App.jsx →
//  spiegelSchreiben("state:ln")). Le setter ne rendait rien : upLn disait « LN hochgeladen — Danke! » tout de suite —
//  aussi quand le magasin REFUSE l'écriture (la phrase « NICHT gespeichert » suit, deux avis qui se contredisent) et
//  aussi HORS LIGNE, où le fichier et la ligne ne sont que déposés dans la file du téléphone (saveIst et la
//  Bestätigung disent alors WARTET_TEXT ; le LN, lui, remerciait). Règle W1-f (lib/ehrlicheRueckmeldung.js) : le toast
//  ne parle qu'après le verdict — refusé : il se tait (le refus a déjà sa phrase) ; en file : « Noch nicht gesendet … ».
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

let zaehler = 0, FORM = null, WARTET = false;
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (v) => { zaehler += 1; return zaehler === 2 ? [FORM, () => {}] : [typeof v === "function" ? v() : v, () => {}]; };   // 2e état de MaPlan : lnForm
  const faux = { useState, useRef: (v) => ({ current: v }), useMemo: (f) => f(), useCallback: (f) => f, useEffect: () => {}, useLayoutEffect: () => {} };
  return { ...R, ...faux, default: { ...R, ...faux } };
});
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined, isLoading: false, isSuccess: false }) }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()), prepFile: async (f) => ({ name: f.name, type: "application/pdf", data: "data:application/pdf;base64,AA==" }), saveFile: async (id) => id }));
vi.mock("../../lib/dokument/nurPdf.js", async (orig) => ({ ...(await orig()), nurPdfPruefen: async () => true }));
vi.mock("../../lib/bugs947/monatsgarde.js", async (orig) => ({ ...(await orig()), ersterGesperrterMonat: async () => "" }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => (WARTET ? [{ key: "state:ln", grund: "netz" }] : []) }));   // la file hors ligne, telle que lib/ehrlicheRueckmeldung.js la lit

// App.jsx (importé par MaPlan) attend un navigateur : le même faux `window` que t36/e2-maplan-gleiches-dom.test.jsx.
const leer = () => {}; const ls = new Map();
vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
vi.stubGlobal("window", { addEventListener: leer, removeEventListener: leer, dispatchEvent: () => true, matchMedia: () => ({ matches: false, addEventListener: leer, removeEventListener: leer }),
  location: { pathname: "/ma/plan", search: "", hash: "", origin: "http://127.0.0.1", href: "http://127.0.0.1/ma/plan" }, history: { pushState: leer, replaceState: leer }, localStorage: globalThis.localStorage });
const { weekEinsaetze, geplanteSchicht, setBestaetigungsTor } = await import("../../lib/woche.js");
const { demoData } = await import("../../lib/demoData.js");
const { dayDate, isoDay } = await import("../../lib/dates.js");
const { WARTET_TEXT } = await import("../../lib/ehrlicheRueckmeldung.js");
const { MaPlan } = await import("../../modules/ma/MaPlan.jsx");

let W;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-12T18:00:00+01:00"));
  const d = demoData();
  const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
  d.weeks = [week];
  setBestaetigungsTor({ conf: {}, conf2: {} });
  const e = weekEinsaetze(week).find(geplanteSchicht);
  W = { d, week, e };
});
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });
beforeEach(() => { WARTET = false; });

/** Le dépôt d'un PDF par la porte de MaPlan ; `urteil` = ce que rend le setter de state:ln. Rend les avis et le nombre d'écritures. */
async function hochladen(urteil) {
  const { d, week, e } = W; const avis = []; let schreibungen = 0;
  const iso = isoDay(dayDate(week.monday, e.tag));
  FORM = { block: e.block, baustelle: e.baustelle, anr: "", von: iso, bis: iso };
  zaehler = 0;
  const el = MaPlan({ data: d, name: e.name, wi: 0, setWi: () => {}, week, me: { id: "ma-x", name: e.name }, hinweise: {}, conf: {}, setConf: () => {}, abs: null,
    toast: (t, art) => avis.push([String(t), art || ""]), setMsgs: () => {}, lnState: {}, setLnState: () => { schreibungen += 1; return urteil; },
    ist: {}, setIst: () => {}, psaq: {}, setPsaq: () => {}, anwesen: {}, mutiereAnwesen: async () => {} });
  await el.props.k.upLn({ target: { files: [{ name: "ln.pdf" }], value: "" } });
  return { avis, schreibungen };
}

describe("nuit 1121 · dépôt du LN par le travailleur — le toast attend le verdict", () => {
  it("témoin : écrit (verdict true, ou setter sans verdict) → « LN hochgeladen — Danke! »", async () => {
    for (const u of [Promise.resolve(true), undefined]) {
      const r = await hochladen(u);
      expect(r.schreibungen).toBe(1);
      expect(r.avis).toEqual([["LN hochgeladen — Danke!", ""]]);
    }
  });
  it("ROUGE sur la base : écriture REFUSÉE (false) → pas de « LN hochgeladen » (le refus a déjà sa phrase)", async () => {
    const r = await hochladen(Promise.resolve(false));
    expect(r.schreibungen).toBe(1);
    expect(r.avis.filter(([t]) => /LN hochgeladen/.test(t))).toEqual([]);
  });
  it("ROUGE sur la base : seulement en file hors ligne → « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. »", async () => {
    WARTET = true;
    const r = await hochladen(Promise.resolve(true));
    expect(r.avis).toEqual([[WARTET_TEXT, ""]]);
  });
  it("ROUGE sur la base : le setter d'App.jsx rend le verdict de spiegelSchreiben (W1-f : le verdict remonte)", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const zeile = app.split("\n").find((z) => z.includes("const setLnState=(v)=>"));
    expect(zeile).toMatch(/return spiegelSchreiben\("state:ln",n\);\};/);
  });
});
