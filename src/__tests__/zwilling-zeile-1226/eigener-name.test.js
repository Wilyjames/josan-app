// MA-TELEFON 26.12.2026 — `.zn-zeile` und `.zn-block` gehören dem Zwilling. Ein zweites Blatt mit einer nackten Regel gleichen Namens nahm seinen Zeilen Rand und Raster (« Was jetzt bei dir liegt »).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve(__dirname, "../..");
const blaetter = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "node_modules" ? [] : blaetter(path.join(d, e.name))) : e.name.endsWith(".css") ? [path.join(d, e.name)] : []));
/** Nackt : die Regel beginnt mit der Klasse und hat keinen eigenen Rahmen davor. */
const nackt = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(?:^|[{};,])\s*(\.zn-(?:zeile|block))(?![\w-])[^,{}]*(?=[,{])/g)].map((m) => m[1]);

describe("Die Zeile des Zwillings hat einen Besitzer", () => {
  it("der Leser erkennt eine nackte Regel und lässt eine gerahmte in Ruhe", () => {
    expect(nackt("/* .zn-zeile{} */ .zn-zeile > div { flex: 1 }")).toEqual([".zn-zeile"]);
    expect(nackt("@media (max-width: 640px) { .zn-zeile button { min-height: 44px } }")).toEqual([".zn-zeile"]);
    expect(nackt(".wpl:not(#_) .jah .zn-zeile{margin:0}")).toEqual([]);
    expect(nackt(".wpl :is(.a,.zn-zeile-text){margin:0}")).toEqual([]);
  });
  it("nur zwillingNeu und seine Hülle smart/schirm1225.css stellen sie ohne eigenen Rahmen ein", () => {
    const fremd = blaetter(SRC).filter((f) => nackt(fs.readFileSync(f, "utf8")).length).map((f) => path.relative(SRC, f).split(path.sep).join("/")).filter((f) => !f.startsWith("modules/zwillingNeu/") && f !== "modules/smart/schirm1225.css");
    expect(fremd).toEqual([]);
  });
});

describe("Die Karte « Ersatzplan » (.zes, fest unten rechts) und die Einstellungen auf einer Seite", () => {
  it("teilen keinen Klassennamen mehr, den beide nackt einstellen", () => {
    const namen = (f) => new Set([...fs.readFileSync(path.join(SRC, f), "utf8").matchAll(/^\.(zes[\w-]*)(?=[\s{:])|`\.(zes[\w-]*)(?=[\s{:])/gm)].map((m) => m[1] || m[2]));
    const karte = namen("modules/zwillingNacht/Sofort.jsx"), seite = namen("modules/zwillingRegler/eineSeite/EineSeite.jsx");
    expect(karte.has("zes")).toBe(true); expect(seite.has("zes-seite")).toBe(true);
    expect([...seite].filter((n) => karte.has(n))).toEqual([]);
  });
});
