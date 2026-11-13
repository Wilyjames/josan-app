// T32 (M3.css37b, 13.11) — le kopf des Zentralen qui n'en avaient pas, sous read_from["ui:zentrale_kopf"] (standard AUS).
// ① AUS : la LN-Zentrale rend sans `mod-kopf` (aujourd'hui). ② EIN : kopf « Leistungsnachweise » + ring.
// ③ vonSatz ne dit rien quand un chiffre manque. Rouge sans le correctif (② et ③), vert avec.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

async function lade(an) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(an ? { "ui:zentrale_kopf": "an" } : {});
  return (await import("../../ln/components/LnZentrale.jsx")).default;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("T32 · Zentrale-Kopf", () => {
  it("① AUS : la LN-Zentrale sans kopf, comme aujourd'hui", async () => {
    const Z = await lade(false);
    const html = r(h(Z, { boxen: [], lnState: {} }));
    expect(html).toContain('data-anker="ln.zentrale"');
    expect(html).not.toContain("mod-kopf");
  });
  it("② EIN : kopf Ressort · Leistungsnachweise, ring « zu prüfen »", async () => {
    const Z = await lade(true);
    const html = r(h(Z, { boxen: [], lnState: {} }));
    expect(html).toContain('data-anker="ln-zentrale.kopf"');
    expect(html).toContain("Leistungsnachweise");
    expect(html).toMatch(/mod-kopf-ring[^>]*aria-label="0 zu prüfen"/);
  });
  it("③ vonSatz : « 3 von 8 erledigt », rien sans chiffre sûr", async () => {
    const { vonSatz, kennzahl, zentraleKopfAn } = await import("../zentraleKopf.js");
    expect(vonSatz(3, 8)).toBe("3 von 8 erledigt");
    expect(vonSatz(2, 5, "angenommen")).toBe("2 von 5 angenommen");
    for (const [a, b] of [[null, 8], [3, undefined], [0, 0], [9, 8], ["x", 3]]) expect(vonSatz(a, b)).toBe("");
    expect(kennzahl(undefined, "x")).toBe(null);
    expect(kennzahl(4, "offen")).toEqual({ wert: "4", label: "offen" });
    expect(typeof zentraleKopfAn()).toBe("boolean");
  });

  it("④ ZentraleKopf : AUS → rien ; EIN → kopf « Ressort » sans chiffre inventé", async () => {
    await lade(false);
    let K = (await import("../ZentraleKopf.jsx")).default;
    expect(r(h(K, { anker: "fuhrpark-zentrale", titel: "Fuhrpark" }))).toBe("");
    await lade(true);
    K = (await import("../ZentraleKopf.jsx")).default;
    const html = r(h(K, { anker: "fuhrpark-zentrale", titel: "Fuhrpark" }));
    expect(html).toContain('data-anker="fuhrpark-zentrale.kopf"');
    expect(html).toContain("Fuhrpark");
    expect(html).not.toContain("mod-kopf-satz");
    expect(html).not.toContain("mod-kopf-ring");
  });
  it.each([
    ["../../statistik/components/StatistikBereich.jsx", '<ZentraleKopf anker="controlling-zentrale" titel="Controlling" />'],
    ["../../fuhrpark/components/FuhrparkBereich.jsx", '<ZentraleKopf anker="fuhrpark-zentrale" titel="Fuhrpark" />'],
    ["../../verwaltung/components/VerwaltungBereich.jsx", '<ZentraleKopf anker="personal-zentrale" titel="Personal" />'],
    ["../../lohn/components/LohnBereich.jsx", '<ZentraleKopf anker="lohn-zentrale" titel="Lohn & Gehalt" />'],
    ["../../dokumentation/components/DokumentationBereich.jsx", '<ZentraleKopf anker="dokumentation-zentrale" titel="Dokumentation" />'],
  ])("⑤ %s porte le kopf (titre seul : aucun compte déjà affiché à reprendre)", async (f, z) => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL(f, import.meta.url), "utf8");
    expect(src.split(z).length - 1).toBe(1);
    expect(src).toMatch(/import ZentraleKopf from "\.\.\/\.\.\/gemeinsam\/ZentraleKopf\.jsx";/);
  });
});
