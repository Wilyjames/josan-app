// ============================================================
//  r363.8 · TEMPO-ARCH (Deploy-Messung r363.7.1, 01.11.2026) — DIAGNOSE
//  ÖFFNEN LIEST KEINEN `file:*`-INHALT.
//
//  BEFUND (Prod, master, warm) : Diagnose öffnen = 14,9 MB in 79 Requests,
//  `file:*`-Blobs bis 2,2 MB. Leser : die Datei-Integrität der SystemLupe
//  (`fileindexZeilenPruefen`), die jede Datei ganz liest, nur um `data` zu
//  sehen.
//
//  ① SystemLupe öffnen (Effekte laufen) : KEIN GET eines vorhandenen
//     `file:*`, 0 Octets Datei-Inhalt — vorher rot, nachher grün ;
//  ② dasselbe Urteil wie die volle Prüfung : Zeilen, Dateien, tote Zeile,
//     doppelte Zeile — nur über die Köpfe (app_state_datei_meta) ;
//  ③ Köpfe nicht verfügbar : nichts geladen, « nicht geprüft » (kein
//     « stimmt », keine erfundene tote Zeile) ;
//  ④ der Klick « Dateiinhalte vollständig prüfen » bleibt : die volle
//     Prüfung liest die Inhalte wie bisher ;
//  ⑤ Demo / Einzelplatz : der alte Weg, unverändert.
//
//  Alle Fixtures sind erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Effekte laufen beim statischen Rendern sofort : so ruft der Bank genau,
// was das Öffnen der Ansicht ruft.
vi.mock("react", async (orig) => {
  const echt = await orig();
  const useEffect = (fn) => { try { fn(); } catch { /* ein Effekt, der fällt, fällt auch im Browser */ } };
  return { ...echt, default: { ...echt.default, useEffect }, useEffect };
});

vi.setConfig({ testTimeout: 120000 });   // die Maschine ist unter Last : das erste Rendern lädt viele Module
const GROSS = "data:application/pdf;base64," + "A".repeat(200000);
let alterWindow, alterLocal, daten, aufrufe, metaKaputt;
const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 1 });
const dateiGets = () => aufrufe.filter((a) => a.art === "get" && a.key.startsWith("file:"));
const dateiBytes = () => dateiGets().reduce((s, a) => s + a.bytes, 0);

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); aufrufe = []; metaKaputt = false;
  const lokal = new Map();
  globalThis.localStorage = {
    get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const storage = {
    async get(key) {
      const r = daten.get(key);
      aufrufe.push({ art: "get", key, bytes: r ? r.value.length : 0 });
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value) { daten.set(key, { value, version: 2 }); return { version: 2 }; },
    async dateiMeta(keys) {
      aufrufe.push({ art: "meta", key: keys.join(","), bytes: 0 });
      if (metaKaputt) throw Object.assign(new Error("function app_state_datei_meta does not exist"), { code: "PGRST202", status: 404 });
      return keys.filter((k) => daten.has(k)).map((k) => {
        const w = JSON.parse(daten.get(k).value);
        return { key: k, name: w.name ?? null, typ: w.type ?? null, groesse: typeof w.data === "string" ? w.data.length : null, sha256: null };
      });
    },
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true }, localStorage: globalThis.localStorage };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

/** Index : a, b, a (doppelt), c (Datei fehlt), d (Datei ohne data), e (data leer : R71 M4). */
function saat() {
  serveur("state:fileindex", ["f-a", { id: "f-b", name: "b.png" }, "f-a", "f-c", "f-d", "f-e"]);
  serveur("file:f-a", { name: "a.pdf", type: "application/pdf", data: GROSS });
  serveur("file:f-b", { name: "b.png", type: "image/png", data: GROSS });
  serveur("file:f-d", { name: "d.pdf", type: "application/pdf" });
  serveur("file:f-e", { name: "e.pdf", type: "application/pdf", data: "" });   // groesse 0 = keine Datei, wie `!!f.data`
}
async function frisch({ demo = false } = {}) {
  vi.resetModules();
  const storage = await import("../../../lib/storage.js");
  storage.setDemo(demo);
  return storage;
}
const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };

