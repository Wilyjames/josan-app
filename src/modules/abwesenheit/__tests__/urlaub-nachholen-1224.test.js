// 24.12.2026 (Z5) — fix:urlaub_nachholen_1224 : un Urlaub accordé pendant une panne se décompte seul, une seule fois.  Faux serveur, PERSONNES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const W = vi.hoisted(() => ({ tot: false, kv: {}, schlange: new Set(), verlauf: [], glocken: [], konto: "k1", schreibt: 0 }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), kontoAktuell: () => W.konto, frischGelesen: () => !W.tot,
  sGet: async (k, fb) => (W.tot ? fb : W.kv[k] === undefined ? fb : structuredClone(W.kv[k])), sSet: async (k, v) => { W.schreibt += 1; W.kv[k] = structuredClone(v); return true; } }));
vi.mock("../../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: () => (W.tot ? { key: "x" } : null) }));
vi.mock("../../../lib/ehrlicheRueckmeldung.js", async (orig) => ({ ...(await orig()), wartetInSchlange: (k) => W.schlange.has(k) }));
vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { W.verlauf.push(e); return e; } }));
vi.mock("../../notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sende: async (n) => { W.glocken.push(n); return n; } } }));
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { urlaubGenehmigtWirkung, urlaubAenderungWirkung } from "../wirkung.js";
import { NACHHOLEN_TEXT, urlaubMerken, urlaubNachholen, urlaubWartet } from "../urlaubNachholen1224.js";

const MA = { id: "m1", name: "Probe Person" }, A = { id: "a1", typ: "urlaub", status: "genehmigt", maId: "m1", name: MA.name, von: "2026-11-09", bis: "2026-11-13" };   // lun–ven : 5 jours
const data = { stammdaten: { mitarbeiter: [MA] }, weeks: {} };
let sagt;
const buchen = (a, o) => urlaubGenehmigtWirkung(a, { ...o, data, sage: (t, art) => sagt.push([t, art]) });
const genommen = () => ((W.kv["state:verwaltung"] || {}).urlaubKonto || { m1: {} }).m1.genommen;
const zeilen = () => W.verlauf.filter((e) => e.aktion === "urlaub_verbucht");
beforeEach(() => { sagt = []; Object.assign(W, { tot: true, schlange: new Set(), verlauf: [], glocken: [], konto: "k1", schreibt: 0, kv: { "state:antraege": [structuredClone(A)], "state:verwaltung": { urlaubKonto: { m1: { jahr: 2026, anspruch: 30, genommen: 2 } } } } });
  const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }); schalterLeserSetzen(() => ({ "fix:urlaub_nachholen_1224": "an" })); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); schalterLeserSetzen(null); });

