// 25.12.2026 (K7) — l'accueil du Mitarbeiter ne tire plus l'assistant (3,6 Mo) : ses portes viennent quand elles servent, et aucun « Ja » ne se perd.
import { beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../lib/zweiGeraete1224.js", () => ({ zweiGeraeteAn: () => S.an }));
import { jaGebraucht, jaDa, jaTorSteht, _jaTorVergessen, JA_WARTET } from "../../modules/assistent/jaWartenTor.js";
import { ersteGeste } from "../../lib/maStartVorladen.js";
const lager = (o = {}) => ({ get length() { return Object.keys(o).length; }, key: (i) => Object.keys(o)[i], getItem: (k) => o[k] ?? null });
const tick = () => new Promise((r) => setTimeout(r, 5));
const lies = (f) => fs.readFileSync(f, "utf8");
beforeEach(() => { _jaTorVergessen(); vi.stubGlobal("window", new EventTarget()); });

it("rien n'attend : rien ne se charge ; l'assistant arrive : une fois", async () => {
  const lade = vi.fn(); jaGebraucht(lade, lager({ "state:x": "1" })); await tick(); expect(lade).not.toHaveBeenCalled();
  jaDa(); jaDa(); await tick(); expect(lade).toHaveBeenCalledTimes(1);
});
it("un « Ja » attend sur le téléphone, ou le stockage est illisible : tout de suite", async () => {
  const a = vi.fn(), b = vi.fn(); jaGebraucht(a, lager({ [JA_WARTET + "u1"]: "[1]" })); jaGebraucht(b, { get length() { throw new Error("zu"); } }); await tick();
  expect(a).toHaveBeenCalledTimes(1); expect(b).toHaveBeenCalledTimes(1);
});
it("le chargement tombe sans réseau : il reprend au retour du réseau", async () => {
  const lade = vi.fn().mockRejectedValueOnce(new Error("Failed to fetch")).mockResolvedValue(1); jaDa(); jaGebraucht(lade, lager()); await tick(); expect(lade).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new Event("online")); await tick(); expect(lade).toHaveBeenCalledTimes(2);
});
it("l'écran fermé n'attend plus", async () => {
  const lade = vi.fn(), ab = jaGebraucht(lade, lager()); expect(jaTorSteht()).toBe(true); ab(); ab(); expect(jaTorSteht()).toBe(false); jaDa(); await tick(); expect(lade).not.toHaveBeenCalled();
});
it("un « Ja » dit pendant que les portes arrivent est gardé ; sans l'app du Mitarbeiter, rien n'est gardé", async () => {
  const m = await import("../../modules/assistent/jaWarten1224.js"); const o = {}; m.jaWarten._banc({ lager: { ...lager(o), setItem: (k, v) => { o[k] = v; }, removeItem: (k) => { delete o[k]; } }, uid: "u1", karte: async () => {}, senden: async () => { throw new TypeError("Failed to fetch"); } });
  const auftrag = { id: "a", titel: "T", schritte: [{ porte: "maVorschuss", text: "x", args: {} }] };
  m.jaHostSetzen(null); expect(await m.jaBehalten({ id: "l0", auftrag })).toBe(null);
  jaGebraucht(() => new Promise(() => {}), lager()); const p = m.jaBehalten({ id: "l1", auftrag }); await tick(); m.jaHostSetzen({ tueren: {}, akteur: { name: "Erika Muster" } });
  expect((await p).bericht[0].stand).toBe("wartet"); expect(Object.keys(o)).toEqual([JA_WARTET + "u1"]); m.jaHostSetzen(null);
});
it("le premier geste, et seulement lui", async () => {
  const f = vi.fn(); ersteGeste(window).then(f); await tick(); expect(f).not.toHaveBeenCalled(); window.dispatchEvent(new Event("pointerdown")); await tick(); expect(f).toHaveBeenCalledTimes(1); await ersteGeste(null);
});
it("l'écran monté sur chaque onglet n'importe rien de lourd", () => {
  const q = lies("src/modules/assistent/components/JaWarten1224.jsx"); expect([...q.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1])).toEqual(["react", "../jaWartenTor.js"]);
  expect(lies("src/modules/assistent/jaWartenTor.js")).not.toMatch(/^import /m); expect(lies("scripts/lib/ma-vorrat.mjs")).toContain("src/modules/assistent/jaWartenHost.js");
});
