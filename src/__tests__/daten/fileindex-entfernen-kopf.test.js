// ============================================================
//  30.10.2026 · K1-KLEIN — `dateiEntfernen` LIEST DAS BINÄR NICHT MEHR.
//
//  BEFUND (Nachgang zu `fix/fileindex-bereinigen`, RENDU #43 6533612503) :
//  `dateiEntfernen` las vor dem Löschen jedes Binär GANZ (`sGet("file:"+id)`,
//  bis 3,4 Mo), nur um `datei: true|false` zu melden. « Woche freigeben »
//  löscht viele Dateien : je Datei ein voller Lesezugriff.
//
//  DIE ÄNDERUNG : dieselbe Kopf-Lesung wie `saveFile` (W2 P09) — `sKopf`
//  sagt « hier liegt ein Wert » in ein paar Bytes. Derselbe Rückfall : ohne
//  Kopf (Demo, Einzelplatz, altes Hôte, Lesung gefallen) die ganze Lesung wie
//  vorher. Verhalten sonst gleich : Binär auf null, Zeile SERIELL aus dem Index.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

function stubLocalStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}

/** Ein Team-Magasin im Speicher, das jede Lesung zählt (der Spion auf `sGet`). */
function teamWelt({ mitKopf = true } = {}) {
  const lager = new Map();
  const n = { get: [], kopf: [] };
  const zeile = (k) => lager.get(k) || null;
  const st = {
    kontoId() { return null; },
    async get(k) { n.get.push(k); const z = zeile(k); return z ? { value: z.value, version: z.version, da: true } : null; },
    async set(k, v) { const z = zeile(k); const version = (z ? z.version : 0) + 1; lager.set(k, { value: v, version }); return { version }; },
    subscribe() { return () => {}; },
  };
  if (mitKopf) {
    st.kopf = async (k) => { n.kopf.push(k); const z = zeile(k); return z && z.value != null && z.value !== "null" ? { version: z.version, da: true } : { version: null, da: false }; };
  }
  const wert = (k) => { const z = zeile(k); return z && z.value != null ? JSON.parse(z.value) : null; };
  return { st, n, lager, wert };
}

let welt;
async function aufbauen(opts) {
  welt = teamWelt(opts);
  vi.stubGlobal("window", { storage: welt.st });
  vi.stubGlobal("localStorage", stubLocalStorage());
  vi.resetModules();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  return { S, F: await import("../../lib/files.js"), FI: await import("../../lib/fileindex.js") };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const DATEI = (i) => ({ name: "p" + i + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,QQ" + i });
const binaerGelesen = () => welt.n.get.filter((k) => k.startsWith("file:")).length;

describe("dateiEntfernen : Kopf-Lesung statt ganzer Lesung", () => {
  it("das Binär wird beim Entfernen NICHT gelesen ; Binär null, Zeile weg, Index stimmt", async () => {
    const { F, FI } = await aufbauen();
    await F.saveFile("a", DATEI(1)); await F.saveFile("b", DATEI(2));
    welt.n.get.length = 0;
    const r = await F.dateiEntfernen("a");
    expect(binaerGelesen(), "das Binär wurde ganz gelesen").toBe(0);
    expect(welt.n.kopf).toContain("file:a");
    expect(r).toEqual({ datei: true, zeile: true });
    expect(welt.wert("file:a")).toBe(null);
    expect(welt.wert("state:fileindex")).toEqual(["b"]);
    expect((await FI.fileindexZeilenPruefen()).stimmt).toBe(true);
  });

  it("eine Datei, die es nicht gibt : `datei: false`, ohne Lesung", async () => {
    const { F } = await aufbauen();
    await F.saveFile("b", DATEI(2));
    welt.n.get.length = 0;
    expect(await F.dateiEntfernen("fehlt")).toEqual({ datei: false, zeile: false });
    expect(binaerGelesen()).toBe(0);
  });

  it("100 parallele Löschungen : kein Binär gelesen, Index leer und konsistent", async () => {
    const { F, FI } = await aufbauen();
    await Promise.all(Array.from({ length: 100 }, (_, i) => F.saveFile("alt" + i, DATEI(i))));
    expect(welt.wert("state:fileindex")).toHaveLength(100);
    welt.n.get.length = 0;
    const r = await Promise.all(Array.from({ length: 100 }, (_, i) => F.dateiEntfernen("alt" + i)));
    expect(binaerGelesen()).toBe(0);
    expect(r.every((x) => x.datei && x.zeile)).toBe(true);
    expect(welt.wert("state:fileindex")).toEqual([]);
    for (let i = 0; i < 100; i++) expect(welt.wert("file:alt" + i)).toBe(null);
    const befund = await FI.fileindexZeilenPruefen();
    expect(befund.stimmt, befund.text).toBe(true);
  });

  it("ohne `kopf` (altes Hôte) : derselbe Rückfall wie `saveFile`, die ganze Lesung wie vorher", async () => {
    const { F } = await aufbauen({ mitKopf: false });
    await F.saveFile("c", DATEI(3));
    welt.n.get.length = 0;
    expect(await F.dateiEntfernen("c")).toEqual({ datei: true, zeile: true });
    expect(welt.n.get.filter((k) => k === "file:c")).toHaveLength(1);
    expect(welt.wert("file:c")).toBe(null);
  });
});
