// A1 · 23.12.2026 — l'écran de démarrage dit ce que l'appareil garde encore.
import { describe, it, expect } from "vitest";
import { geraetHaeltText } from "../geraetHaelt1223.js";
const ablage = (o) => ({ getItem: (k) => (k in o ? (typeof o[k] === "string" ? o[k] : JSON.stringify(o[k])) : null) });
describe("geraetHaeltText", () => {
  it("rien gardé, illisible ou sans stockage : pas un mot", () => { expect(geraetHaeltText(ablage({}))).toBe(""); expect(geraetHaeltText(ablage({ "v2:planung:funkloch": "{kaputt" }))).toBe(""); expect(geraetHaeltText(null)).toBe(""); });
  it("une saisie du plan", () => { expect(geraetHaeltText(ablage({ "v2:planung:funkloch": { "a|KW|1": { tag: "KW" } } }))).toBe("Eine Eingabe ist noch nicht gespeichert und bleibt auf diesem Gerät. Sie wird gesendet, sobald der Server wieder antwortet."); });
  it("la même semaine dans les deux dépôts compte une fois ; une saisie garée n'est pas promise", () => {
    const t = geraetHaeltText(ablage({ "v2:planung:funkloch": { x: { tag: "KW" } }, "ausstand:schreiben": { "plan:week:KW": { v: 1 }, "state:ln": { v: 1 }, "state:msgs": { v: 1, geparkt: "x" } } }));
    expect(t).toMatch(/^2 Eingaben sind/);
  });
});

describe("les deux écrans de panne le disent", () => {
  it("la garde de démarrage ET « Keine Verbindung zum Server » (AuthGate) montrent la même phrase", async () => {
    const { readFileSync } = await import("node:fs"), lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
    expect(lies("lib/startWache.js")).toContain("geraetHaeltText()"); expect(lies("AuthGate.jsx")).toMatch(/nur die Verbindung fehlt[^\n]*data-testid="geraet-haelt"[^\n]*\{geraetHaeltText\(\)\}/);
  });
});
