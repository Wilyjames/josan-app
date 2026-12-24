// « Fahrten je Fahrzeug » : alle Fahrzeuge stehen untereinander auf der Seite, wie vor dem 24.12. ; gescrollt wird in der Tabelle eines Fahrzeugs, nie in einer Kiste um alle.
import { it, expect } from "vitest";
import { LISTEN_BOX_1224_CSS } from "../../../styles/listenBox1224.js";
it("keine Kiste um alle Fahrzeuge", () => {
  const regeln = LISTEN_BOX_1224_CSS.split("}").filter((r) => r.includes(".fp-fahrten-liste"));
  expect(regeln.length).toBeGreaterThan(0); for (const r of regeln) expect(r).not.toMatch(/max-height|overflow-y|box-shadow/);
});
