// ZWILLING-SMART-2 (25.12.2026) · « Alle erinnern » : nachgelesen, und ein Rückweg, der alles mitnimmt. Erfundene Welt.
import { expect, it, vi } from "vitest";
import { erinnertPruefen, erinnertZurueck, schritte } from "../alleErinnern1225.js";
import { wKey } from "../logic.js";
import { fallSachen } from "../zwillingBest1225.js";
const S = { add: [{ id: "a", maId: "ma-1", text: "Bitte bestätigen" }, { id: "b", maId: "ma-2", text: "Bitte bestätigen" }], tag: "W", namen: ["Ida", "Jaro"], ts: "2026-12-25T08:00:00.000Z" };
it("geprüft nur, wenn jede Mitteilung liegt ; nicht gelesen ist nie ein Erfolg", async () => {
  const p = (x) => erinnertPruefen(["a", "b"], { lesen: async () => x }); expect(await p([{ id: "a" }, { id: "b" }, null])).toBe("geprueft"); expect(await p([{ id: "a" }])).toBe("fehlt"); expect(await p(null)).toBe("ungelesen"); expect(await erinnertPruefen(["a"], { lesen: async () => { throw new Error("x"); } })).toBe("ungelesen");
});
it("Rückgängig nimmt genau diese Mitteilungen, ihre Glocken und den Schritt im Zähler zurück", async () => {
  let l = [{ id: "x" }, ...S.add]; const H = { glocken: vi.fn(async () => {}), zaehler: vi.fn(async () => {}) }; expect(await erinnertZurueck(S, async (f) => { l = f(l); return true; }, H)).toBe(""); expect(l).toEqual([{ id: "x" }]); expect(H.glocken.mock.calls[0][0]).toHaveLength(2); expect(H.zaehler).toHaveBeenCalledWith("W", ["Ida", "Jaro"], S.ts);
});
it("wird es abgelehnt, bleibt alles, wie es war ; bleibt ein Teil, steht er da", async () => {
  const H = { glocken: vi.fn(async () => {}), zaehler: vi.fn(async () => { throw new Error("x"); }) }; expect(await erinnertZurueck(S, async () => false, H)).toMatch(/ließ sich nicht/); expect(H.glocken).not.toHaveBeenCalled(); expect(await erinnertZurueck(S, async () => true, H)).toBe("Zurückgenommen. Noch da: der Vermerk bei den Bestätigungen.");
});
it("nur Fälle aus einer Abwesenheit", () => { expect(fallSachen([{ id: "f1", name: "Ida", quelle: "abwesenheit" }, { id: "f2", name: "Jaro", quelle: "whatsapp" }, null])).toEqual([{ id: "planungsfall:f1", name: "Ida" }]); expect(fallSachen(null)).toEqual([]); });
it("im Zähler zählt nur der Schritt dieses Drucks, nie einer von früher", () => {
  const frueh = "2026-12-24T08:00:00.000Z", jetzt = "2026-12-25T08:00:00.120Z"; expect([...schritte({ [wKey("W", "Ida")]: [frueh, jetzt], [wKey("W", "Jaro")]: [frueh] }, "W", ["Ida", "Jaro", "Neu"], S.ts)]).toEqual([[jetzt, ["Ida"]]]);
});
