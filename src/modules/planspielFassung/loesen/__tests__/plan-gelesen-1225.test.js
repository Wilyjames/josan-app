// JUMEAU-1 (25.12.2026) · Nach einem Druck folgt die Stadt, auch wenn die Klingel der Basis schweigt. Erfundene Daten.
import { describe, it, expect, vi } from "vitest";
import { empfangNeu } from "../empfang.js";
import { planGelesen, planKeys } from "../planGelesen1225.js";
import { KANAL } from "../../../../lib/zwilling/loesen/vertrag.js";

const D = [{ id: "schicht:1-4", tag: "2026-12-25", name: "Süd" }], ja = { ok: true, getan: ["schicht:1-4"], nicht: [], text: "Eingesetzt", namen: [], zurueck: { porte: "p", args: {} } };
const ruf = async (E, d) => { const l = []; await E({ kanal: KANAL, v: 1, ursache: "person", loesung: "x", dinge: D, ...d }, (m) => l.push(m.art)); return l; };
const neu = (mehr) => { const geaendert = vi.fn(); return { geaendert, E: empfangNeu({ wer: () => ({ drole: "chefin" }), darf: () => true, warten: async () => null, ohneNetz: () => false, tun: async () => ja, zurueck: async (_z, g) => ({ ok: true, getan: g, nicht: [], text: "Zurück" }), geaendert, ...mehr }) }; };

describe("planKeys", () => {
  it("der Montag aus der Kennung, sonst der Tag ; ohne Tag keine Woche ; jede einmal", () => {
    expect(planKeys([{ id: "schicht:2026-12-21:1-4" }, { id: "schicht:1-4", tag: "2026-12-25" }, { id: "schicht:1-6", tag: "2026-12-27" }, { id: "anfrage:1" }])).toEqual(["plan:week:21.12-27.12.26"]);
    expect(planKeys([{ id: "schicht:2026-12-28:1-4" }])).toEqual(["plan:week:28.12-03.01.27"]); expect(planKeys([{ id: "schicht:1-4" }], "2026-12-25")).toEqual(["plan:week:21.12-27.12.26"]); expect(planKeys(null)).toEqual([]);
  });
  it("das Signal trägt die Wochen ; ohne Woche keines", () => { const F = new EventTarget(), da = []; F.addEventListener("josan:plan-gelesen", (e) => da.push(e.detail.keys)); planGelesen(["plan:week:a"], F); planGelesen([], F); expect(da).toEqual([["plan:week:a"]]); });
});
describe("die Post", () => {
  it("getan → die Woche klingelt ; Rückgängig → noch einmal", async () => { const { E, geaendert } = neu(); await ruf(E, { art: "loesung-tun", nr: "7" }); expect(geaendert.mock.calls).toEqual([[["plan:week:21.12-27.12.26"]]]); await ruf(E, { art: "loesung-zurueck", nr: "8", von: "7", dinge: [] }); expect(geaendert).toHaveBeenCalledTimes(2); expect(geaendert.mock.calls[1]).toEqual([["plan:week:21.12-27.12.26"]]); });
  it("nichts getan → nichts klingelt", async () => { const { E, geaendert } = neu({ tun: async () => ({ ok: false, getan: [], nicht: [["schicht:1-4", "Nein."]], text: "Nein.", namen: [] }) }); await ruf(E, { art: "loesung-tun", nr: "7" }); expect(geaendert).not.toHaveBeenCalled(); });
});
