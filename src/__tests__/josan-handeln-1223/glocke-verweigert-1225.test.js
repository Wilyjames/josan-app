// S5, 25.12.2026 : « Kollege fehlt », zurückgenommen im Betrieb : das Geste war geschrieben, nur die alte Glocke des Büros durfte die Person nicht löschen. Die Karte sagte « wartet auf Netz ».
import { it, expect } from "vitest";
import { ausstandBild, neuImAusstand } from "../../lib/assistent/antwortFehlt.js";
it("eine verweigerte Glocke ist kein fehlendes Netz, alles andere wartet weiter", () => {
  const vor = ausstandBild(() => []), nach = (x) => ausstandBild(() => [x]);
  expect(neuImAusstand(vor, nach({ key: "state:notifv2", ts: 1, grund: "teil_verweigert" }))).toBe(false);
  expect(neuImAusstand(vor, nach({ key: "state:notifv2", ts: 1, grund: "netz" }))).toBe(true);
  expect(neuImAusstand(vor, nach({ key: "state:zeitbefunde", ts: 1, grund: "teil_verweigert" }))).toBe(true);
});
