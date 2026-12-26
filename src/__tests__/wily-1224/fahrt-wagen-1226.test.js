// Z1 (26.12.2026) : « Gib der Fahrt nach Modellingen ein anderes Fahrzeug, den Bus 6 » setzte ein beliebiges freies Auto ein und sagte es nicht. Das genannte gilt, oder Wily sagt, dass es nicht geht.
import { it, describe, expect, vi, beforeEach } from "vitest";
const fahrtSchritt = vi.fn(); vi.mock("../../lib/zwilling/loesen/freiesFahrzeug.js", () => ({ offeneFahrten: async () => [{ p: { id: "p1" }, fg: { datum: "2026-12-29", baustelle: "Modellingen Hbf", fahrer: { name: "Probe Fahrer" } } }], fahrtSchritt: (...a) => fahrtSchritt(...a) }));
vi.mock("../../lib/zwilling/loesen/u-ressourcen-tueren.js", () => ({ RS_HAUS: {} }));
import * as Z from "../../modules/assistent/voll1224/rsFuhrparkZwilling.js";
const autos = [["b5", "XX-UE 104", "Bus 5"], ["b6", "XX-UE 105", "Bus 6"]].map(([id, kennzeichen, name]) => ({ id, kennzeichen, name })), karte = async (satz) => { return Z.zwillingGesten({}, { recht: [] }).find((g) => g.id === "fz_fahrt").lesen({ satz, kontext: { drole: "chefin" }, jetzt: new Date("2026-12-24T09:00:00Z"), lesen: { rsPause: 0, rsFuhrpark: async () => ({ fahrzeuge: autos, zuordnungen: [] }) } }); };
beforeEach(() => { fahrtSchritt.mockReset(); fahrtSchritt.mockImplementation(async (_t, _h, _w, selbst) => ({ wer: `Fahrt: ${selbst || "irgendeins"}`, args: { neu: { fahrzeugId: selbst || "b5" } } })); });
describe("das genannte Fahrzeug", () => {
  it("Bus 6 gesagt : Bus 6 wird eingesetzt", async () => { const k = await karte("Gib der Fahrt nach Modellingen Hbf ein anderes Fahrzeug, den Bus 6"); expect(fahrtSchritt.mock.calls[0][3]).toBe("b6"); expect(k.schritt.args.eingabe).toBe("b6"); });
  it("keins gesagt : Wily sucht eins", async () => { const k = await karte("Gib der Fahrt nach Modellingen Hbf ein anderes Fahrzeug"); expect(fahrtSchritt.mock.calls[0][3]).toBe(""); expect(k.schritt.args.eingabe).toBe("b5"); });
  it("nicht frei : gesagt, nichts anderes genommen", async () => { fahrtSchritt.mockImplementation(async () => "Dieses Fahrzeug ist nicht mehr frei."); const k = await karte("Gib der Fahrt nach Modellingen Hbf ein anderes Fahrzeug, den Bus 6"); expect(k.halt).toContain("ist für diese Fahrt nicht frei"); expect(k.schritt).toBeUndefined(); });
  it("gibt es nicht : eine Rückfrage", async () => { const k = await karte("Gib der Fahrt nach Modellingen Hbf ein anderes Fahrzeug, den Bus 9"); expect(k.halt).toContain("Welches Fahrzeug?"); expect(fahrtSchritt).not.toHaveBeenCalled(); });
});
