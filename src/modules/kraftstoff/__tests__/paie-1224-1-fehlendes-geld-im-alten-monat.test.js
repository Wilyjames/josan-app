// 24.12.2026 · Lohn-Lektüre, Fehler 1 : 50 € aus einem abgeschlossenen Monat, als fehlendes Geld gebucht. Die Quittung
// wurde verweigert, die Forderung blieb offen : 50 € vom Lohn UND 50 € bar.
import { describe, it, expect, beforeEach } from "vitest";
import { kraftstoffRepository as ks } from "../repository.js";
import { KF, S, VORMONAT, fordern, lohnSumme, monatZu, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

beforeEach(() => weltNeu());

describe("fehlendes Geld und Rückzahlung : dasselbe Geld nur einmal", () => {
  it("alter Monat zu : die Quittung « fehlendes Geld gebucht » schließt die Forderung", async () => {
    const { a, tx } = await vorschuss({ monat: VORMONAT });
    const rz = await fordern(a);
    await monatZu(VORMONAT);
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    expect(await saldo()).toBe(-50);
    await ks.rueckzahlungErledigen({ id: rz.id, art: "fehlendes Geld gebucht", ...KF });
    expect((await S()).rueckzahlungen[0].status).toBe("erledigt");
    expect(await saldo()).toBe(-50);
    expect(await lohnSumme()).toBe(0);
  });
  it("als fehlendes Geld gebucht : « zurückgezahlt » wird verweigert und sagt den Weg", async () => {
    const { a, tx } = await vorschuss();
    const rz = await fordern(a);
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    const vorher = JSON.stringify(await S());
    await expect(ks.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", ...KF })).rejects.toThrow(/Buchung zurücknehmen/);
    expect(JSON.stringify(await S())).toBe(vorher);
    await ks.bewegungStornieren({ bewegungId: (await S()).bewegungen[0].id, grund: "doch bar gezahlt", ...KF });
    await ks.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", ...KF });
    expect(await saldo()).toBe(0);
  });
  it("andere Quittungen behalten die Monatssperre", async () => {
    const { a } = await vorschuss({ monat: VORMONAT });
    const rz = await fordern(a);
    await monatZu(VORMONAT);
    await expect(ks.rueckzahlungErledigen({ id: rz.id, art: "verrechnet", ...KF })).rejects.toThrow(/geschlossen/);
  });
});
