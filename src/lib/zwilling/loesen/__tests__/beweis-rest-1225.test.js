// 25.12.2026 · DIE PERSON STEHT IM PLAN, ABER FAHRT ODER BETT FEHLT (ZWILLING-SMART-3). ERFUNDENE Welt.
import { describe, expect, it, vi } from "vitest";
import * as M from "../../../../modules/zwillingFolgen/ersatzLoesen.js";
import { beweisAus } from "../beweis.js";
import { lageLesen } from "../beweis-leser.js";
import { fahrtFehlt, restLage, restSatz } from "../beweis-rest.js";

const am = new Date("2026-12-28T13:05:00Z"), id = "schicht:2026-12-28:0-1", tag = "2026-12-29", aus = (rest, x = {}) => beweisAus({ ids: [id], porte: "ersatzEinsetzen", am, lagen: new Map([[id, { offen: false, eingetragen: true, ...(rest ? { rest } : {}), ...x }]]) });
const pers = (n, auto) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 1 ? { fn: "Sipo", gemeldet: n, ...(auto ? { auto: "x" } : {}) } : {})) });
const woche = (auto) => ({ tag: "28.12-03.01.27", monday: "2026-12-27T23:00:00.000Z", blocks: [{ titles: ["", "Testdorf BÜ", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => (i === 1 ? { uhrzeit: "07:00-15:00" } : {})), pers: [pers("Alba Testmann", auto), pers("Bodo Beispiel")], mat: [] }] });
const stamm = [{ id: "a1", name: "Alba Testmann" }, { id: "b1", name: "Bodo Beispiel" }], fahrten = (l) => ({ "state:fahrgemeinschaften": { fahrgemeinschaften: l }, "state:fahrgemeinschaft": { fahrten: [] }, "app:stammdaten": { mitarbeiter: stamm } }), Q = (o) => ({ lies: async (k, leer) => { if (!(k in o)) throw new Error(k); return o[k] ?? leer; } }), alba = [{ maId: "a1", name: "Alba Testmann", baustelle: "Testdorf BÜ" }];

describe("der Satz", () => {
  it("fehlt noch etwas, heißt es nicht « Gelöst » ; nicht gelesen steht als nicht gelesen da ; alles da : wie gestern", () => {
    expect(aus({ fehlt: ["Fahrt"], unklar: [] })).toMatchObject({ stand: "geprueft", satz: "Person eingeteilt · geprüft. Fahrt fehlt noch.", rest: "Person eingeteilt · geprüft. Fahrt fehlt noch." }); expect(aus({ fehlt: ["Fahrt", "Bett"], unklar: [] }).satz).toBe("Person eingeteilt · geprüft. Fahrt und Bett fehlen noch.");
    expect(aus({ fehlt: ["Bett"], unklar: ["Fahrt"] }).satz).toBe("Person eingeteilt · geprüft. Bett fehlt noch. Fahrt nicht gelesen."); expect(aus({ fehlt: [], unklar: [] }).satz).toBe("Gelöst um 14:05 · geprüft"); expect(aus(null)).not.toHaveProperty("rest"); expect(aus({ fehlt: ["Fahrt"], unklar: [] }, { offen: true, grund: "Hier fehlt noch jemand." }).satz).toBe("Noch offen: Hier fehlt noch jemand."); expect(restSatz()).toBe("");
  });
});
describe("die Fahrt, mit der Regel des Hauses", () => {
  const f = (l, auto, wen = alba) => fahrtFehlt(wen, tag, [woche(auto)], Q(fahrten(l))), fg = (x) => ({ id: "f1", datum: tag, baustelle: "Testdorf BÜ", status: "Bestätigt", fahrer: { maId: "b1" }, mitfahrer: [{ maId: "a1" }], ...x });
  it("keine Fahrt : fehlt ; eingetragen oder « Auto » im Plan : da ; nur ein Vorschlag, ein anderer Tag : fehlt", async () => {
    expect(await f([])).toBe(true); expect(await f([fg()])).toBe(false); expect(await f([], true)).toBe(false); expect(await f([fg({ status: "Vorgeschlagen" })])).toBe(true); expect(await f([fg({ datum: "2026-12-30" })])).toBe(true);
  });
});
describe("im Leser", () => {
  const los = async (ding, { fahrtFehlt: ff = async () => true, bettFehlt: bf = async () => false } = {}) => { const w = woche(), q = { ...Q({ ...fahrten([]), "state:antraege": [], "state:conf": {}, "state:conf2": {}, "state:wa": {} }), jetzt: () => am, wochen: async () => [w], stand: async () => ({ weeks: [w], sd: { mitarbeiter: stamm } }), motor: async () => ({ ...M, ersatzWege: async () => ({ je: { [id]: { wege: [], grund: M.SCHON } } }) }), fahrtFehlt: ff, bettFehlt: bf }; return (await lageLesen("person", [ding], q)).get(id); };
  it("gefragt wird nur, wen der Druck eingesetzt hat, und nur nach dem Druck", async () => {
    const ff = vi.fn(async () => true); expect((await los({ id, leute: ["Alba Testmann"] }, { fahrtFehlt: ff })).rest).toEqual({ fehlt: ["Fahrt"], unklar: [] }); expect(ff.mock.calls[0].slice(0, 2)).toEqual([[expect.objectContaining({ maId: "a1", name: "Alba Testmann" })], tag]); expect(await los({ id }, { fahrtFehlt: ff })).not.toHaveProperty("rest"); expect(ff).toHaveBeenCalledTimes(1);
  });
  it("eine gefallene Lesung ist nie « nichts fehlt » ; ohne Nummer kein Urteil", async () => {
    expect((await los({ id, leute: ["Alba Testmann"] }, { bettFehlt: async () => { throw new Error("weg"); } })).rest).toEqual({ fehlt: ["Fahrt"], unklar: ["Bett"] }); expect(await restLage({ leute: [{ name: "Wer Auch Immer" }], tag, weeks: [], stamm }, {})).toBe(null);
  });
});
