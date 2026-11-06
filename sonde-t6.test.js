// Sondes de la relecture adverse du tour 6 (H2-bis, 8587f0f62). Non commitées sur la branche du lot.
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt, platte } from "../h2/_fusion-welt.js";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
async function laden(W, P, konto = "konto-a", tab = []) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  if (konto !== undefined) W.teamSpeicher.kontoId = typeof konto === "function" ? konto : () => konto;
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { if (JSON.stringify(z.details ?? null).length > 65536) throw new Error("zu groß"); tab.push(z); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
const F = (n, c, len = 0) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["f" + i, c + i + "-".repeat(len)]));
function setup(W, P, K) {
  W.legeAn(K, F(5, "ALT-", 15000), 1000); W.fremdSchreibt(K, F(5, "KOLLEGE-", 15000), 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(F(5, "MEINS-", 15000)), ts: 5000, grund: "netz", erw: { da: true, v: 1 }, konto: "konto-a" } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(F(5, "ALT-", 15000)) }));
  P.voll("ausstand:ueberschrieben");
}
function dom({ blobWirft = false, urlWirft = false } = {}) {
  const klicks = [];
  if (blobWirft) vi.stubGlobal("Blob", function () { throw new Error("Blob refusé"); });
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => { if (urlWirft) throw new Error("URL refusée"); return "blob:x"; });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  vi.stubGlobal("document", { createElement: () => { const a = { click() { klicks.push(a.download); }, remove() {} }; return a; }, body: { appendChild() {} } });
  return klicks;
}
// La poignée du tiroir, telle qu'écrite dans App.jsx:3945 (texte extrait, import() remplacé par une doublure)
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const L3945 = APP[3944];
const roh = /onClick=\{\(\)=>\{(import\("\.\.\/lib\/ausstandDatei\.js"\)[\s\S]*?)\}\}>\{tt\("Meine Version als Datei sichern"\)\}/.exec(L3945);
function tiroir(imp, verwerfen) {
  const corps = roh[1].replace('import("../lib/ausstandDatei.js")', "imp()");
  return new Function("imp", "verwerfen", "x", "console", "return " + corps)(imp, verwerfen, { key: "state:t" }, { warn: () => {} });
}

describe("T6-S1 · dateiSichern (src/lib/ausstandDatei.js)", () => {
  it("a · Blob refusé → false, aucun clic", async () => {
    const W = welt(), P = platte(); const K = "state:s1a"; setup(W, P, K); const S = await laden(W, P);
    await S.ausstandSenden(); expect(file(P)[K].geparkt.ursache).toBe("spur_zu_gross");
    const k = dom({ blobWirft: true }); const D = await import("../../lib/ausstandDatei.js");
    expect(D.dateiSichern(K)).toBe(false); expect(k).toEqual([]);
  });
  it("b · createObjectURL refusé → false", async () => {
    const W = welt(), P = platte(); const K = "state:s1b"; setup(W, P, K); const S = await laden(W, P);
    await S.ausstandSenden(); const k = dom({ urlWirft: true }); const D = await import("../../lib/ausstandDatei.js");
    expect(D.dateiSichern(K)).toBe(false); expect(k).toEqual([]);
  });
  it("c · compte inconnu (null, \"\", kontoId qui jette) → false, aucun Blob", async () => {
    for (const konto of [null, "", () => { throw new Error("x"); }]) {
      const W = welt(), P = platte(); const K = "state:s1c"; setup(W, P, K); const S = await laden(W, P, konto);
      const k = dom(); const D = await import("../../lib/ausstandDatei.js");
      expect(S.ausstandAlsDatei(K).ok).toBe(false); expect(D.dateiSichern(K)).toBe(false); expect(k).toEqual([]);
    }
  });
  it("d · autre compte → false ; entrée sans marque de compte, compte connu → exportée (legacy)", async () => {
    const W = welt(), P = platte(); const K = "state:s1d"; const S = await laden(W, P, "konto-a");
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":1}", ts: 9, grund: "kollision" } }));
    expect(S.ausstandAlsDatei(K).ok).toBe(true);
    const W2 = welt(), P2 = platte(); const S2 = await laden(W2, P2, "konto-a");
    P2.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":1}", ts: 9, grund: "kollision", konto: "konto-b" } }));
    expect(S2.ausstandAlsDatei(K).ok).toBe(false);
  });
  it("e · cas nominal : true, un clic, nom haché, MA valeur entière", async () => {
    const W = welt(), P = platte(); const K = "state:s1e"; setup(W, P, K); const S = await laden(W, P);
    await S.ausstandSenden(); const k = dom(); const D = await import("../../lib/ausstandDatei.js");
    expect(D.dateiSichern(K)).toBe(true); expect(k).toHaveLength(1); expect(k[0]).toMatch(/^meine-version-[0-9a-f]{8}-5000\.json$/);
  });
});

describe("T6-S2 · le bouton fichier du tiroir (App.jsx:3945, texte réel)", () => {
  it("la poignée est trouvée", () => { expect(roh, L3945).toBeTruthy(); });
  it("import dynamique raté → Verwerfen NE part PAS", async () => {
    const v = vi.fn(async () => {}); await tiroir(() => Promise.reject(new Error("chunk 404")), v); expect(v).not.toHaveBeenCalled();
  });
  it("dateiSichern rend false → Verwerfen NE part PAS", async () => {
    const v = vi.fn(async () => {}); await tiroir(() => Promise.resolve({ dateiSichern: () => false }), v); expect(v).not.toHaveBeenCalled();
  });
  it("dateiSichern jette → Verwerfen NE part PAS", async () => {
    const v = vi.fn(async () => {}); await tiroir(() => Promise.resolve({ dateiSichern: () => { throw new Error("x"); } }), v); expect(v).not.toHaveBeenCalled();
  });
  it("dateiSichern rend true → Verwerfen part, une fois, sur la bonne clé", async () => {
    const v = vi.fn(async () => {}); await tiroir(() => Promise.resolve({ dateiSichern: () => true }), v); expect(v.mock.calls).toEqual([["state:t"]]);
  });
});

