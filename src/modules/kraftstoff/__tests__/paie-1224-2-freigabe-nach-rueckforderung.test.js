// 24.12.2026 · Lohn-Lektüre, Fehler 2 : 50 € zurückgefordert, danach Freigabe 50 → 30 : 20 € Schuld dazu, zusammen 70 € für 50 €.
import { describe, it, expect, beforeEach } from "vitest";
import { kraftstoffRepository as ks } from "../repository.js";
import { KF, S, fordern, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

beforeEach(() => weltNeu());
const korrigieren = (a) => ks.freigabeKorrigieren({ anfrageId: a.id, betragNeu: 30, grund: "Tippfehler", ...KF });

describe("Freigabe korrigieren, wenn der Vorschuss schon zurückgefordert ist", () => {
  it("Rückzahlung offen : Absage, nichts geschrieben", async () => {
    const { a } = await vorschuss(); await fordern(a);
    const vorher = JSON.stringify(await S());
    await expect(korrigieren(a)).rejects.toThrow(/schon zurückgefordert.*Rückzahlungen/);
    expect(JSON.stringify(await S())).toBe(vorher);
  });
  it("Rückzahlung erledigt : Absage", async () => {
    const { a } = await vorschuss(); const rz = await fordern(a);
    await ks.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", ...KF });
    await expect(korrigieren(a)).rejects.toThrow(/schon erledigt/);
    expect(await saldo()).toBe(0);
  });
  it("fehlendes Geld : Absage mit Weg ; nach dem Zurücknehmen geht die Korrektur", async () => {
    const { a, tx } = await vorschuss();
    await ks.vorschussFehlend({ transaktionId: tx, grund: "kein Beleg" }, "Test-Manager", "kraftstoff");
    await expect(korrigieren(a)).rejects.toThrow(/Buchung zurücknehmen/);
    expect(await saldo()).toBe(-50);
    await ks.bewegungStornieren({ bewegungId: (await S()).bewegungen[0].id, grund: "erst korrigieren", ...KF });
    await korrigieren(a);
    expect(await saldo()).toBe(-20);
  });
  it("ohne Rückforderung wie gestern", async () => {
    const { a } = await vorschuss(); await korrigieren(a);
    expect(await saldo()).toBe(-20);
  });
});
