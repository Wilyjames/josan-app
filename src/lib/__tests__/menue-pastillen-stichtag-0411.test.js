import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zaehlerFuerMenue } from "../entscheidungen.js";

// 04.11.2026 (Inhaber : « ignorer tout ce qui était en attente … commencer à zéro » — « oui »)
// Die Pastillen der Navigation zählen erst ab dem 01.11.2026. Die Fälle bleiben im Modul.
describe("04.11 · Menü-Pastillen zählen erst ab dem 01.11.2026", () => {
  const SRC = readFileSync("src/lib/entscheidungen.js", "utf8");
  it("die Zählung der Navigation überspringt Fälle vor dem Stichtag", () => {
    expect(SRC).toMatch(/if \(abStichtag && vorStichtag\(e\.tag \|\| e\.frist\)\) continue;/);
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain("zaehlerFuerMenue(drole,menueWelt,{abStichtag:true})");
  });
  it("zaehlerFuerMenue bleibt aufrufbar (ohne Welt: nichts gezählt)", () => {
    expect(typeof zaehlerFuerMenue("master", {})).toBe("object");
  });
  it("Mitteilungen und Anträge in der Navigation : nur ab dem Stichtag", () => {
    const APP = readFileSync("src/legacy/App.jsx", "utf8");
    expect(APP).toContain("&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length;");
    expect(APP).toContain("&&seesAntrag(a)&&!vorStichtag(a.createdAt)).length;");
  });
});
