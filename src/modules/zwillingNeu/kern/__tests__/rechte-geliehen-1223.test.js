// SRV2-SCHNELL (23.12.2026) — die Rechte-Tabelle der Seite im Worker (Schlüssel zwilling:rechte_geliehen_1223). Echte rechte.js, rechner.js und arbeiter.js ; falsch sind nur Client und dauerlauf.
import { describe, it, expect, vi, beforeEach } from "vitest";
const W = vi.hoisted(() => ({ gelesen: [], recht: "a.lesen", fehlt: false }));
vi.mock("../../../../supabase.js", () => ({ supabase: { from: (t) => { const q = new Proxy({}, { get: (_x, k) => (k === "then" ? (ok) => { W.gelesen.push(t); ok(W.fehlt ? { data: null, error: { message: "aus" } } : { data: t === "role_permissions" ? [{ rolle: "verwaltung", permission: W.recht }] : [{ recht: W.recht }], error: null }); } : () => q) }); return q; } } }));
vi.mock("../../../planspielFassung/direkt/dauerlauf.js", () => ({ dauerlaufNeu: () => ({ start: () => "los", geaendert: () => "neu" }) }));
import { supabase } from "../../../../supabase.js";
import { rechteLaden, rechteLeihgabe, rechteLeihen, rechteStandMerken, rechteStandNehmen } from "../../../../lib/rechte.js";
import { liveRollen, rechteRoh, setRechteKatalog, setRechteZeilen } from "../../../../lib/rechteSpeicher.js";
import { motorStarten } from "../rechner.js";
import { arbeiterNeu } from "../arbeiter.js";

const T = (r) => ({ zeilen: [{ rolle: "verwaltung", permission: r }], katalog: [r] });
const leer = () => { setRechteKatalog(null); setRechteZeilen([]); W.gelesen.length = 0; W.recht = "a.lesen"; W.fehlt = false; };
beforeEach(() => { const m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; leer(); });

describe("die Seite verleiht nur, was vollständig vom Server kommt und gerade gilt", () => {
  it("nach der Lesung : Tabelle und Katalog ; nach dem Abmelden nichts", async () => {
    expect(rechteLeihgabe()).toBeNull(); await rechteLaden(supabase); expect(rechteLeihgabe()).toEqual(T("a.lesen"));
    setRechteZeilen([]); expect(rechteLeihgabe()).toBeNull();
  });
  it("nie der Stand aus dem Gerät, nie eine Teiltabelle", async () => {
    await rechteLaden(supabase); expect(rechteStandMerken("k1")).toBe(true); setRechteZeilen([]);
    expect(rechteStandNehmen("k1")).toBe(true); expect(rechteRoh().zeilen).toHaveLength(1); expect(rechteLeihgabe()).toBeNull();
    await rechteLaden(supabase, undefined, { rollen: ["verwaltung"] }); expect(rechteLeihgabe()).toBeNull();
  });
  it("Unvollständiges wird nicht angenommen", () => { for (const l of [null, {}, { zeilen: [], katalog: ["x"] }, { zeilen: T("x").zeilen, katalog: null }]) expect(rechteLeihen(l)).toBe(false); expect(rechteRoh().zeilen).toBeNull(); });
});

describe("im Worker", () => {
  const start = (geliehen) => motorStarten({ profil: "qm", karte: {}, akteur: {}, geliehen, senden() {} });
  it("ohne Leihgabe liest er wie bisher ; mit ihr nichts, und die Rechte stehen gleich", async () => {
    const a = await start({}); await a.nachricht({ art: "los" }); expect(new Set(W.gelesen)).toEqual(new Set(["role_permissions", "rechte_katalog"])); const selbst = structuredClone(rechteRoh());
    leer(); const b = await start({ rechte: T("a.lesen") }); await b.nachricht({ art: "los" }); expect(W.gelesen).toEqual([]); expect(rechteRoh()).toEqual(selbst); expect(liveRollen("a.lesen")).toEqual(["verwaltung"]);
  });
  it("ein geändertes Recht : er liest neu am Server", async () => {
    const m = await start({ rechte: T("a.lesen") }); W.recht = "b.lesen"; await m.nachricht({ art: "geaendert", tabellen: ["role_permissions"] });
    expect(W.gelesen).toContain("role_permissions"); expect(rechteRoh().katalog).toEqual(["b.lesen"]);
  });
  it("beim « los » gilt die neuere Tabelle der Seite", async () => { const m = await start({ rechte: T("a.lesen") }); await m.nachricht({ art: "los", rechte: T("c.lesen") }); expect(rechteRoh().katalog).toEqual(["c.lesen"]); expect(W.gelesen).toEqual([]); });
});

describe("supabase.js startet im Worker auch starteRechte", () => {
  const frisch = async () => { vi.resetModules(); const R = await import("../../../../lib/rechte.js"), S = await import("../../../../lib/rechteSpeicher.js"), sb = { ...supabase, auth: { onAuthStateChange: (f) => { Promise.resolve().then(() => f("INITIAL_SESSION", { user: { id: "k1" }, access_token: "x" })); return { data: { subscription: { unsubscribe() {} } } }; }, getSession: async () => ({ data: { session: { user: { id: "k1" }, access_token: "x" } } }) }, channel: () => { const k = { on: () => k, subscribe: () => k }; return k; } }; return { R, S, sb }; };
  const warten = () => new Promise((r) => setTimeout(r, 30));
  it("ohne Leihgabe liest es bei der Anmeldung ; mit ihr nicht, auch wenn sie erst danach kommt", async () => {
    const a = await frisch(); a.R.starteRechte(a.sb); await warten(); expect(W.gelesen).toContain("role_permissions"); W.gelesen.length = 0;
    const b = await frisch(); b.R.starteRechte(b.sb); expect(b.R.rechteLeihen(T("a.lesen"))).toBe(true); await warten(); expect(W.gelesen).toEqual([]); expect(b.S.rechteRoh().katalog).toEqual(["a.lesen"]);
    W.recht = "b.lesen"; await b.R.rechteLaden(b.sb); expect(b.S.rechteRoh().katalog).toEqual(["b.lesen"]);
  });
});

describe("arbeiter.js schickt sie", () => {
  const lauf = async (rechte) => { const post = []; const w = arbeiterNeu({ profil: "qm", sitzung: async () => null, leihe: () => ({ abfragen: [], speicher: {} }), rechte, neu: () => ({ postMessage: (x) => post.push(x), terminate() {} }) }); await new Promise((r) => setTimeout(r)); const l = w.lauf({ fertig() {} }); return { post, l, w }; };
  it("beim Start ; beim ersten « los » nur, wenn sie neu ist ; danach nie mehr (der Worker hört selbst)", async () => {
    let t = T("a"); const { post, l, w } = await lauf(() => t); expect(post[0].geliehen).toEqual({ abfragen: [], speicher: {}, rechte: T("a") });
    t = T("b"); await l.start(); t = T("c"); await l.start(); expect(post.filter((x) => x.art === "los").map((x) => x.rechte)).toEqual([T("b"), undefined]); w.weg();
    const z = await lauf(() => t); await z.l.start(); expect(z.post.find((x) => x.art === "los").rechte).toBeUndefined(); z.w.weg();
  });
  it("Schlüssel aus : dieselbe Leihe wie bisher", async () => { const { post, w } = await lauf(() => null); expect(post[0].geliehen).toEqual({ abfragen: [], speicher: {} }); w.weg(); });
});
