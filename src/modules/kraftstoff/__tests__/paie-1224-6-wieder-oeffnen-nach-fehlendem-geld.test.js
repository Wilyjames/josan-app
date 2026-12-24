// 24.12.2026 · Lohn-Lektüre, Fehler 6 : als fehlendes Geld gebucht (−50 am Konto), dann die Rückzahlung wieder geöffnet :
// 50 € wurden ein zweites Mal gefordert.
import { describe, it, expect, beforeEach } from "vitest";
import { kraftstoffRepository as ks } from "../repository.js";
import { KF, S, fordern, vorschuss, weltNeu } from "./paie-1224-helfer.js";

beforeEach(() => weltNeu());

describe("Rückzahlung wieder öffnen", () => {
  it("fehlendes Geld ist gebucht : Absage mit Weg ; nach dem Zurücknehmen geht es", async () => {
    const { a, tx } = await vorschuss(); const rz = await fordern(a);
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    await ks.rueckzahlungErledigen({ id: rz.id, art: "fehlendes Geld gebucht", ...KF });
    const auf = () => ks.rueckzahlungWiederOeffnen({ id: rz.id, grund: "Irrtum", ...KF });
    const vorher = JSON.stringify(await S());
    await expect(auf()).rejects.toThrow(/Buchung zurücknehmen/);
    expect(JSON.stringify(await S())).toBe(vorher);
    await ks.bewegungStornieren({ bewegungId: (await S()).bewegungen[0].id, grund: "Irrtum", ...KF });
    expect((await auf()).status).toBe("offen");
  });
});
