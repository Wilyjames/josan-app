// ============================================================
//  K1-UMZUG-D6 — GREP-BANK : keine Blob-Schreibung der D6-Schlüssel an der
//  Tür vorbei. Jede Schreibstelle geht über sSet (storage.js), vor dem der
//  KERN-Haken (zeilenTuerZu) steht ; keine Datei außer supabase.js schreibt
//  app_state direkt ; die Anmeldung lädt beim Start (main.jsx) ; jede D6-
//  Domäne ist angemeldet ; Hilfen rein (planIndexAenderung, entferntEintraege).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { D6_ZIELE, D6_SCHLUESSEL, planIndexAenderung } from "../../lib/umzug/d6Ziele.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
function dateien(dir, aus = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") dateien(p, aus); }
    else if (/\.(js|jsx)$/.test(e.name)) aus.push(p);
  }
  return aus;
}
const SRC = dateien(path.join(process.cwd(), "src"));

describe("D6 · Schreibstellen", () => {
  it("app_state wird nur in supabase.js direkt geschrieben (der Speicher hinter sSet)", () => {
    const direkt = SRC.filter((p) => /from\(\s*["'`]app_state["'`]\s*\)\s*\.\s*(update|upsert|insert|delete)/.test(fs.readFileSync(p, "utf8")))
      .map((p) => path.relative(process.cwd(), p));
    expect(direkt).toEqual(direkt.filter((p) => p === "src/supabase.js"));
  });

  it("kein Modul ruft window.storage.set / setMitEntfernen mit einem D6-Schlüssel an sSet vorbei", () => {
    const funde = [];
    for (const p of SRC) {
      if (p.endsWith(path.join("lib", "storage.js"))) continue;
      const t = fs.readFileSync(p, "utf8");
      for (const m of t.matchAll(/window\.storage\.(set|setMitEntfernen|setTeil)\s*\(([^)]*)\)/g)) {
        if (D6_SCHLUESSEL.some((k) => m[2].includes(k))) funde.push(path.relative(process.cwd(), p) + " : " + m[0]);
      }
    }
    expect(funde).toEqual([]);
  });

  it("der KERN-Haken steht in sSet VOR dem Blob, und im Nachsenden", () => {
    const st = lies("src/lib/storage.js");
    const sset = st.slice(st.indexOf("export async function sSet("));
    expect(sset.indexOf("zeilenTuerZu(key)")).toBeGreaterThan(-1);
    expect(sset.indexOf("zeilenTuerZu(key)")).toBeLessThan(sset.indexOf("await window.storage.set"));
    expect(st).toMatch(/if\(zeilenTuerZu\(key\)\)\{try\{if\(await seriellSchreiben\(key,\(\)=>zeilenTuerNachsenden/);   // KERN v2c : in der Datei des Schlüssels
  });

  it("die Anmeldung lädt beim Start und meldet JEDE D6-Domäne an", async () => {
    expect(lies("src/main.jsx")).toContain('import "./lib/umzug/d6Anmelden.js";');
    const gesetzt = [];
    vi.resetModules();
    vi.doMock("../../lib/storage.js", () => ({ zeilenTuerSetzen: (t) => gesetzt.push(t), ZEILE_BLOB: Symbol("b"), ZEILE_WARTET: Symbol("w"), DEMO: false, istTeamModus: () => true }));
    await import("../../lib/umzug/d6Anmelden.js");
    const doms = [...new Set(gesetzt.map((t) => t.domaene))].sort();
    expect(doms).toEqual(Object.values(D6_ZIELE).map((z) => z.domaene).sort());
    for (const [key, z] of Object.entries(D6_ZIELE)) {
      const t = [...gesetzt].reverse().find((x) => x.domaene === z.domaene);
      expect(t.passt(key), key).toBe(true);
      expect(t.passt("demo:" + key), "demo: nie").toBe(false);
      expect(t.passt(key + "x"), "genau der Schlüssel").toBe(false);
    }
    // R14 : ein Schlüssel, den DIESES Konto « en part » gelesen hat, nie durch die Tür
    const vorher = globalThis.window;
    globalThis.window = { storage: { alsTeilGelesen: (k) => k === "state:msgs" || k === "plan:index" } };
    try {
      for (const [key, z] of Object.entries(D6_ZIELE)) {
        const t = [...gesetzt].reverse().find((x) => x.domaene === z.domaene);
        expect(t.passt(key), key + " en part").toBe(!(key === "state:msgs" || key === "plan:index"));
      }
    } finally { globalThis.window = vorher; }
    vi.doUnmock("../../lib/storage.js");
  });
});

describe("D6 · Hilfen", () => {
  it("planIndexAenderung : Mengen, null bei Reihenfolge, Dubletten, Nicht-Text", () => {
    expect(planIndexAenderung(["a", "b"], ["b", "c"])).toEqual({ hinzu: ["c"], weg: ["a"] });
    expect(planIndexAenderung(["a", "b"], ["b", "a"])).toBeNull();
    expect(planIndexAenderung(["a"], ["a", "a"])).toBeNull();
    expect(planIndexAenderung(["a"], [1])).toBeNull();
    expect(planIndexAenderung(null, ["a"])).toBeNull();
  });

  it("entferntEintraege : nur wenn ein Schlüssel der Basis fehlt", async () => {
    vi.resetModules();
    vi.doMock("../../lib/storage.js", () => ({ zeilenTuerSetzen: () => {}, ZEILE_BLOB: Symbol("b"), ZEILE_WARTET: Symbol("w"), DEMO: false, istTeamModus: () => true }));
    const { entferntEintraege, D6_LISTEN_WACHE } = await import("../../lib/umzug/d6Anmelden.js");
    expect(D6_LISTEN_WACHE).toEqual(["state:zeitbefunde"]);
    expect(entferntEintraege({ a: 1, b: 2 }, { a: 1, b: 3, c: 4 })).toBe(false);
    expect(entferntEintraege({ a: 1, b: 2 }, { a: 1 })).toBe(true);
    expect(entferntEintraege(null, {})).toBe(false);
    vi.doUnmock("../../lib/storage.js");
  });
});
