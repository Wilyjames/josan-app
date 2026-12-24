// Wily lernt, im Gespräch (A5, 24.12.2026) : was nicht verstanden wurde, wird ohne Namen gezählt ; ein zweiter Versuch, der klappt, wird zum Vorschlag. Alle Namen erfunden.
import { describe, it, expect, vi, afterEach } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import LerntFrage from "../../modules/assistent/lernt1224/LerntFrage.jsx";
import { useWilyLernt, urteil } from "../../modules/assistent/lernt1224/useWilyLernt.js";
import { lerntLaden, lerntSatz, lerntMelden, lerntPaar, lerntVergessen, lerntAn } from "../../modules/assistent/lernt1224/speicher.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const an = () => true, W = { personen: ["Max Muster"], baustellen: [], kunden: [] };
afterEach(() => { vi.unstubAllGlobals(); lerntVergessen(); schalterLeserSetzen(null); });
const DOC = { nodeType: 9, addEventListener() {}, removeEventListener() {}, visibilityState: "visible" };
function haken() { DOC.defaultView = globalThis; vi.stubGlobal("window", globalThis); vi.stubGlobal("document", DOC); vi.stubGlobal("HTMLIFrameElement", class {}); const result = { current: null }, root = createRoot({ nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: DOC, addEventListener() {}, removeEventListener() {}, textContent: "", lastChild: null }), H = ({ faden }) => { result.current = useWilyLernt({ faden, woerter: () => W, an }); return null; }; return { result, rerender: (p) => root.render(<H {...p} />), ende: () => act(async () => root.unmount()) }; }
describe("im Gespräch", () => {
  const offen = (id, text) => ({ id, text, e: { frage: null }, f: { art: "refus", saetze: [{ text: "Dazu habe ich in der App nichts gefunden.", kopf: true }] } }), gut = (id, text) => ({ id, text, e: { frage: "plan-f1" }, f: { art: "antwort", saetze: [{ text: "Max Muster arbeitet.", kopf: true }] } });
  it("das Urteil : offen, gut, oder nichts zu sagen", () => { expect(urteil(offen("a", "x"))).toBe("offen"); expect(urteil(gut("a", "x"))).toBe("gut"); expect(urteil({ f: { art: "antwort", kurz: true, saetze: [{ text: "Es ist 20:30 Uhr." }] }, e: {} })).toBeNull(); expect(urteil({ befehl: { auftrag: {}, blockiert: false, fehlt: [] } })).toBe("gut"); expect(urteil({ befehl: { auftrag: {}, blockiert: true } })).toBeNull(); expect(urteil(null)).toBeNull(); });
  it("gelernt : gelesen, eingesetzt ; gemeldet ohne Namen ; nichts von der Gesundheit ; eine Panne schweigt", async () => {
    const rpc = vi.fn(async (n) => (n === "wily_lernt_lesen" ? [{ kern: "wat is mit ⟦p1⟧ ⟦z1⟧", heisst: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?" }] : { ok: true })); await lerntLaden({ rpc, an }); await lerntLaden({ rpc, an }); expect(rpc).toHaveBeenCalledTimes(1);
    expect(lerntSatz("Wat is mit Max Muster heute?", W, { an })).toBe("Wo arbeitet Max Muster heute?"); expect(lerntSatz("Wat is mit Max Muster heute?", W, { an: () => false })).toBeNull();
    await lerntMelden("Wo steckt Max Muster grad?", W, { rpc, an }); expect(rpc).toHaveBeenLastCalledWith("wily_lernt_melden", { p_satz: "Wo steckt ⟦P1⟧ grad", p_heisst: null }); rpc.mockClear(); expect(await lerntMelden("Ist Max Muster krank geschrieben", W, { rpc, an })).toBeNull(); expect(rpc).not.toHaveBeenCalled(); expect(await lerntMelden("Wo steckt Max Muster grad?", W, { rpc: async () => { throw new Error("x"); }, an })).toBeNull();
  });
  it("« Ja, merk dir das » : für mich sofort ; wer regeln darf, für alle", async () => {
    const paar = { muster: "Wat is mit ⟦P1⟧", ziel: "Wo arbeitet ⟦P1⟧?" }, rpc = vi.fn(async () => ({ ok: true })); expect(await lerntPaar(paar, { rpc, an })).toEqual({ ok: true }); expect(rpc).toHaveBeenCalledTimes(1); expect(lerntSatz("wat is mit Max Muster", W, { an })).toBe("Wo arbeitet Max Muster?"); expect(await lerntPaar(paar, { rpc, an, regelt: true })).toEqual({ ok: true, alle: true }); expect(rpc).toHaveBeenLastCalledWith("wily_lernt_setzen", { p_kern: "wat is mit ⟦p1⟧", p_heisst: "Wo arbeitet ⟦P1⟧?", p_stand: "gelernt" });
  });
  it("nicht verstanden, anders gesagt, verstanden : Wily fragt ; eine fremde Frage danach nicht", async () => {
    const { result, rerender, ende } = haken(), a = offen("a1", "Wat is mit Max Muster morgen?"), b = gut("a2", "Wo arbeitet Max Muster morgen?");
    await act(async () => { rerender({ faden: [a] }); }); expect(result.current.paar).toBeNull(); await act(async () => { rerender({ faden: [a, b] }); }); expect(result.current.paar).toMatchObject({ erst: a.text, muster: "Wat is mit ⟦P1⟧ ⟦Z1⟧", ziel: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?", stand: "frage" });
    const html = renderToStaticMarkup(<LerntFrage paar={result.current.paar} />); expect(html).toContain("Meintest du das auch mit „Wat is mit Max Muster morgen?“?"); expect(html).toContain("Ja, merk dir das"); expect(renderToStaticMarkup(<LerntFrage paar={{ stand: "alle" }} />)).toContain("versteht Wily das bei allen"); expect(renderToStaticMarkup(<LerntFrage paar={null} />)).toBe("");
    await act(async () => { rerender({ faden: [a, b, offen("a3", "Bude dicht machen")] }); }); await act(async () => { rerender({ faden: [a, b, offen("a3", "Bude dicht machen"), gut("a4", "Welche Autos sind frei?")] }); }); expect(result.current.paar).toBeNull(); await ende();
  });
  it("Schlüssel aus : kein Aufruf", async () => { schalterLeserSetzen(() => ({})); expect(lerntAn()).toBe(false); const rpc = vi.fn(); await lerntLaden({ rpc }); await lerntMelden("Wo steckt der Bus", W, { rpc }); expect(rpc).not.toHaveBeenCalled(); schalterLeserSetzen(() => ({ "josan:wily_lernt_1224": "an" })); expect(lerntAn()).toBe(true); });
});
