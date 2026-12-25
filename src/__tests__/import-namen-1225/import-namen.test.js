// LOTS-RESTES · 25.12.2026 — un nom pris par import() doit exister dans l'app construite (« Plan als PDF » de Wily était « undefined » après le découpage d'App.jsx).
//  ① les formes que la garde lit ; ② ce qu'elle laisse passer ; ③ le plugin arrête le build ; ④ il est posé, en dernier.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { erwartet, importNamenPlugin } from "../../../scripts/lib/import-namen-1225.mjs";

const n = (code) => erwartet(code).map((x) => `${x.quelle}#${x.name}`);
describe("① les formes lues", () => {
  it.each([
    ["déstructuré", 'async () => { const { A, B: b } = await import("./x.js"); A(b); }', ["./x.js#A", "./x.js#B"]],
    ["pris sur place", 'async () => (await import("./x.js")).A()', ["./x.js#A"]],
    [".then déstructuré", 'import("./x.js").then(({ A }) => A())', ["./x.js#A"]],
    [".then avec un nom", 'import("./x.js").then((m) => ({ default: m.A }))', ["./x.js#A"]],
    ["le module gardé", 'async () => { const m = await import("./x.js"); if (1) m.A(); }', ["./x.js#A"]],
    ["Promise.all attendu", 'async () => { const [{ A }, m] = await Promise.all([import("./x.js"), import("./y.js")]); m.B(A); }', ["./x.js#A", "./y.js#B"]],
    ["Promise.all puis .then", 'Promise.all([import("./x.js"), import("./y.js")]).then(([{ A }, m]) => m.B(A))', ["./x.js#A", "./y.js#B"]],
    ["avec un repli de panne", 'async () => { const { A } = await import("./x.js").catch(() => ({})); A(); }', ["./x.js#A"]],
    ["un écran chargé plus tard", 'const E = faul(() => import("./E.jsx"), { warte });', ["./E.jsx#default"]],
    ["ce que Vite pose autour", 'async () => { const { A } = await __vitePreload(() => import("./x.js"), []); A(); }', ["./x.js#A"]],
  ])("%s", (_, code, soll) => expect(n(code)).toEqual(soll));
});
describe("② ce que le code teste lui-même peut manquer", () => {
  it.each([
    ["valeur de repli", 'async () => { const { A = null } = await import("./x.js"); }'],
    ["testé avant l'emploi", 'async () => { const m = await import("./x.js"); if (m.A) m.A(); }'],
    ["et logique", 'import("./x.js").then((m) => m.A && m.A())'],
    ["typeof", 'import("./x.js").then((m) => { if (typeof m.A === "function") m.A(); })'],
    ["appel facultatif", 'import("./x.js").then((m) => m.A?.())'],
    ["le même nom redéclaré plus bas", 'import("./x.js").then((m) => [1].map((m) => m.A))'],
    ["une adresse calculée", 'async () => { const { A } = await import(weg); }'],
  ])("%s", (_, code) => expect(n(code)).toEqual([]));
});
describe("③ le build s'arrête", () => {
  const lauf = async (exporte, code = 'async () => { const { Druck } = await import("../App.jsx"); Druck(); }') => {
    const p = importNamenPlugin(); p.transform.handler.call({}, code, "/w/src/wily/a.js");
    await p.buildEnd.call({ resolve: async (q) => ({ id: "/w/src" + q.slice(2) }), getModuleInfo: () => ({ exports: exporte }), error: (t) => { throw new Error(t); } });
  };
  it("un nom absent : arrêt, avec les deux fichiers et le nom", async () => { await expect(lauf(["default", "I"])).rejects.toThrow(/1 nom\(s\)[\s\S]*src\/wily\/a\.js attend « Druck » de src\/App\.jsx/); });
  it("présent, ou un `export *` que l'on ne peut pas lire : rien", async () => { await lauf(["default", "Druck"]); await lauf(["*"]); });
});
it("④ la garde est posée au build, après tous les autres plugins, et elle arrête", () => {
  const z = fs.readFileSync("vite.config.js", "utf8").split("\n").filter((x) => x.includes("importNamenPlugin(")); expect(z).toHaveLength(1);
  expect(z[0]).toContain("...maLeichtPlugin(), ...startKernPlugin(), importNamenPlugin())");
  expect(importNamenPlugin()).toMatchObject({ apply: "build", enforce: "post" });
});
