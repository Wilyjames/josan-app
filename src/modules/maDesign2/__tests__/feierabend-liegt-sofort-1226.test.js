// Z3 · 26.12.2026 — « Feierabend », dann ist das Telefon aus (netz:nicht_warten_1226, ma:status_ehrlich) : der Status kam an, die Anwesenheit blieb auf « Vor Ort » (Bank, Panne zuhart).
import { afterEach, describe, expect, it, vi } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../antraege/statusVorlegen1226.js", async (o) => ({ ...(await o()), nichtWarten: () => an.wert }));
import { praesenz } from "../plan/planGesten.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
afterEach(() => { _readFromFuerBank({}); an.wert = true; });

const DA = { st: "vorort", ts: "2026-11-14T05:58:00.000Z" };
let nr = 0;
/** Der Server antwortet erst, wenn `antworten` gerufen wird. */
function druck(anw, antwort = { ok: true }) {
  let antworten; const wartet = new Promise((ok) => { antworten = () => ok(antwort); }), mutiereAnwesen = vi.fn(async () => {});
  const fertig = praesenz({ e: { id: `b0:t5:p${nr++}`, tag: 5, baustelle: "Musterstadt Gbf" }, s: "feierabend", week: { tag: "KW 46", monday: "2026-11-09" }, me: { id: "ma-13" }, name: "Dario Beispiel", mutiereAnwesen, toast: vi.fn(), statusMelden: () => wartet, anw });
  return { mutiereAnwesen, ende: async () => { antworten(); await fertig; } };
}
describe("Feierabend liegt sofort auf dem Gerät", () => {
  it("Ankunft bekannt : geschrieben, bevor der Server antwortet, und nur einmal", async () => {
    _readFromFuerBank({ "ma:status_ehrlich": "ein" }); const d = druck(DA);
    expect(d.mutiereAnwesen).toHaveBeenCalledTimes(1); expect(d.mutiereAnwesen.mock.calls[0][1].st).toBe("feierabend");
    await d.ende(); expect(d.mutiereAnwesen).toHaveBeenCalledTimes(1);
  });
  it("keine Ankunft bekannt : der Server entscheidet zuerst ; « erst vor Ort » schreibt nichts", async () => {
    _readFromFuerBank({ "ma:status_ehrlich": "ein" }); const d = druck(null, { ok: false, fehler: "Bitte zuerst „vor Ort“ melden." });
    expect(d.mutiereAnwesen).not.toHaveBeenCalled(); await d.ende(); expect(d.mutiereAnwesen).not.toHaveBeenCalled();
  });
  it("Schalter aus : wie vorher, erst nach der Antwort", async () => {
    an.wert = false; _readFromFuerBank({ "ma:status_ehrlich": "ein" }); const d = druck(DA);
    expect(d.mutiereAnwesen).not.toHaveBeenCalled(); await d.ende(); expect(d.mutiereAnwesen).toHaveBeenCalledTimes(1);
  });
});
