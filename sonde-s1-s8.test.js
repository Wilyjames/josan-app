import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
// table qui mesure comme Postgres : jsonb::text met un espace après ':' et ','
const pgBytes = (x) => new TextEncoder().encode(JSON.stringify(x).replace(/("(?:[^"\\]|\\.)*")|([:,])/g, (m, s, p) => s ? s : p + " ")).length;
async function laden(W, P, tabelle = [], mess = bytes) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { if (mess(z.details ?? null) > 65536) throw new Error("zu groß"); tabelle.push(z); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
function fusion(W, P, K, n, len) {
  const f = (c) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["f" + i, c + i + "-".repeat(len)]));
  W.legeAn(K, f("ALT-"), 1000); W.fremdSchreibt(K, f("KOLLEGE-"), 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(f("MEINS-")), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(f("ALT-")) }));
  P.voll("ausstand:ueberschrieben");
}
describe("sondes", () => {
  it("S1 · 250 conflits : 20 tours, garée ? comptée ? GET serveur", async () => {
    const W = welt(), P = platte(); const K = "state:s1"; fusion(W, P, K, 250, 0);
    const S = await laden(W, P); let gets = 0; const g = W.teamSpeicher.get; W.teamSpeicher.get = async (k) => { if (k === K) gets++; return g(k); };
    for (let i = 0; i < 20; i++) await S.ausstandSenden();
    const e = file(P)[K];
    console.log("S1", JSON.stringify({ en_file: !!e, grund: e && e.grund, geparkt: e && e.geparkt, fusionen: P.ls.getItem("ausstand:fusionen"), gets }));
  });
  it("S2 · une valeur de 25000 signes (> VERLAUF_WERT_GRENZE), ueberschrieben plein", async () => {
    const W = welt(), P = platte(); const K = "state:s2"; fusion(W, P, K, 1, 25000);
    const S = await laden(W, P);
    for (let i = 0; i < 20; i++) await S.ausstandSenden();
    const e = file(P)[K];
    console.log("S2", JSON.stringify({ en_file: !!e, grund: e && e.grund, geparkt: e && e.geparkt, fusionen: P.ls.getItem("ausstand:fusionen") }));
  });
  it("S3 · trace entre 64,3 et 64 Kio compacte, table mesurée comme jsonb::text", async () => {
    const K = "state:s3";
    // 200 conflits, valeurs de ~ 300 signes
    for (const L of [120,125,128,130,132,134,136,138,140]) {
    const W = welt(), P = platte(); const tab=[];
    fusion(W, P, K, 200, L);
    const S = await laden(W, P, tab, pgBytes);
    for (let i = 0; i < 10; i++) await S.ausstandSenden();
    const e = file(P)[K];
    console.log("S3", L, JSON.stringify({ en_file: !!e, geparkt: e && e.geparkt && e.geparkt.ursache, fusionen: P.ls.getItem("ausstand:fusionen"), lignes: tab.length, serveur: W.wert(K).f0.slice(0,8) })); vi.resetModules(); }
  });
  it("S4 · remplacement hors ligne : lectures/écritures du journal par sSet", async () => {
    const W = welt(), P = platte(); let lu = 0, ecrit = 0;
    const get = P.ls.getItem, set = P.ls.setItem;
    P.ls.getItem = (k) => { if (k === "ausstand:journal2") lu++; return get(k); };
    P.ls.setItem = (k, v) => { if (k === "ausstand:journal2") ecrit++; return set(k, v); };
    const S = await laden(W, P);
    W.wirf(NETZ());
    for (let i = 0; i < 50; i++) { try { await S.sSet("state:hl", { i }); } catch {} }
    console.log("S4", JSON.stringify({ sSet: 50, lu, ecrit }));
  });
  it("S5 · journal2 corrompu sans fin de ligne", async () => {
    const W = welt(), P = platte(); P.ls.setItem("ausstand:journal2", "{\"ev\":\"eingereiht\",\"key\":\"state:x\"");
    const S = await laden(W, P); W.haenge();
    void S.sSet("state:c", { x: 1 }); await new Promise((r) => setTimeout(r, 20));
    console.log("S5", JSON.stringify({ c_eingereiht: S.ausstandJournal().some((z) => z.key === "state:c" && z.ev === "eingereiht"), roh: get3(P) }));
    function get3(P) { return (P.ls.getItem("ausstand:journal2") || "").slice(0, 120); }
  });
  it("S6 · gesendet seulement en mémoire juste après l'envoi", async () => {
    const W = welt(), P = platte(); const S = await laden(W, P);
    await S.sSet("state:g", { x: 1 });
    const disque = (P.ls.getItem("ausstand:journal2") || "").split("\n").filter(Boolean).map((l) => JSON.parse(l).ev);
    console.log("S6", JSON.stringify({ disque, memoire: S.ausstandJournal().map((z) => z.ev) }));
  });
  it("S7 · m5 : nom en clair au journal", async () => {
    const W = welt(), P = platte(); const K = "state:m5";
    P.ls.setItem("ausstand:papierkorb", JSON.stringify({ [K]: [{ json: "{\"a\":1}", ts: 9, grund: "verweigert", verworfenAm: 10, verworfenGrund: "test" }] }));
    const S = await laden(W, P);
    await S.ausstandWiederherstellen(K, "Erika Mustermann");
    console.log("S7", JSON.stringify(S.ausstandJournal().find((z) => z.ev === "wiederhergestellt")));
  });
});
describe("sonde 8", () => {
  it("S8 · spur_zu_gross puis ausstandBestaetigen : regarée ?", async () => {
    const W = welt(), P = platte(); const K = "state:s8"; fusion(W, P, K, 5, 15000);
    const S = await laden(W, P);
    await S.ausstandSenden();
    const a = file(P)[K].geparkt;
    const b = S.ausstandBestaetigen(K);
    await S.ausstandSenden(); await S.ausstandSenden();
    const e = file(P)[K];
    console.log("S8", JSON.stringify({ avant: a && a.ursache, bestaetigen: b, apres: e && e.geparkt && e.geparkt.ursache, grund: e && e.grund, serveur: W.wert(K).f0.slice(0, 8), journal: S.ausstandJournal().filter((z) => z.key === K).map((z) => z.ev) }));
  });
});