describe("r363.8 TEMPO-ARCH · Diagnose öffnen", () => {
  it("① SystemLupe öffnen : kein GET eines vorhandenen file:*, 0 Octets Datei-Inhalt", async () => {
    saat();
    await frisch();
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: SystemLupe } = await import("../components/SystemLupe.jsx");
    aufrufe = [];
    renderToStaticMarkup(createElement(SystemLupe, { schnappschuss: null }));
    await ruhe();
    globalThis.process.stdout.write("[r3638-tempo-diagnose ①] Aufrufe " + aufrufe.length + ", file:*-GETs " + dateiGets().length
      + ", Datei-Octets " + dateiBytes() + "\n");
    expect(aufrufe.some((a) => a.key === "state:fileindex"), "die Prüfung lief beim Öffnen").toBe(true);
    const vorhanden = dateiGets().filter((a) => a.bytes > 0).map((a) => a.key);
    expect(vorhanden, "beim Öffnen gelesene Datei-Inhalte").toEqual([]);
    expect(dateiBytes()).toBe(0);
  });

  it("② dasselbe Urteil wie die volle Prüfung, nur über die Köpfe", async () => {
    saat();
    await frisch();
    const FI = await import("../../../lib/fileindex.js");
    const voll = await FI.fileindexZeilenPruefen();
    aufrufe = [];
    const k = await FI.fileindexKoepfePruefen();
    expect(dateiBytes()).toBe(0);
    for (const f of ["zeilen", "eindeutig", "dateien", "zeilenOhneDatei", "dateienOhneZeile", "doppelt", "stimmt", "text", "geprueft"]) {
      expect(k[f], f).toEqual(voll[f]);
    }
    expect(k.zeilenOhneDatei.sort()).toEqual(["f-c", "f-d", "f-e"]);
    expect(k.doppelt).toEqual(["f-a"]);
    expect(k.bytes).toBe(2 * GROSS.length);
  });

  it("③ Köpfe nicht verfügbar : nichts geladen, « nicht geprüft », keine erfundene tote Zeile", async () => {
    saat(); metaKaputt = true;
    await frisch();
    const FI = await import("../../../lib/fileindex.js");
    aufrufe = [];
    const k = await FI.fileindexKoepfePruefen();
    expect(dateiGets()).toEqual([]);
    expect(k.ungeprueft).toBe(true);
    expect(k.stimmt).toBeNull();
    expect(k.dateien).toBeNull();
    expect(k.zeilenOhneDatei).toEqual([]);
    expect(k.doppelt).toEqual(["f-a"]);
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { DateiIntegritaet } = await import("../components/SystemLupe.jsx");
    const html = renderToStaticMarkup(createElement(DateiIntegritaet, { befund: k }));
    expect(html).toContain("nicht geprüft");
    expect(html).not.toContain("Index stimmt");
    expect(html).not.toContain("Tote Zeilen");
  });

  it("④ der Klick bleibt : die volle Prüfung liest die Inhalte wie bisher, die Ansicht bietet sie an", async () => {
    saat();
    await frisch();
    const FI = await import("../../../lib/fileindex.js");
    aufrufe = [];
    const voll = await FI.fileindexZeilenPruefen();
    expect(dateiGets().map((a) => a.key)).toEqual(expect.arrayContaining(["file:f-a", "file:f-b", "file:f-c", "file:f-d"]));
    expect(voll.dateien).toBe(2);
    const quelle = readFileSync(fileURLToPath(new URL("../components/SystemLupe.jsx", import.meta.url)), "utf8");
    expect(quelle).toMatch(/fileindexKoepfePruefen\(\)\.then/);
    expect(quelle).toMatch(/onClick=\{inhaltePruefen\}/);
    expect(quelle).toMatch(/const inhaltePruefen = \(\) => \{[\s\S]{0,120}fileindexZeilenPruefen\(\)/);
  });

  it("⑤ Demo : der alte Weg, unverändert", async () => {
    await frisch({ demo: true });
    const storage = await import("../../../lib/storage.js");
    await storage.sSet("state:fileindex", ["f-x", "f-y"]);
    await storage.sSet("file:f-x", { name: "x.png", data: "data:image/png;base64,AAAA" });
    const FI = await import("../../../lib/fileindex.js");
    aufrufe = [];
    const k = await FI.fileindexKoepfePruefen();
    expect(k.quelle).toBe("inhalte");
    expect(k.zeilenOhneDatei).toEqual(["f-y"]);
    expect(aufrufe.filter((a) => a.art === "meta")).toEqual([]);
  });
});
