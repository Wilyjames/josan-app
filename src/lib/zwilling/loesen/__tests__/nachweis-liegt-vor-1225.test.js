// JOSAN · Ein Nachweis, der da ist und nur auf die Prüfung wartet (A6, 25.12.2026) : prüfen steht vorn, neu anfordern dahinter ; sonst wie bisher. Erfundene Namen.
import { beforeEach, describe, expect, it } from "vitest"; import { LOESUNGEN, verwWissenSetzen } from "../u-verwaltung.js";
const fuer = (d) => LOESUNGEN.filter((l) => l.ursache === "nachweis" && l.passt(d)), haupt = (d) => fuer(d).filter((l) => l.haupt).map((l) => l.porte);
beforeEach(() => verwWissenSetzen(null));
describe("der beste Weg", () => {
  it("liegt vor : prüfen ; abgelaufen oder ohne Grund : anfordern ; immer genau einer", () => { expect(haupt({ id: "dokument:d1", grund: "liegt vor, noch nicht geprüft" })).toEqual(["vwNachweisGeprueft"]); for (const d of [{ id: "dokument:d1", grund: "abgelaufen" }, { id: "dokument:d1" }, { id: "mitarbeiter:m1" }]) expect(haupt(d)).toEqual(["vwNachweisAnfordern"]); });
  it("beide Wege bleiben, keine Kennung doppelt ; wer nicht prüfen darf, sieht den Knopf nicht", () => { const d = { id: "dokument:d1", grund: "liegt vor, noch nicht geprüft" }; expect(fuer(d).map((l) => l.porte).sort()).toEqual(["vwNachweisAnfordern", "vwNachweisDatum", "vwNachweisGeprueft"]); expect(new Set(LOESUNGEN.map((l) => l.id)).size).toBe(LOESUNGEN.length); verwWissenSetzen({ "dokument:d1": { zu: ["pruefen"] } }); expect(fuer(d).map((l) => l.porte)).not.toContain("vwNachweisGeprueft"); });
});
