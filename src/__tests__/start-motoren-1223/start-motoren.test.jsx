// Z5 · 23.12.2026 — perf:start_motoren_1223 : les surveillants de la coque partent après l'affichage, l'un après l'autre, et aucun ne se perd.
//  ① AUS : monté au premier rendu ; ② AN : rien tant qu'une demande est en route, puis un à la fois ; ③ un serveur qui ne finit jamais : tous
//  partis dans la première minute ; ④ parti une fois, remonté tout de suite ; ⑤ quitté avant son tour : il ne part pas ; un surveillant en
//  panne ne retient pas les suivants ; ⑥ les sept de la coque y passent, et App.jsx les monte toujours.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { act, createElement as h } from "react"; import { createRoot } from "react-dom/client";
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";
import { nachAnzeige, motorEinreihen, verkehrZaehlen, _motorReiheVergessen, START_MOTOREN_SCHALTER, ERSTER_MS, NAECHSTER_MS, ALLE_MS } from "../../lib/motorReihe1223.js";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Pas de DOM dans la suite : les surveillants ne rendent rien, un conteneur vide suffit à React pour les monter et lancer leurs effets.
const leer = () => { const dok = { nodeType: 9, nodeName: "#document", addEventListener() {}, removeEventListener() {}, activeElement: null, defaultView: { HTMLIFrameElement: class {} } }; return { nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: dok, addEventListener() {}, removeEventListener() {}, firstChild: null, lastChild: null, textContent: "" }; };
const NAMEN = ["a", "b", "c", "d", "e", "f", "g"]; let da, wurzel, ort;
const bauen = () => NAMEN.map((n) => nachAnzeige(function K() { if (!da.includes(n)) da.push(n); return null; }, n));
const zeigen = async (M) => { ort = leer(); wurzel = createRoot(ort); await act(async () => wurzel.render(M.map((K, i) => h(K, { key: i })))); };
const weiter = (ms) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
beforeEach(() => { vi.stubGlobal("window", { HTMLIFrameElement: class {} }); vi.useFakeTimers(); da = []; _motorReiheVergessen(); perfStartLeserSetzen((k) => k === START_MOTOREN_SCHALTER); });
afterEach(async () => { if (wurzel) await act(async () => wurzel.unmount()); wurzel = null; _motorReiheVergessen(); perfStartLeserSetzen(null); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("perf:start_motoren_1223", () => {
  it("① AUS : tous au premier rendu, comme hier", async () => { perfStartLeserSetzen(() => false); await zeigen(bauen()); expect(da).toEqual(NAMEN); });
  it("② AN : rien pendant que l'écran lit ; ensuite un à la fois, dans l'ordre", async () => {
    let ja; const c = { rest: { fetch: () => new Promise((r) => { ja = r; }) } }; verkehrZaehlen(c); verkehrZaehlen(c); const p = c.rest.fetch("u");
    await zeigen(bauen()); expect(da).toEqual([]); await weiter(5000); expect(da).toEqual([]);
    ja("antwort"); expect(await p).toBe("antwort"); await weiter(1000); expect(da).toEqual(["a"]);
    for (let i = 2; i <= NAMEN.length; i++) { await weiter(500); expect(da.length).toBeLessThanOrEqual(i); } await weiter(6000); expect(da).toEqual(NAMEN);
  });
  it("③ un serveur qui ne finit jamais : tous partis avant la minute", async () => {
    const c = { rest: { fetch: () => new Promise(() => {}) } }; verkehrZaehlen(c); c.rest.fetch("u"); await zeigen(bauen());
    await weiter(ERSTER_MS - 500); expect(da).toEqual([]); await weiter(1500); expect(da).toEqual(["a"]);
    await weiter(ALLE_MS + 1000 - ERSTER_MS - 1000); expect(da).toEqual(NAMEN); expect(ALLE_MS).toBeLessThan(60_000); expect(ERSTER_MS + NAECHSTER_MS).toBeLessThan(ALLE_MS);
  });
  it("④ parti une fois : remonté, il est là tout de suite", async () => { const M = bauen(); await zeigen(M); await weiter(20000); expect(da).toEqual(NAMEN); await act(async () => wurzel.unmount()); da = []; await zeigen(M); expect(da).toEqual(NAMEN); });
  it("⑤ quitté avant son tour, il ne part pas ; une panne ne retient personne", async () => {
    const l = []; motorEinreihen("x", () => l.push("x"))(); motorEinreihen("y", () => { throw new Error("panne"); }); motorEinreihen("z", () => l.push("z")); await vi.advanceTimersByTimeAsync(10000); expect(l).toEqual(["z"]);
  });
  it("⑥ les sept surveillants passent par la file, sous des noms différents ; la coque les monte toujours", () => {
    const wo = { MaterialWaechter: "material", FuhrparkWaechter: "fuhrpark", KraftstoffWaechter: "kraftstoff", AbwesenheitWaechter: "abwesenheit", UebertragVerfallWaechter: "verwaltung", UnterkunftWaechter: "unterkunft", KoordinationWaechter: "koordination" }, app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    for (const [n, m] of Object.entries(wo)) { expect(fs.readFileSync(`src/modules/${m}/components/${n}.jsx`, "utf8")).toContain(`export default nachAnzeige(${n}, "${n}");`); expect(app).toContain(`<${n}`); }
  });
});
