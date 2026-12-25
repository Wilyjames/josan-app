// ZWILLING-SMART-2 (25.12.2026) · « Rückgängig » macht alles rückgängig, oder sagt, was schon draußen ist. Erfundene Welt.
import { expect, it, vi } from "vitest";
import { bescheidSatz, wegeZurueck } from "../ersatzLoesen.js";
import { lageLesen, leserFuer } from "../../../lib/zwilling/loesen/beweis-leser.js";
import { fallStadt } from "../../bestaetigung/zwillingBest1225.js";
it("wer den Plan schon hatte, wird genannt ; wer nicht erreicht ist, auch ; sonst nichts", async () => {
  const w = vi.spyOn(console, "warn").mockImplementation(() => {}), b = { ja: [], nein: [] }, P = (name, x = {}) => ({ name, maId: name, gesendet: true, ...x });
  await wegeZurueck({ ergebnisse: [], eingesetzt: [P("Ada"), P("Bea"), P("Cem", { maId: "" }), P("Dag", { gesendet: false })] }, { bescheid: b, sagen: async (p) => { if (p.name === "Bea") throw new Error("Netz"); } }); w.mockRestore();
  expect(b).toEqual({ ja: ["Ada"], nein: ["Bea", "Cem"] }); expect(bescheidSatz(b)).toBe(". Ada hatte den Plan schon und bekommt Bescheid, dass es nicht mehr gilt. Bea und Cem haben den Plan noch und wissen es nicht, bitte anrufen"); expect(bescheidSatz({ ja: [], nein: [] })).toBe(""); expect(bescheidSatz(null)).toBe(""); expect(bescheidSatz({ ja: ["A", "B", "C"], nein: [] })).toContain("3 Personen hatten");
});
it("Planungsfall nachgelesen : offen, entschieden, unbekannt ; eine gefallene Lesung ist nie « gelöst »", async () => {
  const d = (id, porte) => ({ id: `planungsfall:${id}`, porte }), dinge = [d("a", "x"), d("b", "x"), d("c", "x")]; expect(leserFuer("anders", dinge)).toBeTruthy(); expect(leserFuer("anders", [{ id: "schicht:1-2" }])).toBe(null);
  const r = await lageLesen("anders", dinge, { lies: async () => [{ id: "a", status: "offen" }, { id: "b", status: "entschieden" }] }); expect(r.get("planungsfall:a")).toMatchObject({ offen: true }); expect(r.get("planungsfall:b")).toEqual({ offen: false, eingetragen: true }); expect(r.get("planungsfall:c")).toBe(null); await expect(lageLesen("anders", dinge, { lies: async () => null })).rejects.toThrow("Planungsfälle");
});
it("in der Stadt ist der Fall seine Schicht ; ohne Schicht kein Weg", () => {
  const week = { monday: new Date("2026-12-21T12:00:00") }; expect(fallStadt(week, [{ quelle: "abwesenheit", schichtKey: "b5:t5:p0" }, { quelle: "whatsapp", schichtKey: "b1:t1:p0" }], [{ block: 5, tag: 5, baustelle: "Übungstal" }])).toEqual({ ursache: "person", dinge: [{ id: "schicht:2026-12-21:5-5", name: "Übungstal", tag: "2026-12-26" }] }); expect(fallStadt(week, [{ quelle: "abwesenheit" }], [])).toBe(null);
});