describe("T6-S3 · « Version des Kollegen behalten » = ausstandVerwerfen", () => {
  it("aucune écriture serveur ; ma version au Papierkorb ; Wiederherstellen la regare spur_zu_gross", async () => {
    const W = welt(), P = platte(); const K = "state:s3"; setup(W, P, K); const S = await laden(W, P);
    await S.ausstandSenden(); expect(file(P)[K].geparkt.ursache).toBe("spur_zu_gross");
    const set = vi.spyOn(W.teamSpeicher, "set");
    expect((await S.ausstandVerwerfen(K, "Version des Kollegen behalten", "x")).ok).toBe(true);
    for (let i = 0; i < 3; i++) await S.ausstandSenden(); await S.spurNachholen?.();
    expect(set).not.toHaveBeenCalled();
    expect(W.wert(K).f0.startsWith("KOLLEGE-0-")).toBe(true);
    expect(P.ls.getItem("ausstand:papierkorb")).toContain("MEINS-4");
    expect((await S.ausstandWiederherstellen(K, "x")).ok).toBe(true);
    for (let i = 0; i < 2; i++) await S.ausstandSenden();
    expect(W.wert(K).f0.startsWith("KOLLEGE-0-")).toBe(true);
    expect(file(P)[K].geparkt.ursache).toBe("spur_zu_gross");
  });
});

describe("T6-S4 · rejeu : l'entrée devient spur_zu_gross APRÈS l'envoi (seconde branche, warteschlange.js:94)", () => {
  it("dit REJEU_ZU_GROSS, et le serveur garde le collègue", async () => {
    const W = welt(), P = platte(); const K = "state:s4";
    W.legeAn(K, F(5, "ALT-", 15000), 1000); W.fremdSchreibt(K, F(5, "KOLLEGE-", 15000), 2000);
    P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(F(5, "ALT-", 15000)) })); P.voll("ausstand:ueberschrieben");
    P.ls.setItem("ausstand:papierkorb", JSON.stringify({ [K]: [{ json: JSON.stringify(F(5, "MEINS-", 15000)), ts: 5000, grund: "kollision", erw: { da: true, v: 1 }, konto: "konto-a", verworfenAm: 10, verworfenGrund: "t" }] }));
    const S = await laden(W, P); const WS = await import("../../modules/diagnose/warteschlange.js");
    const r = await WS.warteschlangeRejeu(S, K, "Diagnose");
    expect({ ok: r.ok, fehler: r.fehler, ursache: file(P)[K] && file(P)[K].geparkt && file(P)[K].geparkt.ursache })
      .toEqual({ ok: false, fehler: WS.REJEU_ZU_GROSS, ursache: "spur_zu_gross" });
    expect(W.wert(K).f0.startsWith("KOLLEGE-0-")).toBe(true);
  });
});

describe("T6-S5 · le hachage 8 (32 bits)", () => {
  const src = readFileSync(new URL("../../lib/storage.js", import.meta.url), "utf8");
  const h2bisHash = new Function(src.split("\n").find((l) => l.startsWith("function h2bisHash(t)")) + "; return h2bisHash;")();
  const h8 = (k) => h2bisHash("josan-datei:" + String(k)).slice(0, 8);
  it("une collision existe pour des clés réalistes (birthday ~ 2^16)", () => {
    const vu = new Map(); let paire = null, n = 0;
    for (let i = 0; i < 400000 && !paire; i++) { const k = "state:fiche:" + ((i * 2654435761) >>> 0).toString(36) + "." + (i % 97); const h = h8(k); n++; if (vu.has(h)) paire = [vu.get(h), k, h]; else vu.set(h, k); }
    console.log("S5 collision", JSON.stringify({ apres: n, paire }));
    expect(paire).not.toBeNull();
  });
  it("le nom se renverse par dictionnaire (pseudonyme, pas anonyme)", () => {
    const noms = Array.from({ length: 2000 }, (_, i) => "state:personalakte:mitarbeiter" + i + "@firma.de");
    const cible = noms[1234]; const h = h8(cible);
    expect(noms.filter((k) => h8(k) === h)).toEqual([cible]);
  });
});

describe("T6-S6 · le bandeau OfflineLeiste (sichernUndVerwerfen, texte réel)", () => {
  const LEISTE = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
  const m = /const sichernUndVerwerfen = async \(key\) => \{([\s\S]*?)\n  \};/.exec(LEISTE);
  const lauf = (ds, v, meld) => new Function("dateiSichern", "verwerfen", "setMeldung", "tt", "key", "return (async()=>{" + m[1] + "})()")(ds, v, meld, (s) => s, "state:o");
  it("fichier refusé → Verwerfen NE part PAS, et l'écran le dit", async () => {
    const v = vi.fn(async () => {}), meld = vi.fn(); await lauf(() => false, v, meld);
    expect(v).not.toHaveBeenCalled(); expect(meld).toHaveBeenCalledWith("Nichts wurde verworfen");
  });
  it("fichier produit → Verwerfen part", async () => {
    const v = vi.fn(async () => {}); await lauf(() => true, v, () => {}); expect(v.mock.calls).toEqual([["state:o"]]);
  });
});
