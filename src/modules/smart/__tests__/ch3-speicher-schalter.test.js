// ============================================================
//  12.11.2026 · SMART CH3 — l'interrupteur read_from["smart.auftragsbuch_server"] côté client.
//  AUS (absent, « aus », toute autre valeur) : `geraeteSpeicher()` rend le localStorage LUI-MÊME
//  (au bit près comme avant). EIN : l'enveloppe du compte, qui garde l'appareil pour toute autre clef.
//  Et l'assistant (`AssistentFrage.jsx`) prend le même stockage que la coque.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../data/backendFlag.js", () => ({ readFromKarte: () => ({}) }));
const { geraeteSpeicher, auftragsbuchServerAn, _kontoSpeicherVergessen } = await import("../speicher.js");

function lokalSetzen() {
  const m = new Map();
  const ls = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  globalThis.localStorage = ls;
  return ls;
}

describe("CH3 · interrupteur smart.auftragsbuch_server", () => {
  beforeEach(() => { _kontoSpeicherVergessen(); });
  it("AUS : le localStorage lui-même, quelle que soit la forme de l'absence", () => {
    const ls = lokalSetzen();
    expect(geraeteSpeicher()).toBe(ls);
    for (const karte of [{}, { "smart.auftragsbuch_server": "aus" }, { "smart.auftragsbuch_server": "an" }, { "smart.auftragsbuch_server": true }]) {
      expect(auftragsbuchServerAn(karte)).toBe(false);
      expect(geraeteSpeicher({ karte })).toBe(ls);
    }
  });
  it("EIN : l'enveloppe du compte ; une autre clef va droit à l'appareil", () => {
    const ls = lokalSetzen();
    const sp = geraeteSpeicher({ karte: { "smart.auftragsbuch_server": "ein" }, jetzt: 0 });
    expect(sp).not.toBe(ls);
    expect(typeof sp.laden).toBe("function");
    sp.setItem("josan:assistent:verlauf", "[1]");
    expect(ls.getItem("josan:assistent:verlauf")).toBe("[1]");
  });
  it("sans stockage : null, comme avant (« pas lu »)", () => {
    delete globalThis.localStorage;
    expect(geraeteSpeicher({ karte: { "smart.auftragsbuch_server": "ein" } })).toBeNull();
  });
  it("l'assistant prend le stockage de la coque", () => {
    const src = readFileSync(new URL("../../assistent/components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/import \{ geraeteSpeicher \} from "\.\.\/\.\.\/smart\/speicher\.js"/);
    expect(src).not.toMatch(/function geraeteSpeicher\(/);
  });
});
