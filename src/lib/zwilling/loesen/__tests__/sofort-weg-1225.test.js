// Gelöst heißt : gleich weg. Nach einem Druck (und nach « Rückgängig ») geht die neue Messung in Sekunden an den gemeinsamen Zustand, nicht erst nach einer Minute.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
const nachGeste = vi.fn(); vi.mock("../../../../modules/zwillingZustand/zustand.js", async (echt) => ({ ...(await echt()), zustandNachGeste: (...a) => nachGeste(...a) }));
const { ausfuehren, tuerenSetzen, zuruecknehmen } = await import("../ausfuehren.js"), { alleLoesungen } = await import("../register.js");
const wer = { drole: "master", name: "Test" }, porte = alleLoesungen().find((q) => q.id === "uebernahme-weg").porte, druck = () => ausfuehren({ ursache: "uebernahme", loesung: "uebernahme-weg", dinge: ["fahrzeug:1"], wer });
afterEach(() => { tuerenSetzen(null); nachGeste.mockClear(); });
describe("gelöst ist gleich weg", () => {
  it("ein Druck, der etwas tut, und sein Rückweg messen sofort neu", async () => {
    tuerenSetzen({ [porte]: async () => ({ getan: ["fahrzeug:1"], nicht: [], text: "ok" }), weg: async () => ({ getan: ["fahrzeug:1"], nicht: [], text: "ok" }) });
    expect((await druck()).ok).toBe(true); expect(nachGeste).toHaveBeenCalledTimes(1); await zuruecknehmen({ porte: "weg", args: {} }, ["fahrzeug:1"], wer); expect(nachGeste).toHaveBeenCalledTimes(2);
  });
  it("ein Druck, der nichts ändert, misst nicht neu", async () => { tuerenSetzen({ [porte]: async () => ({ getan: [], nicht: [["fahrzeug:1", "Schon frei."]], text: "Schon frei." }) }); expect((await druck()).ok).toBe(false); expect(nachGeste).not.toHaveBeenCalled(); });
  it("das Register der Abweichungen tut dasselbe, bevor es die Liste neu setzt", () => { const s = readFileSync("src/modules/audit/components/NkRegister.jsx", "utf8"); expect(s.indexOf("zustandNachGeste();")).toBeGreaterThan(0); expect(s.indexOf("zustandNachGeste();")).toBeLessThan(s.indexOf("qc.setQueryData(NK_QK")); });
});
