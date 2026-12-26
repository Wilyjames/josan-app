// FONCTIONS-1 26.12.2026 (josan:wily_satzleser_1226) : der Satzleser, sein Lager, und der Weg zurück. Alle Namen erfunden. Wie gut er liest, misst Z0, nicht dieser Test.
import { describe, it, expect, vi, beforeEach } from "vitest"; import fs from "node:fs"; import path from "node:path"; import { webcrypto } from "node:crypto";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
import * as leser from "../../lib/assistent/trainiert/leser1225.js"; import { LISTE } from "../../lib/assistent/trainiert/satzleser-liste1226.js"; import { satzlager, grund, ohneNamen } from "../../lib/assistent/trainiert/satzleser1226.js";
const W = { personen: ["Bruno Entwurf", "Piet Muster"], baustellen: ["Modellingen Hbf"], kunden: [] }, ORT = path.resolve("public");
function geraet({ wasm = WebAssembly, kaputt = false, sparen = false } = {}) {
  const da = new Map(), geholt = []; const lager = { match: async (u) => (da.has(u) ? new Response(da.get(u)) : undefined), put: async (u, r) => { da.set(u, await r.arrayBuffer()); }, keys: async () => [...da.keys()].map((url) => ({ url })), delete: async (k) => da.delete(k.url) };
  return { da, geholt, location: { href: "https://app.test/" }, WebAssembly: wasm, caches: { open: async () => lager }, crypto: webcrypto, Response, navigator: { connection: { saveData: sparen } }, setTimeout: (f) => setTimeout(f, 0),
    fetch: async (u) => { geholt.push(u); const b = fs.readFileSync(path.join(ORT, new URL(u).pathname)); if (kaputt) b[9] ^= 1; return new Response(b); } };
}
const ALT = { ...WebAssembly, validate: () => false, instantiate: WebAssembly.instantiate };
beforeEach(async () => { leser.satzleserSetzen(null); vi.resetModules(); for (const k of Object.keys(K)) delete K[k]; await leser.laden(); });
describe("der Satzleser", () => {
  it("höchstens 10 MB, und die Dateien stimmen mit der Liste", () => { const S = [LISTE.motor, ...LISTE.teile]; expect(S.reduce((n, s) => n + s.bytes, 0)).toBeLessThan(1e7); for (const s of S) expect(fs.statSync(path.join(ORT, LISTE.basis, s.datei)).size).toBe(s.bytes); });
  it("Namen des Hauses kommen nie hinein", () => { expect(ohneNamen("Hat Bruno Entwurf am Montag frei?", W)).toBe("Hat Dario am Montag frei?"); expect(ohneNamen("Brunos Stunden in Modellingen, und Piet", W)).toBe("Dario Stunden in Testdorf, und Dario"); expect(ohneNamen("Wer fehlt?", null)).toBe("Wer fehlt?"); });
  it("lädt einmal, bleibt auf dem Gerät, liest sinnvoll und schnell", async () => {
    const w = geraet(), S = await satzlager(w).holen(), n = w.geholt.length; expect(n).toBe(LISTE.teile.length + 1); await satzlager(w).holen(); expect(w.geholt.length).toBe(n);
    leser.satzleserSetzen(S); const eins = (s, drole = "chefin") => leser.klassen(s, { drole, woerter: W })[0].id;
    expect(eins("wer hat morgen urlaub")).toMatch(/-f\d+$/); expect(eins("trag bruno bis freitag krank ein")).toBe("g:krank_eintragen"); expect(eins("wo muss ich morgen hin", null)).toMatch(/^(?:ma[-_]|wetter)/);
    const l = leser.klassen("wer hat morgen urlaub", { drole: "chefin", woerter: W }); expect(l.reduce((a, x) => a + x.sicher, 0)).toBeLessThanOrEqual(1.0001); expect(leser.trainiert("trag bruno bis freitag krank ein", { drole: "chefin", woerter: W })[0]).toMatchObject({ id: "g:krank_eintragen", ruf: expect.stringMatching(/^⇢g:krank_eintragen /) });
    expect(() => leser.klassen("wort ".repeat(200), { drole: "chefin" })).not.toThrow(); expect(leser.klassen("", { drole: "chefin" }).length).toBeGreaterThanOrEqual(0);
  });
  it("ein beschädigtes Stück gilt nicht", async () => { const w = geraet({ kaputt: true }); await expect(satzlager(w).holen()).rejects.toThrow(); expect(w.da.size).toBe(0); });
  it("ein altes Gerät lädt nichts", async () => { const w = geraet({ wasm: ALT }); expect(grund(w)).toBe("browser"); expect((await satzlager(w).stand()).kann).toBe(false); expect(w.geholt).toEqual([]); });
});
describe("der Weg in der App", () => {
  const weg = async (w) => { const m = await import("../../modules/assistent/trainiert1225.js"), gesetzt = []; const r = await m.satzleserHolen({ satzleserSetzen: (s) => gesetzt.push(s) }, { w, nach: 0 }); return { r, gesetzt }; };
  it("Schlüssel aus : nichts geladen", async () => { const w = geraet(), { gesetzt } = await weg(w); expect(gesetzt).toEqual([]); expect(w.geholt).toEqual([]); });
  it("an : er kommt ; altes Gerät oder « Daten sparen » : der Leser von heute bleibt", async () => {
    K["josan:wily_satzleser_1226"] = "an"; expect((await weg(geraet())).gesetzt.length).toBe(1); vi.resetModules(); const a = geraet({ wasm: ALT }); expect((await weg(a)).gesetzt).toEqual([]); expect(a.geholt).toEqual([]); vi.resetModules(); const b = geraet({ sparen: true }); expect((await weg(b)).gesetzt).toEqual([]); expect(b.geholt).toEqual([]);
  });
  it("bricht er beim Lesen, liest sofort wieder der Leser von heute", () => { const s = "wer hat morgen urlaub", vorher = leser.klassen(s, { drole: "chefin" })[0].id; leser.satzleserSetzen({ klassen: () => { throw new Error("weg"); }, id: [], satz: [] }); expect(leser.klassen(s, { drole: "chefin" })[0].id).toBe(vorher); });
});
