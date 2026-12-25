// A5, 25.12.2026 : « Sag Alba: morgen ist frei » wurde « Das habe ich als Auftrag verstanden » statt der Karte mit der Nachricht. Erfundene Namen.
import { expect, it, vi } from "vitest";
vi.mock("../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: () => true }));
const { auftragVorWissen } = await import("../../lib/assistent/wissen/vollHandeln.js");
it("« noch nichts geändert » schließt die Karte der Nachricht nicht", () => {
  for (const e of [{ erkannt: true, frage: "wissen:frage_x", antwort: { auftragOffen: true } }, { erkannt: true, frage: "x", auftragOffen: true }]) { expect(auftragVorWissen(e, "sag alba: morgen ist frei")).toBe(true); expect(auftragVorWissen(e, "sag mir: wer hat frei")).toBe(false); }
});