describe("fix:urlaub_nachholen_1224", () => {
  it("AUS : la phrase d'hier, rien n'est noté, rien ne repart", async () => {
    schalterLeserSetzen(() => ({})); expect(await buchen(A, { akteur: "Büro" })).toMatchObject({ ok: false }); expect(sagt).toEqual([["Urlaubstage konnten NICHT vom Konto abgezogen werden", "err"]]);
    expect(urlaubWartet()).toEqual({}); W.tot = false; expect(await urlaubNachholen(buchen)).toBe(0); expect(genommen()).toBe(2);
  });
  it("AN : noté, repris au retour, une seule fois, une ligne au Verlauf avec la raison et la personne qui a décidé", async () => {
    expect(await buchen(A, { akteur: "Büro" })).toMatchObject({ ok: false, wartet: true }); expect(sagt).toEqual([[NACHHOLEN_TEXT, "warn"]]); expect(Object.keys(urlaubWartet())).toEqual(["a1"]);
    expect(await urlaubNachholen(buchen)).toBe(0); expect(Object.keys(urlaubWartet())).toEqual(["a1"]); expect(W.schreibt).toBe(0);   // toujours en panne
    W.tot = false; const r = await Promise.all([urlaubNachholen(buchen), urlaubNachholen(buchen)]); expect(r.sort()).toEqual([0, 1]); expect(await urlaubNachholen(buchen)).toBe(0);
    expect(genommen()).toBe(7); expect(urlaubWartet()).toEqual({}); expect(zeilen()).toHaveLength(1); expect(zeilen()[0]).toMatchObject({ akteur: "Büro", grund: "Nachgeholt: Beim Genehmigen antwortete der Server nicht", vorher: "2", nachher: "7" });
  });
  it("le même résultat qu'un Urlaub accordé sans panne", async () => {
    W.tot = false; const start = structuredClone(W.kv); await buchen(A, { akteur: "Büro" }); const normal = structuredClone(W.kv["state:verwaltung"].urlaubKonto.m1); expect(zeilen()[0]).not.toHaveProperty("grund");
    W.kv = start; W.tot = true; await buchen(A, { akteur: "Büro" }); W.tot = false; await urlaubNachholen(buchen); const spaet = W.kv["state:verwaltung"].urlaubKonto.m1;
    const ohneUhr = (k) => JSON.stringify(k, (n, v) => (/^am$|zugeordnetAm|Ts$/i.test(n) ? "" : v)); expect(ohneUhr(spaet)).toBe(ohneUhr(normal));
  });
  it("déjà décompté par un autre poste : pas une seconde fois", async () => {
    await buchen(A, {}); W.tot = false; W.kv["state:verwaltung"].urlaubKonto.m1 = { jahr: 2026, anspruch: 30, genommen: 7, gebuchteAntraege: { a1: { tage: 5, tageListe: [] } } };
    await urlaubNachholen(buchen); expect(genommen()).toBe(7); expect(zeilen()).toHaveLength(0); expect(urlaubWartet()).toEqual({});
  });
  it("Antrag repris ou effacé entre-temps : rien n'est décompté ; dates changées : celles du serveur comptent", async () => {
    for (const neu of [[{ ...A, status: "storniert" }], []]) { W.tot = true; await buchen(A, {}); W.tot = false; W.kv["state:antraege"] = neu; expect(await urlaubNachholen(buchen)).toBe(0); expect(genommen()).toBe(2); expect(urlaubWartet()).toEqual({}); }
    W.tot = true; await buchen(A, {}); W.tot = false; W.kv["state:antraege"] = [{ ...A, bis: "2026-11-10" }]; await urlaubNachholen(buchen); expect(genommen()).toBe(4);
  });
  it("l'accord attend encore dans la file, ou le compte y attend : on ne touche à rien", async () => {
    await buchen(A, {}); W.tot = false; for (const k of ["state:antraege", "state:verwaltung"]) { W.schlange = new Set([k]); expect(await urlaubNachholen(buchen)).toBe(0); expect(genommen()).toBe(2); expect(Object.keys(urlaubWartet())).toEqual(["a1"]); }
    W.schlange = new Set(); expect(await urlaubNachholen(buchen)).toBe(1); expect(genommen()).toBe(7);
  });
  it("un vrai refus n'est jamais rejoué ; un autre compte ne voit pas la note ; une nouvelle panne au moment du geste se note de nouveau", async () => {
    expect(urlaubMerken("a1", new Error("Keine Berechtigung"))).toBe(false); await buchen(A, {}); W.konto = "k2"; W.tot = false; expect(await urlaubNachholen(buchen)).toBe(0); W.konto = "k1";
    expect(await urlaubNachholen((a, o) => { W.tot = true; return buchen(a, o); })).toBe(0); expect(Object.keys(urlaubWartet())).toEqual(["a1"]); W.tot = false; expect(await urlaubNachholen(buchen)).toBe(1); expect(genommen()).toBe(7);
  });
  it("un congé raccourci : les jours restants, non recomptés à cause de la panne, le sont au retour", async () => {
    W.tot = false; await buchen(A, {}); expect(genommen()).toBe(7); const neu = { ...A, bis: "2026-11-10" }; W.kv["state:antraege"] = [neu];
    const { verwaltungRepository } = await import("../../verwaltung/repository.js"), echt = verwaltungRepository.urlaubVerbuchen; vi.spyOn(verwaltungRepository, "urlaubVerbuchen").mockImplementationOnce(async (x) => { W.tot = true; return echt.call(verwaltungRepository, x); });
    const r = await urlaubAenderungWirkung(A, neu, { data, akteur: "Büro" }); expect(r.ok).toBe(false); expect(r.satz).toContain(NACHHOLEN_TEXT); W.tot = false; expect(genommen()).toBe(2); await urlaubNachholen(buchen); expect(genommen()).toBe(4);
  });
});
