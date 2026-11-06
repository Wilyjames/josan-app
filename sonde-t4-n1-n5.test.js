import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
// référence indépendante : jsonb::text de Postgres (escape_json + ", " / ": "), \u0000 et surrogat seul refusés
function pgText(v) {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "number") { if (!Number.isFinite(v)) return "null"; return /e/i.test(String(v)) ? BigInt(Math.round(v)).toString() : String(v); }
  if (typeof v === "string") {
    let o = "\"";
    for (let i = 0; i < v.length; i++) {
      const c = v.charCodeAt(i);
      if (c === 0) throw new Error("unsupported Unicode escape sequence \\u0000");
      if (c >= 0xd800 && c <= 0xdbff) { const d = v.charCodeAt(i + 1); if (!(d >= 0xdc00 && d <= 0xdfff)) throw new Error("lone high surrogate"); o += v[i] + v[i + 1]; i++; continue; }
      if (c >= 0xdc00 && c <= 0xdfff) throw new Error("lone low surrogate");
      const m = { 34: "\\\"", 92: "\\\\", 8: "\\b", 12: "\\f", 10: "\\n", 13: "\\r", 9: "\\t" }[c];
      o += m || (c < 0x20 ? "\\u" + c.toString(16).padStart(4, "0") : v[i]);
    }
    return o + "\"";
  }
  if (Array.isArray(v)) return "[" + v.map((x) => pgText(x === undefined ? null : x)).join(", ") + "]";
  const ks = Object.keys(v).filter((k) => v[k] !== undefined && typeof v[k] !== "function");
  return "{" + ks.map((k) => pgText(k) + ": " + pgText(v[k])).join(", ") + "}";
}
const pgOct = (x) => new TextEncoder().encode(pgText(JSON.parse(JSON.stringify(x ?? null)))).length;
async function laden(W, P, tabelle = [], refus = []) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { let n; try { n = pgOct(z.details); } catch (e) { refus.push({ a: z.aktion, why: e.message }); throw e; } if (n > 65536) { refus.push({ a: z.aktion, n }); throw new Error("zu groß " + n); } tabelle.push({ ...z, n }); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
const partout = (P, tab, s) => { const o = []; for (const [k, v] of P.m) if (String(v).includes(s)) o.push(k); if (JSON.stringify(tab).includes(s)) o.push("TABLE"); return o; };
function setup(W, P, K, kollege, meins, alt) {
  W.legeAn(K, alt, 1000); W.fremdSchreibt(K, kollege, 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(meins), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(alt) }));
  P.voll("ausstand:ueberschrieben");
}
const F = (n, c, len = 0) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["f" + i, c + i + "-".repeat(len)]));
describe("t4", () => {
  it("N1 · 250 conflits garés, puis « Prüfen & senden » : où est KOLLEGE-249 ?", async () => {
    const W = welt(), P = platte(), tab = []; const K = "state:n1";
    setup(W, P, K, F(250, "KOLLEGE-"), F(250, "MEINS-"), F(250, "ALT-"));
    const S = await laden(W, P, tab);
    await S.ausstandSenden(); const g = file(P)[K].geparkt.ursache;
    for (const x of S.ausstehendeSchreibungen()) if (x.wartetAufBestaetigung) S.ausstandBestaetigen(x.key);   // OfflineLeiste.jsx:288
    await S.ausstandSenden(); await S.spurNachholen(); await new Promise((r) => setTimeout(r, 600));
    const z = tab.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt");
    console.log("N1", JSON.stringify({ g, serveur249: W.wert(K).f249, KOLLEGE249: partout(P, tab, "KOLLEGE-249"), KOLLEGE0: partout(P, tab, "KOLLEGE-0\\\""), trace_ueberschrieben: z && z.details.ueberschrieben.length, gekappt: z && z.details.gekappt }));
  });
  it("N2 · 5×15 000 garés puis décidés : où est KOLLEGE ?", async () => {
    const W = welt(), P = platte(), tab = []; const K = "state:n2";
    setup(W, P, K, F(5, "KOLLEGE-", 15000), F(5, "MEINS-", 15000), F(5, "ALT-", 15000));
    const S = await laden(W, P, tab);
    await S.ausstandSenden(); S.ausstandBestaetigen(K); await S.ausstandSenden(); await S.spurNachholen();
    const z = tab.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt");
    console.log("N2", JSON.stringify({ serveur: W.wert(K).f0.slice(0, 9), KOLLEGE: partout(P, tab, "KOLLEGE-0-"), trace: z && Object.keys(z.details.ueberschrieben[0] || {}), gekappt: z && z.details.gekappt }));
  });
  it("N3 · décidée, l'envoi tombe au réseau, un collègue réécrit, puis l'envoi repart", async () => {
    const W = welt(), P = platte(), tab = []; const K = "state:n3";
    setup(W, P, K, F(250, "KOLLEGE-"), F(250, "MEINS-"), F(250, "ALT-"));
    const S = await laden(W, P, tab);
    await S.ausstandSenden(); S.ausstandBestaetigen(K);
    W.wirf(NETZ()); await S.ausstandSenden(); W.heile();
    const e1 = file(P)[K];
    W.fremdSchreibt(K, F(250, "NEUER-"), 9000);
    await S.ausstandSenden(); await S.spurNachholen();
    const e2 = file(P)[K];
    console.log("N3", JSON.stringify({ apresNetz: e1 && { grund: e1.grund, entschieden: e1.entschieden, geparkt: !!e1.geparkt }, final: e2 ? { geparkt: e2.geparkt && e2.geparkt.ursache } : "partie", serveur: W.wert(K).f249, NEUER249: partout(P, tab, "NEUER-249"), MEINS249: partout(P, tab, "MEINS-249"), MEINS0: partout(P, tab, "MEINS-0\\\""), trace: (tab.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt") || {}).details?.ueberschrieben?.length, gewonnen: (tab.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt") || {}).details?.gewonnen }));
  });
  for (const [nom, motif, e] of [["ascii", "x", 1], ["umlaut", "ä", 2], ["emoji", "😀", 4], ["ctrl", "\u0001", 7], ["nl", "\n", 3], ["quote", "\"\\", 8], ["u2028", "\u2028", 3], ["mix", "ä😀\u0001\"x", 18], ["cjk", "漢", 3]]) {
    it("N4 bord " + nom, async () => {
      const R = Math.floor(52000 / (6 * e));
      const essai = async (m) => {
        const W = welt(), P = platte(), tab = [], refus = []; const K = "state:n4";
        const base = (c) => ({ f0: c + motif.repeat(R), f1: c + motif.repeat(R), f2: c + motif.repeat(R), f3: c });
        const kol = base("KOLLEGE-"); kol.f3 = "KOLLEGE-" + "-".repeat(m);
        setup(W, P, K, kol, base("MEINS-"), base("ALT-"));
        const S = await laden(W, P, tab, refus);
        await S.ausstandSenden();
        const en = file(P)[K]; const z = tab.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt");
        return { m, etat: en ? (en.geparkt ? "garee:" + en.geparkt.ursache : "offen") : "partie", n: z && z.n, refus: refus.length, kol: W.wert(K).f3.startsWith("KOLLEGE") };
      };
      let lo = 0, hi = 19000; const r0 = await essai(lo), r1 = await essai(hi);
      if (r0.etat !== "partie" || r1.etat === "partie") { console.log("N4", nom, "calibrage", JSON.stringify({ r0, r1 })); return; }
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if ((await essai(mid)).etat === "partie") lo = mid; else hi = mid; }
      const voisins = []; for (let m = lo - 2; m <= hi + 2; m++) voisins.push(await essai(m));
      console.log("N4", nom, JSON.stringify({ dernier_parti: await essai(lo), premier_garde: await essai(hi), incoherent: voisins.filter((v) => (v.etat === "partie") !== (v.m <= lo) || v.refus || (v.etat === "offen")).length }));
    }, 120000);
  }
  for (const [nom, motif] of [["nul", "\u0000"], ["surrogat", "\ud800"]]) {
    it("N5 " + nom, async () => {
      const W = welt(), P = platte(), tab = [], refus = []; const K = "state:n5";
      setup(W, P, K, { a: "KOLLEGE" + motif }, { a: "MEINS" }, { a: "ALT" });
      const S = await laden(W, P, tab, refus);
      for (let i = 0; i < 10; i++) await S.ausstandSenden();
      const e = file(P)[K];
      console.log("N5", nom, JSON.stringify({ etat: e ? (e.geparkt ? "garee " + e.geparkt.ursache : "offen " + e.grund) : "partie", refus: refus.length, fusionen: P.ls.getItem("ausstand:fusionen"), serveur: W.wert(K).a.slice(0, 7) }));
    });
  }
});
