// A4 (23.12.2026) : « aus der Schicht » ne se dit que d'un rattachement par la Schicht ; sinon « Ziel der Fahrt ».
import { describe, it, expect } from "vitest";
import { tankbelegeLeitstand } from "../logic.js";
const KAESTEN = [{ key: "KW52-2026|1", weekTag: "KW52-2026", bi: 1, title: "Übungsbau", addr: "Übungsweg 1" }];
const a = (mehr) => tankbelegeLeitstand({ kaesten: KAESTEN, anfragen: [{ id: "a1", status: "angenommen", name: "Anna Probe", beleg: { id: "b1" }, ...mehr }] })[0];
describe("Zuordnung : d'où vient le Vorschlag", () => {
  it("par la Schicht : rien de plus", () => { const x = a({ schichtId: "KW52-2026_1_2_p1" }); expect(x.status).toBe("auto"); expect(x.ausZiel).toBeUndefined(); });
  it("sans Schicht, par le but : ausZiel", () => { expect(a({ besonderheit: true, zielAdresse: "Übungsweg 1" })).toMatchObject({ status: "auto", autoBaustelle: "Übungsbau", ausZiel: true }); });
  it("rien de reconnu : pas de marque", () => { const x = a({ besonderheit: true, zielAdresse: "Anderswo 9" }); expect(x.status).toBe("pauschal"); expect(x.ausZiel).toBeUndefined(); });
});
